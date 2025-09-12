
const mongoose = require('mongoose');

const orderSchema = new mongoose.Schema({
  memberId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  total: { type: Number, default: 0 },
  status: { type: String, enum: ['pending','paid','cancelled','delivered'], default: 'pending' },
  items: [{ type: mongoose.Schema.Types.ObjectId, ref: 'OrderItem' }],
  paymentId: { type: mongoose.Schema.Types.ObjectId, ref: 'Payment' },
invoiceId: { type: mongoose.Schema.Types.ObjectId, ref: 'Invoice' },
  createdAt: { type: Date, default: Date.now }
});

 const Order = mongoose.model('Order', orderSchema);
module.exports = Order;