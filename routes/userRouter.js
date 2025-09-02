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
//admin
router.post('/createAdmin', userController.createAdmin);
// Récupérer l'admin (GET)
router.get('/searchAdmin', userController.searchAdmin);

// Supprimer l'admin (DELETE)
router.delete('/deleteAdmin', userController.deleteAdmin);

// Ajouter / créer un utilisateur (membre ou coach)
router.post('/registerUser', userController.registerUser);
//assigner un coach a un membre  (isActive = false)
router.post('/assignCoachToMember', userController.assignCoachToMember);
// Récupérer les utilisateurs en attente (isActive = false)
router.get('/getPendingUsers',  userController.getPendingUsers);
// Activer un utilisateur (admin)
router.put('/activateUser/:userId',  userController.activateUser);

// Désactiver / bloquer un utilisateur (admin)
router.put('/deactivateUser/:userId',  userController.deactivateUser);

// Modifier les permissions d’un utilisateur (admin)
router.put('/updatePermissions/:userId', userController.updatePermissions);



// Admin met à jour n'importe quel utilisateur
router.put('/updateUserByAdmin/:userId',  userController.updateUserByAdmin);

module.exports = router;