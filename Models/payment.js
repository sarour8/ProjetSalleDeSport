
const mongoose = require('mongoose');

const paymentSchema = new mongoose.Schema({
    memberId: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  orderId: { type: mongoose.Schema.Types.ObjectId, ref: 'Order' },
  subscriptionId: { type: mongoose.Schema.Types.ObjectId, ref: 'Subscription' },
  amount: { type: Number, required: true },
  method: { type: String, default: 'card' }, // card, cash, stripe...
  status: { type: String, enum: ['pending','completed','failed'], default: 'pending' },
  invoiceId: { type: mongoose.Schema.Types.ObjectId, ref: 'Invoice' },
  paidAt: Date,
  metadata: {} // libre pour gateway ids
}, { timestamps: true });

const Payment = mongoose.model('Payment', paymentSchema);
module.exports= Payment;