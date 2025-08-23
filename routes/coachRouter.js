var express = require('express');
var router = express.Router();
/* GET users listing. */
const coachController = require ("../Controllers/coachController")

const uploadfile= require("../middlewares/uploadFile")
router.post('/addCoach', coachController.addCoach);
router.get('/getCoachs', coachController.getCoachs);
router.post('/createWorkoutPlan/:coachId', coachController.createWorkoutPlan);
router.post('/assignPlan', coachController.assignPlan);
router.post('/assignMemberToCoach',  coachController.assignMemberToCoach);

router.post('/workoutPlans/:planId/addExerciseToPlan', coachController.addExerciseToPlan);            
router.put('/workoutPlans/:planId/updateExerciseInPlan/:itemId', coachController.updateExerciseInPlan); 
router.delete('/workoutPlans/:planId/removeExerciseFromPlan/:itemId', coachController.removeExerciseFromPlan); 
module.exports = router;