const mongoose = require('mongoose');
const Schema = mongoose.Schema;

const db_mongo = require('../util/mongo_database');

const userSchema = new Schema({
    email: {
        type: String,
        require: true,
    },
    password: {
        type: String,
        require: true,
    },
    cart: {
        items: [
            {
                title: { type: String, required: true },
                description: { type: String, required: true },
                productId: { type: Schema.Types.ObjectId, ref: 'Product',  required: true },
                quantity: { type: Number, required: true },
                price: { type: Number, required: true },
            }
        ],
        totalPrice: {
            type: Number,
            required: true,
        }
    },
});

userSchema.methods.addToCart = async function (product) {
    const cartProductIndex = this.cart.items.findIndex(cp => {
        return cp.productId.equals(product._id);
    });

    let newQuantity = 1;
    const updatedCartItems = [...this.cart.items];

    if (cartProductIndex !== -1) {
        newQuantity = this.cart.items[cartProductIndex].quantity + 1;
        updatedCartItems[cartProductIndex].quantity = newQuantity;
    } else {
        updatedCartItems.push({
            quantity: newQuantity,
            price: product.price,
            title: product.title,
            description: product.description,
            productId: product._id,
        });
    }

    const totalPrice = updatedCartItems.reduce((acc, item) => {
        return acc + (item.quantity * item.price);
    }, 0);

    const updatedCart = {
        items: updatedCartItems,
        totalPrice,
    };

    this.cart = updatedCart;
    await this.save();
}

userSchema.methods.removeFromCart = async function (id) {
    const updatedCartItems = this.cart.items.filter(item => !item.productId.equals(id));
    this.cart.items = updatedCartItems;
    return this.save();
}

module.exports = mongoose.model('User', userSchema);