import StatusBadge from './StatusBadge';
import { formatPrice, formatDate } from '../utils/format';

export default function OrderCard({ order, onCancel }) {
  const a = order.shippingAddress;
  const fee = order.deliveryFee || 0;

  return (
    <article className="order-card">
      <header className="order-head">
        <div>
          <h3>Order #{order._id.slice(-6).toUpperCase()}</h3>
          <small>Placed on {formatDate(order.createdAt)}</small>
        </div>
        <StatusBadge status={order.status} />
      </header>

      <div className="order-items">
        {order.items.map((i, idx) => (
          <div key={idx} className="summary-row item">
            <span>
              {i.name} × {i.quantity}
              <small>{[i.size, i.color].filter(Boolean).join(' · ')}</small>
            </span>
            <span>{formatPrice(i.price * i.quantity)}</span>
          </div>
        ))}
        <div className="summary-row">
          <span>Delivery charges</span><span>{fee ? formatPrice(fee) : 'Free'}</span>
        </div>
      </div>

      <footer className="order-foot">
        <p className="address">
          Deliver to: {a.fullName}, {a.address}, {a.city}
        </p>
        <div className="order-total">
          <span>Total (COD)</span>
          <strong>{formatPrice(order.total)}</strong>
        </div>
        {order.status === 'pending' && (
          <button className="btn btn-outline btn-sm" onClick={() => onCancel(order)}>
            Cancel order
          </button>
        )}
      </footer>
    </article>
  );
}