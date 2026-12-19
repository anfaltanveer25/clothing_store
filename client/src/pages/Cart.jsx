import { useState } from 'react';
import { Link } from 'react-router';
import { useCart } from '../hooks/useCart';
import CartItem from '../components/CartItem';
import ConfirmDialog from '../components/ConfirmDialog';
import EmptyState from '../components/EmptyState';
import { formatPrice, DELIVERY_FEE } from '../utils/format';

export default function Cart() {
  const { items, updateQuantity, removeItem, subtotal, count, keyOf, maxFor } = useCart();
  const [toRemove, setToRemove] = useState(null); // the item waiting for confirmation

  if (items.length === 0) {
    return (
      <div className="container page">
        <EmptyState title="Your cart is empty" text="Add something you love and it will show up here.">
          <Link to="/shop" className="btn btn-primary">Start shopping</Link>
        </EmptyState>
      </div>
    );
  }

  return (
    <div className="container page">
      <h1 className="page-title">Your cart</h1>
      <p className="page-subtitle">{count} {count === 1 ? 'item' : 'items'}</p>

      <div className="cart-layout">
        <div className="cart-list">
          {items.map((item) => (
            <CartItem
              key={keyOf(item)}
              item={item}
              max={maxFor(item)}
              onQuantityChange={(q) => updateQuantity(keyOf(item), q)}
              onRemove={() => setToRemove(item)}
            />
          ))}
        </div>

        <aside className="summary">
          <h3>Order summary</h3>
          <div className="summary-row"><span>Subtotal</span><strong>{formatPrice(subtotal)}</strong></div>
          <div className="summary-row"><span>Delivery charges</span><span>{formatPrice(DELIVERY_FEE)}</span></div>
          <div className="summary-row total">
            <span>Total</span><strong>{formatPrice(subtotal + DELIVERY_FEE)}</strong>
          </div>
          <Link to="/checkout" className="btn btn-primary btn-block">Proceed to checkout</Link>
          <Link to="/shop" className="continue">← Continue shopping</Link>
        </aside>
      </div>

      <ConfirmDialog
        open={!!toRemove}
        title="Remove this item?"
        text={toRemove ? `"${toRemove.name}" will be removed from your cart.` : ''}
        confirmLabel="Yes, remove"
        onConfirm={() => { removeItem(keyOf(toRemove)); setToRemove(null); }}
        onCancel={() => setToRemove(null)}
      />
    </div>
  );
}
