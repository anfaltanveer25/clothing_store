import { useState } from 'react';
import { useFetch } from '../hooks/useFetch';
import { api } from '../services/api';
import StatusBadge from '../components/StatusBadge';
import ConfirmDialog from '../components/ConfirmDialog';
import Loader from '../components/Loader';
import Message from '../components/Message';
import EmptyState from '../components/EmptyState';
import { formatPrice, formatDate } from '../utils/format';

const STATUSES = ['pending', 'shipped', 'delivered', 'cancelled'];

export default function AdminOrders() {
  const [filter, setFilter] = useState('');
  const { data, loading, error, reload } = useFetch(filter ? `/orders?status=${filter}` : '/orders');
  const orders = data || [];

  const [openId, setOpenId] = useState(null);       // which row is expanded
  const [updatingId, setUpdatingId] = useState(null);
  const [pendingCancel, setPendingCancel] = useState(null);
  const [toDelete, setToDelete] = useState(null);
  const [success, setSuccess] = useState('');
  const [actionError, setActionError] = useState('');

  async function changeStatus(order, status) {
    setSuccess('');
    setActionError('');
    setUpdatingId(order._id);
    try {
      await api.patch(`/orders/${order._id}/status`, { status });
      setSuccess(`Order #${order._id.slice(-6).toUpperCase()} is now ${status}.`);
      reload();
    } catch (err) {
      setActionError(err.message);
    } finally {
      setUpdatingId(null);
    }
  }

  async function confirmDelete() {
    const order = toDelete;
    setToDelete(null);
    setSuccess('');
    setActionError('');
    try {
      await api.delete(`/orders/${order._id}`);
      setSuccess(`Order #${order._id.slice(-6).toUpperCase()} was deleted.`);
      reload();
    } catch (err) {
      setActionError(err.message);
    }
  }

  function handleSelect(order, status) {
    if (status === order.status) return;
    if (status === 'cancelled') setPendingCancel(order); // ask first
    else changeStatus(order, status);
  }

  return (
    <div className="container page">
      <h1 className="page-title">Manage orders</h1>
      <p className="page-subtitle">View customer orders and update their status.</p>

      <div className="toolbar">
        <label htmlFor="statusFilter">Show</label>
        <select id="statusFilter" value={filter} onChange={(e) => setFilter(e.target.value)}>
          <option value="">All orders</option>
          {STATUSES.map((s) => (
            <option key={s} value={s}>{s}</option>
          ))}
        </select>
      </div>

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
        <EmptyState title="No orders found" text="Orders will appear here when customers place them." />
      )}

      {!loading && orders.length > 0 && (
        <div className="table-wrap">
          <table className="table">
            <thead>
              <tr>
                <th>Order</th>
                <th>Customer</th>
                <th>Date</th>
                <th>Total</th>
                <th>Status</th>
                <th></th>
              </tr>
            </thead>
            <tbody>
              {orders.map((o) => (
                <FragmentRow
                  key={o._id}
                  order={o}
                  open={openId === o._id}
                  busy={updatingId === o._id}
                  onToggle={() => setOpenId(openId === o._id ? null : o._id)}
                  onSelect={(status) => handleSelect(o, status)}
                  onDelete={() => setToDelete(o)}
                />
              ))}
            </tbody>
          </table>
        </div>
      )}

      <ConfirmDialog
        open={!!pendingCancel}
        title="Cancel this order?"
        text="The items will go back into stock and the order cannot be changed again."
        confirmLabel="Yes, cancel order"
        onConfirm={() => { changeStatus(pendingCancel, 'cancelled'); setPendingCancel(null); }}
        onCancel={() => setPendingCancel(null)}
      />

      <ConfirmDialog
        open={!!toDelete}
        title="Delete this order?"
        text="The order record will be removed permanently. This cannot be undone."
        confirmLabel="Yes, delete"
        onConfirm={confirmDelete}
        onCancel={() => setToDelete(null)}
      />
    </div>
  );
}

// One order = a main row, plus a details row when expanded
function FragmentRow({ order, open, busy, onToggle, onSelect, onDelete }) {
  const a = order.shippingAddress;
  // a delivered order can no longer be cancelled
  const options = ['pending', 'shipped', 'delivered', ...(order.status === 'delivered' ? [] : ['cancelled'])];
  // only finished orders may be deleted (the server checks this too)
  const canDelete = order.status === 'cancelled' || order.status === 'delivered';

  return (
    <>
      <tr>
        <td data-label="Order">#{order._id.slice(-6).toUpperCase()}</td>
        <td data-label="Customer">
          {order.user?.name || 'Deleted user'}
          <small>{order.user?.email}</small>
        </td>
        <td data-label="Date">{formatDate(order.createdAt)}</td>
        <td data-label="Total">{formatPrice(order.total)}</td>
        <td data-label="Status">
          {order.status === 'cancelled' ? (
            <StatusBadge status="cancelled" />
          ) : (
            <select
              value={order.status}
              disabled={busy}
              onChange={(e) => onSelect(e.target.value)}
              aria-label={`Status of order ${order._id.slice(-6)}`}
            >
              {options.map((s) => (
                <option key={s} value={s}>{s}</option>
              ))}
            </select>
          )}
        </td>
        <td>
          <div className="row-actions">
            <button className="btn btn-outline btn-sm" onClick={onToggle} aria-expanded={open}>
              {open ? 'Hide' : 'Details'}
            </button>
            {canDelete && (
              <button className="btn btn-danger btn-sm" onClick={onDelete}>
                Delete
              </button>
            )}
          </div>
        </td>
      </tr>
      {open && (
        <tr className="details-row">
          <td colSpan="6">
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
              </div>
              <div>
                <h4>Delivery address</h4>
                <p className="address">
                  {a.fullName}<br />{a.address}<br />{a.city}<br />{a.phone}
                </p>
              </div>
            </div>
          </td>
        </tr>
      )}
    </>
  );
}