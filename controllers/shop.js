const fs = require('fs');
const path = require('path');
const PDFDocument = require('pdfkit');

const Product = require('../models/product');
const User = require('../models/user');
const Order = require('../models/order');

const ITEMS_PER_PAGE = 2;

exports.getIndex = (req, res, next) => {
    res.render('shop/index', {
        pageTitle: 'Main Page',
        path: '/shop/index',
    });
}

exports.getProducts = async (req, res, next) => {
    const page = parseInt(req.query.page) || 1;
    try {
        const totalProducts = await Product.countDocuments();

        const products = await Product.find()
            .skip((page - 1) * ITEMS_PER_PAGE)
            .limit(ITEMS_PER_PAGE);
        res.render('shop/product-list', {
            prods: products,
            pageTitle: 'Shop',
            path: '/shop/products',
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

exports.getProduct = async (req, res) => {
    const { productId } = req.params;
    try {
        const product = await Product.findById(productId);
        if (product) {
            res.render('shop/product-detail', {
                product,
                pageTitle: 'Shop',
                path: '/shop/products',
            });
        } else {
            res.redirect("/products");
        }
    } catch (error) {
        throw new Error(error);
    }
};

exports.getCart = async (req, res, next) => {
    try {
        const cart = req.user.cart;
        res.render('shop/cart', {
            pageTitle: 'Cart Page',
            path: '/shop/cart',
            cart,
        });
    } catch (error) {
        throw new Error(error);
    }
}

exports.postCart = async (req, res, next) => {
    const productId = req.body.productId;
    try {
        const product = await Product.findById(productId);
        if (product) {
            await req.user.addToCart(product);
        }
        res.redirect('/cart');
    } catch (error) {
        throw new Error(error);
    }
}

exports.postCartDeleteProduct = async (req, res, next) => {
    const productId = req.params.productId;
    try {
        await req.user.removeFromCart(productId);
    } catch (error) {
        throw new Error(error);
    }
    res.redirect('/cart');
}

exports.getOrder = async (req, res, next) => {
    const orders = await Order.find().populate({
        path: 'user',
        select: 'email'
    });
    res.render('shop/orders', {
        pageTitle: 'Orders Page',
        path: '/shop/orders',
        orders,
    });
}

exports.postOrder = async (req, res, next) => {  
    try {
        const cart = req.user.cart;
        const order = new Order({
            items: cart.items,
            totalPrice: cart.totalPrice,
            user: req.user._id,
        });

        await order.save();
        req.user.cart = { items: [], totalPrice: 0 };
        await req.user.save();
    } catch (error) {
        throw new Error(error);
    }
    res.redirect('/orders');
}

exports.getInvoice = async (req, res, next) => {
    const orderId = req.params.orderId;

    try {
        const order = await Order.findById(orderId);
        if (!order) {
            return next(new Error('No order found!'));
        }
        if (!order.user.equals(req.session.userId)) {
            return next(new Error('Unauthorized!'));
        }

        const invoiceName = "invoice-" + orderId + ".pdf";
        const invoicePath = path.join(__dirname, '..', 'data', 'invoices', invoiceName);
        const pdfDoc = new PDFDocument();

        res.setHeader('Content-Type', 'application/pdf');
        res.setHeader(
            'Content-Disposition',
            `inline; filename="${invoiceName}"`
        );

        pdfDoc.fontSize(26).text('Invoice', {
            underline: true
        });
        pdfDoc.text('-----------------------');

        let totalPrice = 0;
        order.items.forEach(prod => {
            totalPrice += prod.quantity * prod.price;
            pdfDoc
                .fontSize(14)
                .text(
                    `${prod.title} - ${prod.quantity} x $${prod.price}`
                );
        });

        pdfDoc.text('---');
        pdfDoc.fontSize(20).text(`Total Price: $${totalPrice}`);

        pdfDoc.pipe(res);
        pdfDoc.end();
    } catch (error) {
        return next(error);
    }
}

exports.getCheckout = async (req, res, next) => {
    const cart = req.user.cart;
    console.log(cart);
    res.render('shop/checkout', {
        path: '/checkout',
        pageTitle: 'Check out',
        cart,
        totalSum: cart.items.reduce((sum, item) => { return sum + (item.price * item.quantity); }, 0),
    })
};
