import { Link } from 'react-router';
import { formatPrice } from '../utils/format';

export default function CartItem({ item, max, onQuantityChange, onRemove }) {
  const atMax = item.quantity >= max;

  return (
    <div className="cart-item">
      <Link to={`/shop/${item.product}`} className="cart-img">
        {item.image ? <img src={item.image} alt={item.name} /> : <div className="no-image">No image</div>}
      </Link>

      <div className="cart-info">
        <Link to={`/shop/${item.product}`}><h3>{item.name}</h3></Link>
        <p className="cart-meta">
          {item.size && <span>Size: {item.size}</span>}
        </p>
        <span className="price">{formatPrice(item.price)}</span>
      </div>

      <div className="cart-actions">
        <div className="qty">
          <button aria-label="Decrease quantity" onClick={() => onQuantityChange(item.quantity - 1)}>−</button>
          <span>{item.quantity}</span>
          <button
            aria-label="Increase quantity"
            onClick={() => onQuantityChange(item.quantity + 1)}
            disabled={atMax}
            title={atMax ? 'No more stock available' : ''}
          >+</button>
        </div>
        {atMax && <small className="max-note">Max available</small>}
        <strong>{formatPrice(item.price * item.quantity)}</strong>
        <button className="link-remove" onClick={onRemove}>Remove</button>
      </div>
    </div>
  );
}