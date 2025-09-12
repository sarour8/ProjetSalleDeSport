// models/OrderItem.js
const mongoose = require('mongoose');

const orderItemSchema = new mongoose.Schema({
  orderId: { type: mongoose.Schema.Types.ObjectId, ref: 'Order' },
  productId: { type: mongoose.Schema.Types.ObjectId, ref: 'Product' },
  qty: { type: Number, required: true, default: 1 },
  price: { type: Number, required: true }
}, { timestamps: true });

 const OrderItem = mongoose.model('OrderItem', orderItemSchema);
module.exports =OrderItem;