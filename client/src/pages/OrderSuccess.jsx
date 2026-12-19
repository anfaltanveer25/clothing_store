import { Link, useParams } from 'react-router';
import { useFetch } from '../hooks/useFetch';
import Loader from '../components/Loader';
import Message from '../components/Message';
import StatusBadge from '../components/StatusBadge';
import { formatPrice } from '../utils/format';

export default function OrderSuccess() {
  const { id } = useParams();
  const { data: order, loading, error } = useFetch(`/orders/${id}`);

  if (loading) return <Loader />;
  if (error) {
    return (
      <div className="container page">
        <Message>{error}</Message>
        <Link to="/my-orders" className="btn btn-outline btn-sm">Go to my orders</Link>
      </div>
    );
  }

  const a = order.shippingAddress;
  const fee = order.deliveryFee || 0;

  return (
    <div className="container page">
      <div className="success-card">
        <div className="tick" aria-hidden="true">✓</div>
        <h1 className="page-title">Thank you, your order is placed!</h1>
        <p className="page-subtitle">
          Order <strong>#{order._id.slice(-6).toUpperCase()}</strong> · <StatusBadge status={order.status} />
        </p>

        <div className="success-grid">
          <div>
            <h4>Items</h4>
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
              <span>Subtotal</span><span>{formatPrice(order.total - fee)}</span>
            </div>
            <div className="summary-row">
              <span>Delivery charges</span><span>{fee ? formatPrice(fee) : 'Free'}</span>
            </div>
            <div className="summary-row total">
              <span>Total (Cash on Delivery)</span><strong>{formatPrice(order.total)}</strong>
            </div>
          </div>
          <div>
            <h4>Delivering to</h4>
            <p className="address">
              {a.fullName}<br />{a.address}<br />{a.city}<br />{a.phone}
            </p>
          </div>
        </div>

        <div className="hero-actions">
          <Link to="/my-orders" className="btn btn-primary">View my orders</Link>
          <Link to="/shop" className="btn btn-outline">Continue shopping</Link>
        </div>
      </div>
    </div>
  );
}