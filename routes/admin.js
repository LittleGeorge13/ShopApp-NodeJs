const path = require('path');
const express = require('express');
const router = express.Router();

const { body } = require('express-validator');
const adminController = require('../controllers/admin');

const isAuth = require('../middleware/is-auth');

const productFormValidations = [
    body('title')
      .isLength({ min: 1 })
      .withMessage('Title has to be at least 1 character.'),
    body('price')
      .isFloat({ gt: 0 })
      .withMessage('Price has to be a positive number.'),
    body('description')
      .isLength({ min: 1 })
      .withMessage('Description has to be at least 1 character.'),
];

// /admin/add-product => GET
router.get('/add-product', isAuth, adminController.getAddProduct);

// /admin/add-product => POST
router.post('/add-product',
    isAuth,
    productFormValidations,
    adminController.postAddProduct
);

// /admin/products => GET
router.get('/products', isAuth, adminController.getAdminProducts);

router.get('/edit-product/:productId', isAuth, adminController.getEditProduct);

router.post('/edit-product/:productId',
    isAuth,
    productFormValidations,
    adminController.postEditProduct
);

router.post('/delete-product/:productId', isAuth, adminController.deleteProduct);

router.delete('/delete-product/:productId', isAuth, adminController.deleteProductDeleteMethod);

module.exports = router;

// Not needed anymore but kept to have a syntax reference of exports
// module.exports.routes = router;
// exports.products = products;