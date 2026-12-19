import { useState, useEffect } from 'react';
import { CartContext } from './cartCtx';

// Same product in a different size is a different cart line
const keyOf = (item) => `${item.product}-${item.size}`;

// How many of one product are in the cart, across all its sizes
const totalOf = (items, productId) =>
  items.filter((i) => i.product === productId).reduce((sum, i) => sum + i.quantity, 0);

function loadCart() {
  try {
    return JSON.parse(localStorage.getItem('cart')) || [];
  } catch {
    return [];
  }
}

export function CartProvider({ children }) {
  const [items, setItems] = useState(loadCart);

  // Save the cart every time it changes
  useEffect(() => {
    localStorage.setItem('cart', JSON.stringify(items));
  }, [items]);

  function addItem(newItem) {
    setItems((prev) => {
      const room = newItem.stock - totalOf(prev, newItem.product);
      if (room <= 0) return prev; // everything available is already in the cart
      const qty = Math.min(newItem.quantity, room);

      const exists = prev.find((i) => keyOf(i) === keyOf(newItem));
      if (exists) {
        return prev.map((i) =>
          keyOf(i) === keyOf(newItem)
            ? { ...i, quantity: i.quantity + qty, stock: newItem.stock }
            : i
        );
      }
      return [...prev, { ...newItem, quantity: qty }];
    });
  }

  function updateQuantity(key, quantity) {
    setItems((prev) => {
      const line = prev.find((i) => keyOf(i) === key);
      if (!line) return prev;
      const others = totalOf(prev, line.product) - line.quantity;
      const max = Math.max(1, line.stock - others);
      return prev.map((i) =>
        keyOf(i) === key ? { ...i, quantity: Math.max(1, Math.min(quantity, max)) } : i
      );
    });
  }

  function removeItem(key) {
    setItems((prev) => prev.filter((i) => keyOf(i) !== key));
  }

  function clearCart() {
    setItems([]);
  }

  // Quantity of this product already in the cart (all sizes together)
  const inCartOf = (productId) => totalOf(items, productId);

  // Highest quantity this cart line may have
  const maxFor = (item) => item.stock - (totalOf(items, item.product) - item.quantity);

  const count = items.reduce((sum, i) => sum + i.quantity, 0);
  const subtotal = items.reduce((sum, i) => sum + i.price * i.quantity, 0);

  return (
    <CartContext.Provider
      value={{
        items, addItem, updateQuantity, removeItem, clearCart,
        count, subtotal, keyOf, inCartOf, maxFor,
      }}
    >
      {children}
    </CartContext.Provider>
  );
}