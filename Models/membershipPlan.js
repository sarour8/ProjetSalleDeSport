
const mongoose = require('mongoose');

const membershipPlanSchema = new mongoose.Schema({
  name: { type: String, required: true },
  type: { type: String, enum: ['monthly','yearly'], required: true },
  price: { type: Number, required: true },
  creditsPerMonth: { type: Number, default: 0 },
  description: String
}, { timestamps: true });

const MembershipPlan = mongoose.model('MembershipPlan', membershipPlanSchema);
module.exports= MembershipPlan