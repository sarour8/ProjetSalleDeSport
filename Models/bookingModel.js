
const mongoose = require('mongoose');

const bookingSchema = new mongoose.Schema({
  sessionId: { type: mongoose.Schema.Types.ObjectId, ref: 'ClassSession', required: true },
  memberId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  status: { type: String, enum: ['pending','confirmed','cancelled'], default: 'pending' },
  checkinId: { type: mongoose.Schema.Types.ObjectId, ref: 'Checkin' }, //optionnel: lien direct vers un checkin
  createdAt: { type: Date, default: Date.now }
});

//  Empêche qu'un même membre réserve deux fois la même session
bookingSchema.index({ sessionId: 1, memberId: 1 }, { unique: true });
 const Booking = mongoose.model('Booking', bookingSchema);
module.exports= Booking;