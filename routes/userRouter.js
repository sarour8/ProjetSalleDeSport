var express = require('express');
var router = express.Router();
const os = require("os")
/* GET users listing. */
const userController = require ("../Controllers/userController")

const uploadfile= require("../middlewares/uploadFile")

router.get('/getAllUsers', userController.getAllUsers);
router.get('/getUserById/:id', userController.getUserById);
router.get('/searchUserByFirstName', userController.searchUserByFirstName);
router.get('/getAllUsersSortedByFirstName', userController.getAllUsersSortedByFirstName);




router.delete('/deleteUserById/:id', userController.deleteUserById);
router.post('/createAdmin', userController.createAdmin);
// Récupérer l'admin (GET)
router.get('/searchAdmin', userController.searchAdmin);

// Supprimer l'admin (DELETE)
router.delete('/deleteAdmin', userController.deleteAdmin);
module.exports = router;
