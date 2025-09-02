var express = require('express');
var router = express.Router();
/* GET users listing. */
const coachController = require ("../Controllers/coachController")

const uploadfile= require("../middlewares/uploadFile")
router.post('/addCoach', coachController.addCoach);
router.get('/getCoachs', coachController.getCoachs);
router.put('/updateMyProfile', coachController.updateMyProfile);
// ---------------- WORKOUT PLAN ----------------
// Créer un plan pour un membre (coachId en params)
router.post('/createWorkoutPlan/:coachId', coachController.createWorkoutPlan);
// Assigner un plan existant à un membre
router.post('/assignPlan', coachController.assignPlan);
// Supprimer un plan d'entraînement
router.delete('/removeWorkoutPlan/:planId', coachController.removeWorkoutPlan);

// Récupérer tous les plans créés par un coach
router.get('/getWorkoutPlansByCoach/:coachId', coachController.getWorkoutPlansByCoach);

// Récupérer tous les plans assignés à un membre
router.get('/getWorkoutPlansByMember/:memberId', coachController.getWorkoutPlansByMember);

// ---------------- PLAN ITEMS (EXERCICES) ----------------
// Ajouter un exercice à un plan
router.post('/addExerciseToPlan/:planId', coachController.addExerciseToPlan);

// Modifier un exercice dans un plan
router.put('/updateExerciseInPlan/:planId/:itemId', coachController.updateExerciseInPlan);

// Supprimer un exercice du plan
router.delete('/removeExerciseFromPlan/:planId/:itemId', coachController.removeExerciseFromPlan);
         
module.exports = router;
