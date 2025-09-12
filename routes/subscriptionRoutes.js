const express = require('express');
const router = express.Router();
const subscriptionController = require('../Controllers/subscriptionController');
const {requireAuthUser} = require ("../middlewares/authmiddlewares");
const {checkRole} = require("../middlewares/checkRoleMiddlewares");

// Subscriptions
router.post('/subscribeToPlan', requireAuthUser, checkRole(['member']), subscriptionController.subscribeToPlan);
router.post('/cancelSubscription/:id', requireAuthUser, checkRole(['member']), subscriptionController.cancelSubscription);
router.get('/getSubscriptionById/:id', requireAuthUser, subscriptionController.getSubscriptionById);
router.get('/listSubscriptions', requireAuthUser, checkRole(['admin']), subscriptionController.listSubscriptions);

module.exports = router;
