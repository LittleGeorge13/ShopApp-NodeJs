require('dotenv').config();

const http = require('http');
const path = require('path');
const mongoose = require('mongoose');

const express = require('express');
const db = require('./util/mongo_database');
const csrf = require('csurf');
const csrfProtection = csrf();

// CREATING THE MIDDLE WARE TO READ FILES
const multer = require('multer');
const fileStorage = multer.diskStorage({
    destination: (req, file, cb) => {
        cb(null, 'images')
    },
    filename: (req, file, cb) => {
        cb(null, new Date().toISOString().replace(/:/g,'-') + '-' + file.originalname);
    },
});
const fileFilter = (re, file, cb) => {
    if (file.mimetype === 'image/png' || file.mimetype === 'image/jpg' || file.mimetype === 'image/jpeg') {
        cb(null, true);
    }
    cb(null, false);
}

const User = require('./models/user');
const bodyParser = require('body-parser');
const app = express();

// CONNECTING TO A DATA BASE
const MONGODB_URI = `mongodb+srv://${process.env.MONGO_DB_USER}:${process.env.MONGO_DB_PASSWORD}@cluster0.bhrgwvi.mongodb.net/shop?appName=Cluster0`;
const session = require('express-session');
const MongoDBStore = require('connect-mongodb-session')(session);
const store = new MongoDBStore({
    uri: MONGODB_URI,
    collection: 'sessions',
});

// IMPORTING ROUTES
const adminRoutes = require('./routes/admin');
const shopRoutes = require('./routes/shop');
const authRoutes = require('./routes/auth');
const errorController = require('./controllers/error');

app.set('view engine', 'ejs');
// how to set the views folder if the name is different from "views"
// app.set('views', 'customNameOfViewFolder');

// MIDDLEWARES
app.use(bodyParser.urlencoded({ extended: false }));
app.use(multer({ storage: fileStorage, fileFilter: fileFilter }).single('image'));
app.use(express.static(path.join(__dirname, '/public')));
app.use('/images', express.static(path.join(__dirname, '/images')));
app.use(session({
    secret: process.env.SESSION_SECRET,
    resave: false,
    saveUninitialized: false,
    store: store
}));
app.use(csrfProtection);
app.use(async (req, res, next) => {
    if (!req.session.userId) {
        return next();
    }
    try {
        const user = await User.findById(req.session.userId);
        if (!user) {
            return next();
        }
        req.user = user;
        next();
    } catch (error) {
        throw new Error(error);
    }
});
app.use((req, res, next) => {
    res.locals.isAuthenticated = req.session.isLoggedIn;
    res.locals.csrfToken = req.csrfToken();
    next();
})

// ROUTES
app.use('/admin', adminRoutes);
app.use(shopRoutes);
app.use('/auth', authRoutes);

// Error Routes
app.use(errorController.get404);
// app.use((error, req, res, next) => {
//     res.render('500', {
//         pageTitle: 'Error!',
//         path: '/500',
//         error: error,
//         isAuthenticated: req.session.isLoggedIn,
//     });
// })

mongoose.connect(MONGODB_URI).then(async () => {
    app.listen(3000, () => {
        console.log(`Express server running at http://localhost:3000`);
    });
}).catch(error => {
    throw new Error(error);
});