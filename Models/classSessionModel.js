const mongoose = require('mongoose');

const classSessionSchema = new mongoose.Schema({
  templateId: { type: mongoose.Schema.Types.ObjectId, ref: 'ClassTemplate', required: true },
  coachId: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  startAt: { type: Date, required: true },
  capacity: { type: Number, default: 20 },
  bookings: [{ type: mongoose.Schema.Types.ObjectId, ref: 'Booking' }]
  // optionnel si tu veux un accès direct aux checkins:
// checkins: [{ type: mongoose.Schema.Types.ObjectId, ref: 'Checkin' }]
}, { timestamps: true });

// méthode d'instance pour savoir s'il reste de la place
classSessionSchema.methods.hasSpace = function(){
  return (this.bookings.length < this.capacity);
};

const ClassSession = mongoose.model('ClassSession', classSessionSchema);
module.exports= ClassSession;