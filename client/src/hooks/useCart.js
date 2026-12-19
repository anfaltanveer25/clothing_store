import { useContext } from 'react';
import { CartContext } from '../context/cartCtx';

export function useCart() {
  return useContext(CartContext);
}