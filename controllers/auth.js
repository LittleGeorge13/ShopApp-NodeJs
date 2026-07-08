const bcrypt = require('bcryptjs');
const User = require('../models/user');

const { validationResult } = require('express-validator');

exports.getLogin = (req, res, next) => {
    res.render('auth/login', {
        pageTitle: 'Login',
        path: '/login',
        errors: [],
        oldInput: {
            email: '',
            password: '',
        },
    });
}

exports.postLogin = async (req, res, next) => {
    const email = req.body.email;
    const password = req.body.password;

    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(422).render('auth/login', {
        path: '/login',
        pageTitle: 'Login',
        errors: errors.array(),
        oldInput: {
            email,
            password,
        }
      });
    }

    try {
        const user = await User.findOne({ email: email });
        if (!user) {
            return res.status(422).render('auth/login', {
                path: '/login',
                pageTitle: 'Login',
                errors: [{ msg: 'No account found with this email.', path: 'email' }],
                oldInput: {
                    email,
                    password,
                }
            });
        }

        const validPassword = await bcrypt.compare(password, user.password);
        if (!validPassword) {
            return res.status(422).render('auth/login', {
                path: '/login',
                pageTitle: 'Login',
                errors: [{ msg: 'Invalid password.', path: 'password' }],
                oldInput: {
                    email,
                    password,
                }
            });
        }

        req.session.isLoggedIn = true;
        req.session.userId = user._id.toString();
        await req.session.save();
        res.redirect('/');
    } catch (error) {
        throw new Error(error);
    }
}

exports.postLogout = (req, res, next) => {
    req.session.destroy(() => {
        res.redirect('/');
    });
}

exports.getSignUp = (req, res, next) => {
    res.render('auth/signup', {
        pageTitle: 'Sign up',
        path: '/signup',
        oldInput: {
            email: '',
            password: '',
            confirmPassword: '',
        },
        errors: [],
    });
}

exports.postSignUp = async (req, res, next) => {
    const email = req.body.email;
    const password = req.body.password;
    const confirmPassword = req.body.confirmPassword;
    const errors = validationResult(req);

    if (!errors.isEmpty()) {
        return res.status(422).render('auth/signup', {
            pageTitle: 'Sign up',
            path: '/signup',
            errors: errors.array(),
            oldInput: {
                email,
                password,
                confirmPassword,
            }
        });
    }

    try {
        const existingUser = await User.findOne({ email: email });
        if (existingUser) {
            return res.status(422).render('auth/signup', {
                pageTitle: 'Sign up',
                path: '/signup',
                errors: [{ msg: 'Email exists already, please pick a different one.', path: 'email' }],
                oldInput: {
                    email,
                    password,
                    confirmPassword,
                }
            });
        }

        const hashedPassword = await bcrypt.hash(password, 12);
        const newUser = new User({ 
            email: email,
            password: hashedPassword,
            cart: { items: [], totalPrice: 0 }
         });
         await newUser.save();
         // Send a confirmation email, not done because of deprecated library
         res.redirect('/');
    } catch (error) {
        throw new Error(error);
    }
}
