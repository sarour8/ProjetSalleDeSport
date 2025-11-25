const express = require('express');
const router = express.Router();
const workoutPlanController = require('../Controllers/workoutPlanController');
const {requireAuthUser} = require ("../middlewares/authmiddlewares");
const {checkRole} = require("../middlewares/checkRoleMiddlewares");

// Workout Plans
router.post('/addWorkoutPlan', workoutPlanController.addWorkoutPlan);
router.put('/updateWorkoutPlan/:id',  workoutPlanController.updateWorkoutPlan);
router.delete('/deleteWorkoutPlan/:id',  workoutPlanController.deleteWorkoutPlan);
router.get('/getWorkoutPlanById/:id',  workoutPlanController.getWorkoutPlanById);
router.get('/listWorkoutPlans',  workoutPlanController.listWorkoutPlans);
router.get("/getPlansByMember/:memberId", workoutPlanController.getPlansByMember);
module.exports = router;
