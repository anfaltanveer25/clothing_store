import { useState } from 'react';
import { Link } from 'react-router';
import { useFetch } from '../hooks/useFetch';
import { api } from '../services/api';
import OrderCard from '../components/OrderCard';
import ConfirmDialog from '../components/ConfirmDialog';
import Loader from '../components/Loader';
import Message from '../components/Message';
import EmptyState from '../components/EmptyState';

export default function MyOrders() {
  const { data, loading, error, reload } = useFetch('/orders/mine');
  const [toCancel, setToCancel] = useState(null);
  const [success, setSuccess] = useState('');
  const [actionError, setActionError] = useState('');

  const orders = data || [];

  async function confirmCancel() {
    const order = toCancel;
    setToCancel(null);
    setSuccess('');
    setActionError('');
    try {
      await api.patch(`/orders/${order._id}/cancel`);
      setSuccess(`Order #${order._id.slice(-6).toUpperCase()} was cancelled.`);
      reload();
    } catch (err) {
      setActionError(err.message);
      reload(); // the status may have changed, so refresh the list
    }
  }

  return (
    <div className="container page">
      <h1 className="page-title">My orders</h1>
      <p className="page-subtitle">Track your orders and their status.</p>

      <Message type="success">{success}</Message>
      <Message>{actionError}</Message>

      {loading && <Loader />}

      {error && (
        <>
          <Message>{error}</Message>
          <button className="btn btn-outline btn-sm" onClick={reload}>Try again</button>
        </>
      )}

      {!loading && !error && orders.length === 0 && (
        <EmptyState title="No orders yet" text="When you place an order, it will show up here.">
          <Link to="/shop" className="btn btn-primary">Start shopping</Link>
        </EmptyState>
      )}

      <div className="order-list">
        {orders.map((o) => (
          <OrderCard key={o._id} order={o} onCancel={setToCancel} />
        ))}
      </div>

      <ConfirmDialog
        open={!!toCancel}
        title="Cancel this order?"
        text="This cannot be undone. The items will go back into stock."
        confirmLabel="Yes, cancel order"
        onConfirm={confirmCancel}
        onCancel={() => setToCancel(null)}
      />
    </div>
  );
}