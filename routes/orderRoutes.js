const express = require('express');
const router = express.Router();
const orderController = require('../Controllers/orderController');
const orderItemController = require('../Controllers/orderItemController');
const {requireAuthUser} = require ("../middlewares/authmiddlewares");
const {checkRole} = require("../middlewares/checkRoleMiddlewares");

// Orders
router.post('/placeOrder', requireAuthUser, checkRole(['member']), orderController.placeOrder);
router.get('/getOrderById/:orderId', requireAuthUser, checkRole(['member']), orderController.getOrderById);
router.get('/listOrders', requireAuthUser, checkRole(['admin']), orderController.listOrders);
router.put('/updateOrderStatus/:id', requireAuthUser, checkRole(['admin']), orderController.updateOrderStatus);

// Annuler une commande et remettre le stock (member)
router.put('/cancelOrder/:id',requireAuthUser,checkRole(['member', 'admin']),orderController.cancelOrder);
// Ajouter un item à une commande existante (member)
router.post('/addOrderItem',requireAuthUser,checkRole(['member']),orderItemController.addOrderItem);

// Supprimer un item d'une commande et remettre le stock (member)
router.delete('/deleteOrderItem/:id',requireAuthUser,checkRole(['member']),orderItemController.deleteOrderItem);


// Lister les items d'une commande (member)
router.get('/listOrderItems/:orderId',requireAuthUser,checkRole(['member']),orderItemController.listOrderItems);
module.exports = router;
