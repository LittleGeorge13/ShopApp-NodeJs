const Product = require('../models/product');
const { validationResult } = require('express-validator');
const FileHelper = require('../util/file');

const ITEMS_PER_PAGE = 2;

exports.getAddProduct = (req, res, next) => {
    if (!req.session.isLoggedIn) {
        return res.redirect('/auth/login');
    }
    res.render('admin/add-product', {
        pageTitle: 'Add Product',
        path: '/admin/add-product',
        errors: [],
        oldInput: {
            title: '',
            price: '',
            description: '',
        }
    });
}

exports.postAddProduct = async (req, res, next) => {
    try {
        const title = req.body.title;
        const image = req.file;
        const price = req.body.price;
        const description = req.body.description;

        const errors = validationResult(req);
        const errorsArray = errors.array();
        if (!image) {
            errorsArray.push({ msg: 'image is not valid', path: 'image' });
        }
        if (errorsArray.length > 0) {
            return res.status(422).render('admin/add-product', {
                pageTitle: 'Add Product',
                path: '/admin/add-product',
                errors: errorsArray,
                oldInput: {
                    title,
                    price,
                    description,
                }
            });
        }

        const imageUrl = image.path;
        const product = new Product({
            id: null,
            title,
            imageUrl,
            price: parseFloat(price),
            description,
            userId: req.user,
        });
        await product.save();
    } catch (error) {
        throw new Error(error);
    }
    res.redirect('/admin/products');
}

exports.getEditProduct = async (req, res, next) => {
    const productId = req.params.productId;
    try {
        const product = await Product.findById(productId);
        if (!product) {
            res.redirect('/');
        }
        res.render('admin/edit-product', {
            pageTitle: 'Add Product',
            path: '/admin/edit-product',
            productToEdit: product,
            errors: [],
        });
    } catch (error) {
        throw new Error(error);
    }
}

exports.postEditProduct = async (req, res, next) => {
    try {
        if (!req.params.productId) {
            res.redirect('/');
        }

        const product = await Product.findById(req.params.productId);    
        if (!product.userId.equals(req.user._id)) {
            return res.redirect('/');
        }
        product.title = req.body.title;
        if (req.file) {
            FileHelper.deleteFile(product.imageUrl);
            product.imageUrl = req.file.path;
        }
        product.price = parseFloat(req.body.price);
        product.description = req.body.description;

        const errors = validationResult(req);
        if (!errors.isEmpty()) {
            return res.status(422).render('admin/edit-product', {
                pageTitle: 'Edit Product',
                path: '/admin/edit-product',
                errors: errors.array(),
                productToEdit: product,
            });
        }

        await product.save();
    } catch (error) {
        throw new Error(error);
    }
    res.redirect('/admin/products');
}

exports.deleteProduct = async (req, res, next) => {
    const productId = req.params.productId;
    
    try {
        const product = await Product.findById(productId);
        if (!product) {
            throw 'Product not found';
        }
        FileHelper.deleteFile(product.imageUrl);
        await Product.deleteOne({ _id: productId, userId: req.user._id });
    } catch (error) {
        throw new Error(error);
    }
    res.redirect('/admin/products');
}

exports.deleteProductDeleteMethod = async (req, res, next) => {
    const productId = req.params.productId;

    try {
        const product = await Product.findById(productId);
        if (!product) {
            return res.status(400).json({
                message: 'Product not found'
            });
        }
        FileHelper.deleteFile(product.imageUrl);
        await Product.deleteOne({ _id: productId, userId: req.user._id });
    } catch (error) {
        return res.status(500).json({
            message: error
        });
    }
    return res.status(200).json({
        message: 'success!'
    });
}

exports.getAdminProducts = async (req, res, next) => {
    const page = parseInt(req.query.page) || 1;

    try {
        const totalProducts = await Product.countDocuments();

        const products = await Product.find({ userId: req.user._id })
            .skip((page - 1) * ITEMS_PER_PAGE)
            .limit(ITEMS_PER_PAGE);
        res.render('admin/products', {
            prods: products,
            pageTitle: 'Shop',
            path: '/admin/products',
            hasProducts: products.length > 0,
            currentPage: page,
            hasNextPage: ITEMS_PER_PAGE * page < totalProducts,
            hasPrevPage: page > 1,
            nextPage: page + 1,
            prevPage: page - 1,
            lastPage: Math.ceil(totalProducts / ITEMS_PER_PAGE),
            firstPage: 1,
        });
    } catch (error) {
        throw new Error(error);
    }
}