const express = require('express');
const router = express.Router();
const productController = require('../Controllers/productController');
const {requireAuthUser} = require ("../middlewares/authmiddlewares");
const {checkRole} = require("../middlewares/checkRoleMiddlewares");

// Products CRUD

router.post('/addProduct', requireAuthUser, checkRole(['admin']), productController.addProduct);
router.put('/updateProduct/:id', requireAuthUser, checkRole(['admin']), productController.updateProduct);
router.delete('/deleteProduct/:id', requireAuthUser, checkRole(['admin']), productController.deleteProduct);
router.get('/getProductById/:id', requireAuthUser, productController.getProductById);
router.get('/listProducts', requireAuthUser, productController.listProducts);

module.exports = router;
