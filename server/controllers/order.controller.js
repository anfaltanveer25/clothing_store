import Order from '../models/Order.js';
import Product from '../models/Product.js';

const DELIVERY_FEE = 200; // flat delivery charge in Rs.

// Put the items of a cancelled order back into stock
async function restoreStock(order) {
  for (const item of order.items) {
    await Product.updateOne({ _id: item.product }, { $inc: { stock: item.quantity } });
  }
}

// POST /api/orders  (customers only)
export async function createOrder(req, res) {
  if (req.user.role === 'admin') {
    return res.status(403).json({
      message: 'Admin accounts cannot place orders. Please use a customer account.',
    });
  }

  const { items, shippingAddress } = req.body;

  if (!Array.isArray(items) || items.length === 0) {
    return res.status(400).json({ message: 'Order must have at least one item' });
  }
  if (!shippingAddress || typeof shippingAddress !== 'object') {
    return res.status(400).json({ message: 'Shipping address is required' });
  }

  // Check every item and build it from the database, not from the client
  const orderItems = [];
  const requested = {}; // total quantity asked per product, across all sizes
  let itemsTotal = 0;

  for (const item of items) {
    const qty = item.quantity;
    if (typeof item.product !== 'string' || !Number.isInteger(qty) || qty < 1) {
      return res.status(400).json({ message: 'Invalid item in order' });
    }

    const product = await Product.findById(item.product);
    if (!product) {
      return res.status(404).json({ message: 'A product in your cart no longer exists' });
    }

    requested[item.product] = (requested[item.product] || 0) + qty;
    if (product.stock < requested[item.product]) {
      return res.status(400).json({
        message: `Only ${product.stock} left in stock for ${product.name}`,
      });
    }
    if (product.sizes.length > 0 && !product.sizes.includes(item.size)) {
      return res.status(400).json({ message: `Please choose a valid size for ${product.name}` });
    }

    orderItems.push({
      product: product._id,
      name: product.name,
      price: product.price,
      size: item.size || '',
      quantity: qty,
    });
    itemsTotal += product.price * qty;
  }

  // Only take the four address fields we expect
  const { fullName, phone, address, city } = shippingAddress;
  const order = await Order.create({
    user: req.user.id,
    items: orderItems,
    shippingAddress: { fullName, phone, address, city },
    deliveryFee: DELIVERY_FEE,
    total: itemsTotal + DELIVERY_FEE, // the server decides the total, never the client
  });

  // Reduce stock only after the order was saved successfully
  for (const item of orderItems) {
    await Product.updateOne({ _id: item.product }, { $inc: { stock: -item.quantity } });
  }

  res.status(201).json(order);
}

// GET /api/orders/mine  (logged-in user: only their own orders)
export async function getMyOrders(req, res) {
  const orders = await Order.find({ user: req.user.id }).sort({ createdAt: -1 });
  res.json(orders);
}

// GET /api/orders  (admin: all orders, optional ?status=pending)
export async function getAllOrders(req, res) {
  const filter = {};
  if (typeof req.query.status === 'string' && req.query.status) {
    filter.status = req.query.status;
  }
  const orders = await Order.find(filter)
    .populate('user', 'name email')
    .sort({ createdAt: -1 });
  res.json(orders);
}

// GET /api/orders/:id  (the owner or an admin)
export async function getOrder(req, res) {
  const order = await Order.findById(req.params.id).populate('user', 'name email');
  if (!order) return res.status(404).json({ message: 'Order not found' });

  const isOwner = order.user._id.toString() === req.user.id;
  if (!isOwner && req.user.role !== 'admin') {
    return res.status(403).json({ message: 'Not allowed' });
  }
  res.json(order);
}

// PATCH /api/orders/:id/status  (admin)
export async function updateOrderStatus(req, res) {
  const { status } = req.body;
  if (typeof status !== 'string') {
    return res.status(400).json({ message: 'status is required' });
  }

  const order = await Order.findById(req.params.id);
  if (!order) return res.status(404).json({ message: 'Order not found' });

  if (order.status === 'cancelled') {
    return res.status(400).json({ message: 'A cancelled order cannot be changed' });
  }
  if (order.status === 'delivered' && status === 'cancelled') {
    return res.status(400).json({ message: 'A delivered order cannot be cancelled' });
  }

  order.status = status;
  await order.save(); // runs the enum validation, so a bad status gives 400

  if (status === 'cancelled') await restoreStock(order);

  await order.populate('user', 'name email');
  res.json(order);
}

// PATCH /api/orders/:id/cancel  (the owner, only while pending)
export async function cancelMyOrder(req, res) {
  const order = await Order.findById(req.params.id);
  if (!order) return res.status(404).json({ message: 'Order not found' });

  if (order.user.toString() !== req.user.id) {
    return res.status(403).json({ message: 'Not allowed' });
  }
  if (order.status !== 'pending') {
    return res.status(400).json({ message: 'Only pending orders can be cancelled' });
  }

  order.status = 'cancelled';
  await order.save();
  await restoreStock(order);

  res.json(order);
}

// DELETE /api/orders/:id  (admin, only finished orders)
export async function deleteOrder(req, res) {
  const order = await Order.findById(req.params.id);
  if (!order) return res.status(404).json({ message: 'Order not found' });

  if (order.status !== 'cancelled' && order.status !== 'delivered') {
    return res.status(400).json({
      message: 'Only cancelled or delivered orders can be deleted',
    });
  }

  await order.deleteOne();
  res.sendStatus(204);
}