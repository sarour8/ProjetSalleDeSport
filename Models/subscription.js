
const mongoose = require('mongoose');

const subscriptionSchema = new mongoose.Schema({
  memberId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  planId: { type: mongoose.Schema.Types.ObjectId, ref: 'MembershipPlan', required: true },
  startAt: { type: Date, default: Date.now },
  endAt: Date,
  paymentId: { type: mongoose.Schema.Types.ObjectId, ref: 'Payment' } ,
  status: { type: String, enum: ['active','expired','cancelled'], default: 'active' }
}, { timestamps: true });

const Subscription= mongoose.model('Subscription', subscriptionSchema);
module.exports =Subscription