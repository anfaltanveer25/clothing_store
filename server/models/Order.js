import mongoose from 'mongoose';

const orderItemSchema = new mongoose.Schema(
  {
    product: { type: mongoose.Schema.Types.ObjectId, ref: 'Product', required: true },
    name: { type: String, required: true },   // copied at order time
    price: { type: Number, required: true },  // copied at order time
    size: { type: String, default: '' },
    quantity: { type: Number, required: true, min: 1 },
  },
  { _id: false }
);

const orderSchema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    items: {
      type: [orderItemSchema],
      validate: [(v) => v.length > 0, 'Order must have at least one item'],
    },
    shippingAddress: {
      fullName: { type: String, required: true, trim: true },
      phone: { type: String, required: true, trim: true, minlength: 10 },
      address: { type: String, required: true, trim: true, minlength: 5 },
      city: { type: String, required: true, trim: true },
    },
    paymentMethod: { type: String, enum: ['COD'], default: 'COD' },
    deliveryFee: { type: Number, default: 0, min: 0 }, // copied at order time
    total: { type: Number, required: true, min: 0 },   // items + deliveryFee
    status: {
      type: String,
      enum: ['pending', 'shipped', 'delivered', 'cancelled'],
      default: 'pending',
    },
  },
  { timestamps: true }
);

export default mongoose.model('Order', orderSchema);