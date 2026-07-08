const db_mongo = require('../util/mongo_database');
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
    try {
      const db = await db_mongo();
      if (this.id) {
        await db.collection('products').updateOne(
          { _id: new ObjectId(this.id) }, { $set: this });
      } else {
        await db.collection('products').insertOne(this);
      }
    } catch (error) {
      console.error('There was an error saving the product: ', err);
    }
  }

  static async deleteProduct(id) {
    // MONGO DB QUERY
    try {
      const db = await db_mongo();
      await db.collection('products').deleteOne({ _id: new ObjectId(id) });
    } catch (err) {
      console.error('There was an error when deleting the product: ', err);
    }
  }

  static async fetchAll() {
    // MONGO DB QUERY
    try {
      const db = await db_mongo();
      const result = await db.collection('products').find({}).toArray();
      let mappedResult = result.map(item => ({
        ...item,
        id: item._id.toString(),
      }
      ))
      return mappedResult;
    } catch (err) {
      console.error('There was an error fetching data: ', err);
    }
  }

  static async findById(id) {
    // MONGO DB QUERY
    try {
      const db = await db_mongo();
      const result = await db.collection('products').findOne({ _id: new ObjectId(id) });
      return {
        ...result,
        id: result._id.toString(),
      };
    } catch (err) {
      console.error('There was an error when fetching by id: ', err);
    }
  }
}

exports.Product = Product;