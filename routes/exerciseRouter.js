const express = require('express');
const router = express.Router();
const exerciseController = require('../Controllers/exerciseController');
const uploadfile= require("../middlewares/uploadFile")
router.post('/createExercise', exerciseController.createExercise);        
router.get('/listExercises', exerciseController.listExercises);          
router.get('/getExerciseById/:id', exerciseController.getExerciseById);    
router.put('/updateExercise/:id', exerciseController.updateExercise);     
router.delete('/deleteExercise/:id', exerciseController.deleteExercise); 

module.exports = router;