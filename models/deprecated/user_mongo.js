const db_mongo = require('../util/mongo_database');
const { ObjectId } = require('mongodb');
// const Product = require('./product');

class User {
    constructor(id, username, email, cart) {
        this.id = id;
        this.name = username;
        this.email = email;
        this.cart = cart;
    }

    // User methods
    async save() {
        try {
            const db = await db_mongo();
            if (this.id) {
                await db.collection('users').updateOne(
                    { _id: new ObjectId(this.id) }, { $set: this });
            } else {
                await db.collection('users').insertOne(this);
            }
        } catch (error) {
            console.error('There was an error saving the user: ', err);
        }
    }

    static async findById(id) {
        try {
            const db = await db_mongo();
            const result = await db.collection('users').findOne({ _id: new ObjectId(id) });
            return {
                ...result,
                id: result._id.toString(),
            };
        } catch (err) {
            console.error('There was an error when fetching by id: ', err);
        }
    }

    // Cart methods
    async addToCart(product) {
        let cart = { items: [] };
        if (this.cart) {
            cart = this.cart;
        }
        const cartProductIndex = cart.items.findIndex(cp => cp.productId === product.id);

        let newQuantity = 1;
        const updatedCartItems = [...cart.items];

        if (cartProductIndex !== -1) {
            newQuantity = cart.items[cartProductIndex].quantity + 1;
            updatedCartItems[cartProductIndex].quantity = newQuantity;
        } else {
            updatedCartItems.push({ productId: product.id, quantity: newQuantity });
        }

        const updatedCart = {
            items: updatedCartItems,
        };

        try {
            const db = await db_mongo();
            await db.collection('users').updateOne(
                { _id: new ObjectId(this.id) }, { $set: { cart: updatedCart } });
        } catch (error) {
            console.error('There was an error saving the product: ', err);
        }
    }

    async getCart() {
        const productIds = this.cart.items.map(item => new ObjectId(item.productId));
        try {
            const db = await db_mongo();
            const products = await db.collection('products').find(
                { _id: { $in: productIds } }
            ).toArray();

            const formattedProducts = products.map(product => ({
                ...product,
                id: product._id.toString(),
                quantity: this.cart.items.find(item => item.productId === product._id.toString()).quantity
            }));

            const totalPrice = formattedProducts.reduce((acc, current) => {
                return acc + (current.quantity * current.price);
            }, 0);
            
            return {
                items: formattedProducts,
                totalPrice,
            };
        } catch (err) {
            console.log('There was an error when fetching the cart: ', err);
        }
    }

    async deleteItemFromCart(id) {
        const updatedCartItems = this.cart.items.filter(item => item.productId !== id);

        try {
            const db = await db_mongo();
            await db.collection('users').updateOne(
                { _id: new ObjectId(this.id) },
                { $set: { cart: { items: updatedCartItems } } });
        } catch (error) {
            console.error('There was an error saving the product: ', err);
        }
    }

    // Order methods
    async addOrder() {
        const cart = await this.getCart();

        const order = {
            items: cart.items,
            totalPrice: cart.totalPrice,
            user: {
                id: this.id,
                name: this.name,
                email: this.email,
            }
        }
        try {
            const db = await db_mongo();
            await db.collection('orders').insertOne(order);
            this.cart = { items: [], totalPrice: 0 };
            await db.collection('users').updateOne({ _id: new ObjectId(this.id) }, { $set: { cart: { items: [] } } });
        } catch (err) {
            console.log('There was an error saving the order: ', err);
        }
    }

    async getOrders() {
        try {
            const db = await db_mongo();
            return await db.collection('orders').find({}).toArray();
        } catch (err) {
            console.log('There was an error fetching the orders: ', err);
            return [];
        }
    }
}

module.exports = User;