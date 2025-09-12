const express = require('express');
const router = express.Router();
const workoutPlanController = require('../Controllers/workoutPlanController');
const {requireAuthUser} = require ("../middlewares/authmiddlewares");
const {checkRole} = require("../middlewares/checkRoleMiddlewares");

// Workout Plans
router.post('/addWorkoutPlan', requireAuthUser, checkRole(['coach']), workoutPlanController.addWorkoutPlan);
router.put('/updateWorkoutPlan/:id', requireAuthUser, checkRole(['coach']), workoutPlanController.updateWorkoutPlan);
router.delete('/deleteWorkoutPlan/:id', requireAuthUser, checkRole(['coach']), workoutPlanController.deleteWorkoutPlan);
router.get('/getWorkoutPlanById/:id', requireAuthUser, workoutPlanController.getWorkoutPlanById);
router.get('/listWorkoutPlans', requireAuthUser, workoutPlanController.listWorkoutPlans);

module.exports = router;
