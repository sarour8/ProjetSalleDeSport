var express = require('express');
var router = express.Router();
/* GET users listing. */
const userController = require ("../Controllers/userController")
const uploadfile= require("../middlewares/uploadFile")
const {requireAuthUser} = require ("../middlewares/authmiddlewares");
const {checkRole} = require("../middlewares/checkRoleMiddlewares");

router.post('/registerUser', uploadfile.single('user_Image'), userController.registerUser);
router.post('/login', userController.login);
router.post('/logout', requireAuthUser, userController.logout);
router.get('/getMyProfile', requireAuthUser, userController.getMyProfile);
router.put('/updateMyProfile', requireAuthUser, uploadfile.single('user_Image'), userController.updateMyProfile);

// ------------------- Admin routes -------------------
router.get('/searchAdmin', requireAuthUser, checkRole(["admin"]), userController.searchAdmin);
router.delete('/deleteAdmin', requireAuthUser, checkRole(["admin"]), userController.deleteAdmin);
router.get('/getAllUsers', requireAuthUser, checkRole(["admin"]), userController.getAllUsers);
router.get('/getUserById/:id', requireAuthUser, checkRole(["admin"]), userController.getUserById);
router.post('/searchUserByFirstName', requireAuthUser, checkRole(["admin"]), userController.searchUserByFirstName);
router.delete('/deleteUserById/:id', requireAuthUser, checkRole(["admin"]), userController.deleteUserById);
router.post('/addMember', requireAuthUser, checkRole(["admin"]), uploadfile.single('user_Image'), userController.addMember);
router.get('/getMembers', requireAuthUser, checkRole(["admin"]), userController.getMembers);
router.post('/addCoach', requireAuthUser, checkRole(["admin"]), userController.addCoach);
router.get('/getCoachs', requireAuthUser, userController.getCoachs);
router.post('/assignCoachToMember', requireAuthUser, checkRole(["admin"]), userController.assignCoachToMember);
router.get('/getPendingUsers', requireAuthUser, checkRole(["admin"]), userController.getPendingUsers);
router.put('/activateUser/:userId', requireAuthUser, checkRole(["admin"]), userController.activateUser);
router.put('/deactivateUser/:userId', requireAuthUser, checkRole(["admin"]), userController.deactivateUser);
router.put('/updatePermissions/:userId', requireAuthUser, checkRole(["admin"]), userController.updatePermissions);
router.put('/updateUser/:id', requireAuthUser, checkRole(["admin"]), uploadfile.single('user_Image'), userController.updateUser);


// ------------------- Member routes -------------------
router.put('/updateMemberMetrics', requireAuthUser, checkRole(["member"]), userController.updateMemberMetrics);
router.post('/addProgressLog', requireAuthUser, checkRole(["member"]), userController.addProgressLog);
router.get('/getMyWorkoutPlans', requireAuthUser, checkRole(["member"]), userController.getMyWorkoutPlans);
router.get('/getWorkoutPlanById/:planId', requireAuthUser, checkRole(["member"]), userController.getWorkoutPlanById);
router.post('/reserveClass', requireAuthUser, checkRole(["member"]), userController.reserveClass);
router.delete('/cancelBooking/:bookingId', requireAuthUser, checkRole(["member"]), userController.cancelBooking);
router.get('/listMyBookings', requireAuthUser, checkRole(["member"]), userController.listMyBookings);
router.post('/subscribeToPlan', requireAuthUser, checkRole(["member"]), userController.subscribeToPlan);
router.get('/getMySubscription', requireAuthUser, checkRole(["member"]), userController.getMySubscription);
router.post('/cancelSubscription', requireAuthUser, checkRole(["member"]), userController.cancelSubscription);
router.post('/placeOrder', requireAuthUser, checkRole(["member"]), userController.placeOrder);
router.get('/getMyOrders', requireAuthUser, checkRole(["member"]), userController.getMyOrders);
router.get('/getOrderDetails/:orderId', requireAuthUser, checkRole(["member"]), userController.getOrderDetails);
router.post('/initiatePayment', requireAuthUser, checkRole(["member"]), userController.initiatePayment);
router.post('/confirmPayment', requireAuthUser, checkRole(["member"]), userController.confirmPayment);



// ------------------- Coach routes -------------------
router.post('/createWorkoutPlan', requireAuthUser, checkRole(["coach"]), userController.createWorkoutPlan);
router.post('/assignPlan', requireAuthUser, checkRole(["coach"]), userController.assignPlan);
router.post('/addExerciseToPlan/:planId', requireAuthUser, checkRole(["coach"]), userController.addExerciseToPlan);
router.put('/updateExerciseInPlan/:planId/:itemId', requireAuthUser, checkRole(["coach"]), userController.updateExerciseInPlan);
router.delete('/removeExerciseFromPlan/:planId/:itemId', requireAuthUser, checkRole(["coach"]), userController.removeExerciseFromPlan);
router.get('/getWorkoutPlansByCoach', requireAuthUser, checkRole(["coach"]), userController.getWorkoutPlansByCoach);
router.get('/getWorkoutPlansByMember/:memberId', requireAuthUser, checkRole(["coach"]), userController.getWorkoutPlansByMember);
router.delete('/removeWorkoutPlan/:planId', requireAuthUser, checkRole(["coach"]), userController.removeWorkoutPlan);






module.exports = router;