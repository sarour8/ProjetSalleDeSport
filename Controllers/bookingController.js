const Booking = require('../Models/bookingModel');
const ClassSession = require('../Models/classSessionModel');
const User = require('../Models/userModel');

// Réserver un cours
module.exports.reserveClass = async (req, res) => {
  try {
    const { userId, classSessionId } = req.body;
     const classSession = await classSession.findById(classSessionId).populate('bookings');
    if (!classSession) return res.status(404).json({ message: 'Class session not found' });

    // Vérifier s'il reste de la place
    if (!classSession.hasSpace()) {
      return res.status(400).json({ message: 'No seats available for this class' });
    }

    // Vérifier si l'utilisateur a déjà réservé cette séance
    const alreadyBooked = classSession.bookings.some(b => b.user.toString() === userId);
    if (alreadyBooked) {
      return res.status(400).json({ message: 'You have already booked this class' });
    }

    // Créer la réservation
    const booking = new Booking({ user: userId, classSession: classSessionId });
    await booking.save();

    // Ajouter l'ID de réservation à la séance
    classSession.bookings.push(booking._id);
    await classSession.save();

    const populatedBooking = await booking.populate('user classSession');

    res.status(201).json({ message: 'Class booked successfully', booking: populatedBooking });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};
   

// Annuler réservation
module.exports.cancelBooking = async (req, res) => {
  try {
    const { id } = req.params;

    const booking = await Booking.findById(id);
    if (!booking) return res.status(404).json({ message: 'Booking not found' });

    // Supprimer la réservation de la séance
    const classSession = await ClassSession.findById(booking.classSession);
    if (classSession) {
      classSession.bookings = classSession.bookings.filter(b => b.toString() !== booking._id.toString());
      await classSession.save();
    }

    // Supprimer la réservation
    await Booking.findByIdAndDelete(id);

    res.status(200).json({ message: 'Booking canceled successfully', booking });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

// Lister réservations d’un utilisateur
module.exports.listMyBookings = async (req, res) => {
  try {
    const { userId } = req.params;
    const bookings = await Booking.find({ user: userId }).populate('classSession');
    res.status(200).json({ bookings });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

// Récupérer une réservation
module.exports.getBookingById = async (req, res) => {
  try {
    const { id } = req.params;
    const booking = await Booking.findById(id).populate('classSession user');
    if (!booking) return res.status(404).json({ message: 'Booking not found' });
    res.status(200).json({ booking });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};
