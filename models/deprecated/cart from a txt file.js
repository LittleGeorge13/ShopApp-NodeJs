const fs = require('fs').promises;
const path = require('path');

const file = path.resolve('data', 'cart.json');

module.exports = class Cart {
    static async addProduct(id, newProduct) {
        let cart = { products: [], totalPrice: 0 };
        try {
            // Fetch the previous cart
            let data = await fs.readFile(file, 'utf8');
            if (data) {
                cart = JSON.parse(data);
            }
            // Analize the cart => Find existing product
            const existingProductIndex = cart.products.findIndex(prod => prod.id === id);
            const existingProduct = cart.products[existingProductIndex];
            let updatedProduct;
            // Add new product / increase quantity
            if (existingProduct) {
                updatedProduct = { ...existingProduct };
                updatedProduct.qty = updatedProduct.qty + 1;
                cart.products = [...cart.products];
                cart.products[existingProductIndex] = updatedProduct;
            } else {
                updatedProduct = { id: id, qty: 1, ...newProduct };
                cart.products = [...cart.products, updatedProduct];
            }
            cart.totalPrice = cart.totalPrice + newProduct.price;

            await fs.writeFile(file, JSON.stringify(cart));
        } catch (err) {
            console.log("There was an error when saving to cart: ", err);
        }
    }

    static async deleteProduct(id) {
        let cart = { products: [], totalPrice: 0 };
        try {
            let data = await fs.readFile(file, 'utf8');
            if (data) {
                cart = JSON.parse(data);
            }
            const productToDelete = cart.products.find(product => product.id === id);
            const updatedProducts = cart.products.filter(product => product.id !== id);
            if (!productToDelete) {
                return;
            }
            cart.products = [...updatedProducts];
            cart.totalPrice = cart.totalPrice - (productToDelete.qty * productToDelete.price);

            await fs.writeFile(file, JSON.stringify(cart));
        } catch (err) {
            console.log("There was an error when deleting product from cart: ", err);
        }
    }

    static async getProductsFromCart() {
        let cart = { products: [], totalPrice: 0 };
        try {
            let data = await fs.readFile(file, 'utf8');
            if (data) {
                cart = JSON.parse(data);
            }
            return cart;
        } catch (err) {
            console.log("There was an error when deleting product from cart: ", err);
        }
    }
}