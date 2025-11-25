var express = require('express');
var router = express.Router();
/* GET users listing. */
const userController = require ("../Controllers/userController")
const uploadfile= require("../middlewares/uploadFile")
const {requireAuthUser} = require ("../middlewares/authmiddlewares");


router.post('/registerUser', uploadfile.single('user_Image'), userController.registerUser);
router.post('/login', userController.login);
router.post('/logout', requireAuthUser, userController.logout);
router.get('/getMyProfile', requireAuthUser, userController.getMyProfile);
router.put('/updateMyProfile', requireAuthUser, uploadfile.single('user_Image'), userController.updateMyProfile);

// ------------------- Admin routes -------------------
router.get('/searchAdmin',  userController.searchAdmin);
router.delete('/deleteAdmin',  userController.deleteAdmin);
router.get('/getAllUsers', userController.getAllUsers);
router.get('/getUserById/:id', userController.getUserById);
router.get('/searchUserByFirstName',  userController.searchUserByFirstName);
router.delete('/deleteUserById/:id',  userController.deleteUserById);
router.post('/addUser',  uploadfile.single('user_Image'), userController.addUser);
router.get('/getMembers',  userController.getMembers);
router.put('/updateUserStatus/:userId', userController.updateUserStatus);


router.get('/getCoachs',  userController.getCoachs);
router.post('/assignCoachToMember',  userController.assignCoachToMember);
router.get('/getPendingUsers', userController.getPendingUsers);
router.put('/activateUser/:userId',  userController.activateUser);
router.put('/deactivateUser/:userId',  userController.deactivateUser);
router.put('/updatePermissions/:userId', userController.updatePermissions);
router.put('/updateUser/:id',  uploadfile.single('user_Image'), userController.updateUser);
router.get('/getUserByRole/:role',  userController.getUserByRole);
router.get('/getAllUsersSortedByFirstName',  userController.getAllUsersSortedByFirstName);


// ------------------- Member routes -------------------
router.put('/updateMemberMetrics',  userController.updateMemberMetrics);
router.post('/addProgressLog', userController.addProgressLog);
router.get('/getMyWorkoutPlans',  userController.getMyWorkoutPlans);
router.get('/getWorkoutPlanById/:planId', userController.getWorkoutPlanById);
router.post('/reserveClass',  userController.reserveClass);
router.delete('/cancelBooking/:bookingId',  userController.cancelBooking);
router.get('/listMyBookings',  userController.listMyBookings);
router.post('/subscribeToPlan',  userController.subscribeToPlan);
router.get('/getMySubscription',  userController.getMySubscription);
router.post('/cancelSubscription',  userController.cancelSubscription);
router.post('/placeOrder',  userController.placeOrder);
router.get('/getMyOrders',  userController.getMyOrders);
router.get('/getOrderDetails/:orderId',  userController.getOrderDetails);
router.post('/initiatePayment',  userController.initiatePayment);
router.post('/confirmPayment', userController.confirmPayment);



// ------------------- Coach routes -------------------
router.post('/createWorkoutPlan', userController.createWorkoutPlan);
router.post('/assignPlan',  userController.assignPlan);
router.post('/addExerciseToPlan/:planId',  userController.addExerciseToPlan);
router.put('/updateExerciseInPlan/:planId/:itemId',  userController.updateExerciseInPlan);
router.delete('/removeExerciseFromPlan/:planId/:itemId',  userController.removeExerciseFromPlan);
router.get('/getWorkoutPlansByCoach',  userController.getWorkoutPlansByCoach);
router.get('/getWorkoutPlansByMember/:memberId',  userController.getWorkoutPlansByMember);
router.delete('/removeWorkoutPlan/:planId',  userController.removeWorkoutPlan);

// ✅ AJOUTEZ CETTE ROUTE
router.get('/myPlans/:memberId', async (req, res) => {
  try {
    const { memberId } = req.params;
    
    // Cherche tous les programmes où le membre est dans assignedTo
    const plans = await WorkoutPlan.find({ 
      assignedTo: { $in: [memberId] } // cherche si memberId est dans le tableau assignedTo
    })
    .populate('exercises') // pour avoir les détails des exercices
    .populate('assignedTo', 'firstName lastName email') 
    .populate('createdBy', 'firstName lastName')
    .sort({ createdAt: -1 });

    console.log(`Found ${plans.length} plans for member ${memberId}`);

    res.status(200).json({ 
      success: true, 
      plans: plans,
      count: plans.length 
    });
  } catch (error) {
    console.error('Error fetching member plans:', error);
    res.status(500).json({ 
      success: false, 
      message: 'Error fetching workout plans',
      error: error.message 
    });
  }
});




module.exports = router;