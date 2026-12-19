import { Link } from 'react-router';
import { formatPrice, categoryLabel } from '../utils/format';

export default function ProductCard({ product }) {
  const image = product.images?.[0];
  const outOfStock = product.stock === 0;
  const lowStock = product.stock > 0 && product.stock <= 5;

  return (
    <Link
      to={`/shop/${product._id}`}
      className={outOfStock ? 'product-card is-sold-out' : 'product-card'}
    >
      <div className="img-wrap">
        {image ? (
          <img src={image} alt={product.name} loading="lazy" />
        ) : (
          <div className="no-image">No image</div>
        )}
        {outOfStock && <span className="sold-out">Sold out</span>}
        {lowStock && <span className="low-stock">Only {product.stock} left</span>}
      </div>
      <div className="info">
        <span className="category">{categoryLabel(product.category)}</span>
        <h3>{product.name}</h3>
        <span className="price">{formatPrice(product.price)}</span>
      </div>
    </Link>
  );
}
