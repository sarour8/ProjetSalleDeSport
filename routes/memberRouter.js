var express = require('express');
var router = express.Router();
/* GET users listing. */
const memberController = require ("../Controllers/memberController")
//const { authenticateJWT } = require('../middlewares/authMiddleware'); // JWT pour protéger les routes
const uploadfile= require("../middlewares/uploadFile")
const {requireAuthUser} = require ("../middlewares/authmiddlewares")

// ----- CRUD Membre -----
router.post('/addMember', memberController.addMember);              // Ajouter un membre
router.post('/addMemberV2', memberController.addMemberV2);
router.post('/addMemberWithImage', uploadfile.single("user_Image"), memberController.addMemberWithImage); // Ajouter un membre avec image
router.get('/getMembers', requireAuthUser, memberController.getMembers);  // Récupérer tous les membres
router.get('/getMyProfile/:id', requireAuthUser, memberController.getMyProfile); // Profil connecté

// ----- Profile / Metrics -----
router.patch('/updateMyProfile/:id', requireAuthUser, memberController.updateMyProfile);   // Modifier son profil
router.patch('/updateMemberMetrics', requireAuthUser, memberController.updateMemberMetrics); // Modifier ses metrics
router.post('/addProgressLog', requireAuthUser, memberController.addProgressLog);   // Ajouter log progression

// ----- Workout Plans -----
router.get('/getMyWorkoutPlans', requireAuthUser, memberController.getMyWorkoutPlans);
router.get('/getWorkoutPlanById/:planId', requireAuthUser, memberController.getWorkoutPlanById);

// ----- Coaches -----
router.get('/listCoachs',  requireAuthUser,memberController.listCoachs);

// ----- Réservations -----
router.post('/reserveClass',  requireAuthUser,memberController.reserveClass);
router.delete('/cancelBooking/:bookingId', requireAuthUser, memberController.cancelBooking);
router.get('/listMyBookings', requireAuthUser,memberController.listMyBookings);

// ----- Abonnements -----
router.post('/subscribeToPlan', requireAuthUser,memberController.subscribeToPlan);
router.get('/getMySubscription',  requireAuthUser,memberController.getMySubscription);
router.patch('/cancelSubscription', requireAuthUser, memberController.cancelSubscription);

// ----- Commandes -----
router.post('/placeOrder',requireAuthUser, memberController.placeOrder);
router.get('/getMyOrders', requireAuthUser, memberController.getMyOrders);
router.get('/getOrderDetails/:orderId', memberController.getOrderDetails);

// ----- Paiements -----
router.post('/initiatePayment',requireAuthUser, memberController.initiatePayment);
router.post('/confirmPayment', requireAuthUser, memberController.confirmPayment);
// ------ login ------
router.post('/login',  memberController.login);
router.post('/logout',requireAuthUser,  memberController.logout);
module.exports = router;
