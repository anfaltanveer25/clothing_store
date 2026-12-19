import { useState } from 'react';
import { Link, useNavigate } from 'react-router';
import { useAuth } from '../hooks/useAuth';
import { useCart } from '../hooks/useCart';
import { api } from '../services/api';
import FormField from '../components/FormField';
import Message from '../components/Message';
import EmptyState from '../components/EmptyState';
import { formatPrice, DELIVERY_FEE } from '../utils/format';

export default function Checkout() {
  const { user } = useAuth();
  const { items, subtotal, clearCart } = useCart();
  const navigate = useNavigate();

  const [form, setForm] = useState({ fullName: user?.name || '', phone: '', address: '', city: '' });
  const [errors, setErrors] = useState({});
  const [serverError, setServerError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  if (items.length === 0) {
    return (
      <div className="container page">
        <EmptyState title="Nothing to check out" text="Your cart is empty.">
          <Link to="/shop" className="btn btn-primary">Go to shop</Link>
        </EmptyState>
      </div>
    );
  }

  function handleChange(e) {
    setForm({ ...form, [e.target.name]: e.target.value });
  }

  function validate() {
    const e = {};
    if (form.fullName.trim().length < 3) e.fullName = 'Enter your full name';
    if (!/^(03\d{9}|\+923\d{9})$/.test(form.phone.replace(/[\s-]/g, ''))) {
      e.phone = 'Enter a valid mobile number, e.g. 03001234567';
    }
    if (form.address.trim().length < 5) e.address = 'Enter your full delivery address';
    if (!form.city.trim()) e.city = 'City is required';
    return e;
  }

  async function handleSubmit(e) {
    e.preventDefault();
    const found = validate();
    setErrors(found);
    setServerError('');
    if (Object.keys(found).length > 0) return;

    setSubmitting(true);
    try {
      const order = await api.post('/orders', {
        // send only what the server needs. It looks up prices itself.
        items: items.map(({ product, size, color, quantity }) => ({ product, size, color, quantity })),
        shippingAddress: {
          fullName: form.fullName.trim(),
          phone: form.phone.replace(/[\s-]/g, ''),
          address: form.address.trim(),
          city: form.city.trim(),
        },
      });
      clearCart();
      navigate(`/order-success/${order._id}`, { replace: true });
    } catch (err) {
      setServerError(err.message); // e.g. "Only 2 left in stock for ..."
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="container page">
      <h1 className="page-title">Checkout</h1>
      <p className="page-subtitle">Tell us where to deliver your order.</p>

      <div className="cart-layout">
        <form className="checkout-form" onSubmit={handleSubmit} noValidate>
          <h3>Delivery details</h3>
          <Message>{serverError}</Message>

          <FormField label="Full name" id="fullName" value={form.fullName}
            onChange={handleChange} error={errors.fullName} autoComplete="name" />
          <FormField label="Phone number" id="phone" type="tel" value={form.phone}
            onChange={handleChange} error={errors.phone} placeholder="03001234567" autoComplete="tel" />
          <FormField label="Address" id="address" as="textarea" rows="3" value={form.address}
            onChange={handleChange} error={errors.address} placeholder="House, street, area" />
          <FormField label="City" id="city" value={form.city}
            onChange={handleChange} error={errors.city} autoComplete="address-level2" />

          <div className="cod-box">
            <strong>Payment: Cash on Delivery</strong>
            <span>Pay the rider when your order arrives.</span>
          </div>

          <button className="btn btn-primary btn-block" disabled={submitting}>
            {submitting ? 'Placing order...' : 'Place order'}
          </button>
        </form>

        <aside className="summary">
          <h3>Your order</h3>
          {items.map((i) => (
            <div key={`${i.product}-${i.size}-${i.color}`} className="summary-row item">
              <span>
                {i.name} × {i.quantity}
                <small>{[i.size, i.color].filter(Boolean).join(' · ')}</small>
              </span>
              <span>{formatPrice(i.price * i.quantity)}</span>
            </div>
          ))}
          <div className="summary-row"><span>Subtotal</span><span>{formatPrice(subtotal)}</span></div>
          <div className="summary-row"><span>Delivery charges</span><span>{formatPrice(DELIVERY_FEE)}</span></div>
          <div className="summary-row total">
            <span>Total to pay</span><strong>{formatPrice(subtotal + DELIVERY_FEE)}</strong>
          </div>
        </aside>
      </div>
    </div>
  );
}