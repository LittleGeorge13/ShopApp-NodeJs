const db_postgres = require('../util/postgres_database');
const { ObjectId } = require('mongodb');

class Product {
  constructor(id, title, imageUrl, price, description) {
    this.id = id;
    this.title = title;
    this.imageUrl = imageUrl;
    this.price = parseInt(price);
    this.description = description;
  }

  async save() {
    // POSTGRES QUERY
    try {
      const result = await db_postgres.query(`INSERT INTO products (title, price, description, imageUrl) VALUES ($1, $2, $3, $4);`,
        [this.title, this.price, this.description, this.imageUrl]);
    } catch (err) {
      console.error('There was an error saving the product: ', err);
    }
  }

  static async deleteProduct(id) {
    // POSTGRES QUERY
    try {
      const result = await db_postgres.query('DELETE FROM products WHERE id=$1', [id]);
    } catch (err) {
      console.error('There was an error when deleting the product: ', err);
    }
  }

  static async fetchAll() {
    // POSTGRES QUERY
    try {
      const result = await db_postgres.query('SELECT * FROM products');
      return result.rows;
    } catch (err) {
      console.error('There was an error fetching data: ', err);
    }
  }

  static async findById(id) {
    // POSTGRES QUERY
    try {
      const result = await db_postgres.query('SELECT * FROM products WHERE id = $1', [id]);
      return result.rows[0];
    } catch (err) {
      console.error('There was an error fetching data: ', err);
    }
  }
}

exports.Product = Product;