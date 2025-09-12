
const mongoose = require('mongoose');

const checkinSchema = new mongoose.Schema({
  bookingId: { type: mongoose.Schema.Types.ObjectId, ref: 'Booking', required: true },
  scannedAt: { type: Date, default: Date.now }
});

const Checkin = mongoose.model('Checkin', checkinSchema);
module.exports= Checkin;