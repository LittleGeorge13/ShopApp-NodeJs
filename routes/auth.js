const express = require('express');
const router = express.Router();

const { body } = require('express-validator');
const authController = require('../controllers/auth');

router.get('/login', authController.getLogin);
router.post('/login',
  [
    body('email')
      .normalizeEmail()
      .isEmail()
      .withMessage('Please enter a valid email address.'),
    body('password')
      .trim()
      .isLength({ min: 5 })
      .withMessage('Password has to be at least 5 characters.')
      .isAlphanumeric()
      .withMessage('Password should be alphanumeric.'),
  ],
  authController.postLogin
);
router.post('/logout', authController.postLogout);

router.get('/signup', authController.getSignUp);
router.post(
    '/signup',
    [
        body('email')
          .normalizeEmail()
          .isEmail()
          .withMessage('Please enter a valid email.'),
        body('password')
          .trim()
          .isLength({ min: 5 })
          .withMessage('Password has to be at least 5 characters.')
          .isAlphanumeric()
          .withMessage('Password should be alphanumeric.'),
        body('confirmPassword')
          .trim()
          .custom((value, { req }) => {
            if (value !== req.body.password) {
              throw new Error('Passwords have to match!');
            }
            return true;
          }),
    ],
    authController.postSignUp
);

module.exports = router;