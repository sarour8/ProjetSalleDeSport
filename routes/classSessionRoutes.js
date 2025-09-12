const express = require('express');
const router = express.Router();
const classSessionController = require('../Controllers/classSessionController');
const {requireAuthUser} = require ("../middlewares/authmiddlewares");
const {checkRole} = require("../middlewares/checkRoleMiddlewares");

// Class Sessions
router.post('/addClassSession', requireAuthUser, checkRole(['admin','coach']), classSessionController.addClassSession);
router.put('/updateClassSession/:id', requireAuthUser, checkRole(['admin','coach']), classSessionController.updateClassSession);
router.delete('/deleteClassSession/:id', requireAuthUser, checkRole(['admin','coach']), classSessionController.deleteClassSession);
router.get('/getClassSessionById/:id', requireAuthUser, classSessionController.getClassSessionById);
router.get('/listClassSessions', requireAuthUser, classSessionController.listClassSessions);

module.exports = router;
