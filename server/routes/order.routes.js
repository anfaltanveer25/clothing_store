import { Router } from 'express';
import {
  createOrder,
  getMyOrders,
  getAllOrders,
  getOrder,
  updateOrderStatus,
  cancelMyOrder,
  deleteOrder,
} from '../controllers/order.controller.js';
import { protect, requireRole } from '../middleware/auth.js';

const router = Router();

router.post('/', protect, createOrder);
router.get('/mine', protect, getMyOrders);
router.get('/', protect, requireRole('admin'), getAllOrders);
router.get('/:id', protect, getOrder);
router.patch('/:id/status', protect, requireRole('admin'), updateOrderStatus);
router.patch('/:id/cancel', protect, cancelMyOrder);
router.delete('/:id', protect, requireRole('admin'), deleteOrder);

export default router;