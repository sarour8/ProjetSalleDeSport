const express = require('express');
const router = express.Router();
const bookingController = require('../Controllers/bookingController');
const {requireAuthUser} = require ("../middlewares/authmiddlewares");
const {checkRole} = require("../middlewares/checkRoleMiddlewares");

// Bookings
router.post('/reserveClass', requireAuthUser, checkRole(['member']), bookingController.reserveClass);
router.delete('/cancelBooking/:id', requireAuthUser, checkRole(['member']), bookingController.cancelBooking);
router.get('/listMyBookings/:userId', requireAuthUser, checkRole(['member']), bookingController.listMyBookings);
router.get('/getBookingById/:id', requireAuthUser, bookingController.getBookingById);

module.exports = router;
