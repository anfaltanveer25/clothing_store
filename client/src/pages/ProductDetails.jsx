import { useState } from 'react';
import { Link, useParams } from 'react-router';
import { useFetch } from '../hooks/useFetch';
import { useCart } from '../hooks/useCart';
import { useAuth } from '../hooks/useAuth';
import Loader from '../components/Loader';
import Message from '../components/Message';
import { formatPrice, categoryLabel } from '../utils/format';

export default function ProductDetails() {
  const { id } = useParams();
  const { data: product, loading, error } = useFetch(`/products/${id}`);
  const { addItem, inCartOf } = useCart();
  const { user } = useAuth();

  const [activeImage, setActiveImage] = useState(0);
  const [size, setSize] = useState('');
  const [quantity, setQuantity] = useState(1);
  const [formError, setFormError] = useState('');
  const [added, setAdded] = useState(false);

  if (loading) return <Loader />;

  if (error) {
    return (
      <div className="container page">
        <Message>{error}</Message>
        <Link to="/shop" className="btn btn-outline btn-sm">← Back to shop</Link>
      </div>
    );
  }

  const isAdmin = user?.role === 'admin';

  // Two different situations that used to be mixed up as "sold out":
  const outOfStock = product.stock === 0;                       // the shop really has none
  const remaining = product.stock - inCartOf(product._id);      // what can still be added
  const maxedInCart = !outOfStock && remaining <= 0;            // customer already holds every unit
  const qty = Math.min(quantity, Math.max(remaining, 1));

  function handleAdd() {
    setAdded(false);
    if (product.sizes.length > 0 && !size) return setFormError('Please choose a size');
    setFormError('');

    addItem({
      product: product._id,
      name: product.name,
      price: product.price,
      image: product.images?.[0] || '',
      size,
      quantity: qty,
      stock: product.stock,
    });
    setAdded(true);
    setQuantity(1);
  }

  let stockText = 'In stock';
  let stockClass = 'stock';
  if (outOfStock) {
    stockText = 'Sold out';
    stockClass = 'stock out';
  } else if (maxedInCart) {
    stockText = `You have all ${product.stock} available in your cart`;
    stockClass = 'stock low';
  } else if (product.stock <= 5) {
    stockText = `Only ${product.stock} left`;
    stockClass = 'stock low';
  }

  return (
    <div className="container page">
      <Link to="/shop" className="back-link">← Back to shop</Link>

      <div className="details">
        <div className="gallery">
          <div className={outOfStock ? 'gallery-main is-sold-out' : 'gallery-main'}>
            {product.images?.[activeImage] ? (
              <img src={product.images[activeImage]} alt={product.name} />
            ) : (
              <div className="no-image">No image</div>
            )}
            {outOfStock && <span className="sold-out">Sold out</span>}
          </div>
          {product.images?.length > 1 && (
            <div className="thumbs">
              {product.images.map((src, i) => (
                <button
                  key={src}
                  className={i === activeImage ? 'thumb active' : 'thumb'}
                  onClick={() => setActiveImage(i)}
                  aria-label={`Show image ${i + 1}`}
                >
                  <img src={src} alt="" />
                </button>
              ))}
            </div>
          )}
        </div>

        <div className="details-info">
          <span className="category-tag">{categoryLabel(product.category)}</span>
          <h1>{product.name}</h1>
          <p className="details-price">{formatPrice(product.price)}</p>
          <p className="details-desc">{product.description}</p>

          <p className={stockClass}>{stockText}</p>

          {isAdmin ? (
            <p className="admin-note">
              You are logged in as an admin. Admin accounts manage the shop and cannot place
              orders. Log in with a customer account to buy.
            </p>
          ) : (
            <>
              {!outOfStock && product.sizes.length > 0 && (
                <div className="option-group">
                  <h4>Size</h4>
                  <div className="chips">
                    {product.sizes.map((s) => (
                      <button
                        key={s}
                        type="button"
                        className={s === size ? 'chip selected' : 'chip'}
                        aria-pressed={s === size}
                        onClick={() => setSize(s)}
                      >
                        {s}
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {!outOfStock && !maxedInCart && (
                <div className="option-group">
                  <h4>Quantity</h4>
                  <div className="qty">
                    <button
                      type="button" aria-label="Decrease quantity"
                      onClick={() => setQuantity(Math.max(1, qty - 1))}
                    >−</button>
                    <span>{qty}</span>
                    <button
                      type="button" aria-label="Increase quantity"
                      onClick={() => setQuantity(Math.min(remaining, qty + 1))}
                      disabled={qty >= remaining}
                    >+</button>
                  </div>
                </div>
              )}

              <Message>{formError}</Message>
              {added && (
                <Message type="success">
                  Added to your cart. <Link to="/cart"><strong>View cart →</strong></Link>
                </Message>
              )}

              {outOfStock && (
                <button className="btn btn-primary" disabled>Sold out</button>
              )}
              {maxedInCart && (
                <Link to="/cart" className="btn btn-outline">View cart</Link>
              )}
              {!outOfStock && !maxedInCart && (
                <button className="btn btn-primary" onClick={handleAdd}>Add to cart</button>
              )}
            </>
          )}
        </div>
      </div>
    </div>
  );
}
