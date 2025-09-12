const express = require('express');
const router = express.Router();
const paymentController = require('../Controllers/paymentController');
const {requireAuthUser} = require ("../middlewares/authmiddlewares");
const {checkRole} = require("../middlewares/checkRoleMiddlewares");

// Payments
router.post('/initiatePayment', requireAuthUser, checkRole(['member']), paymentController.initiatePayment);
router.post('/confirmPayment', requireAuthUser, checkRole(['member']), paymentController.confirmPayment);
router.get('/getPaymentById/:id', requireAuthUser, checkRole(['admin']), paymentController.getPaymentById);
router.get('/listPayments', requireAuthUser, checkRole(['admin']), paymentController.listPayments);

module.exports = router;
