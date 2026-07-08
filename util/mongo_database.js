const { MongoClient } = require('mongodb');
require('dotenv').config();

const uri = `mongodb+srv://${process.env.MONGO_DB_USER}:${process.env.MONGO_DB_PASSWORD}@cluster0.bhrgwvi.mongodb.net/?appName=Cluster0`;

let client;
let db;

async function connectDB() {
    if (db) return db;  // reuse existing connection

    client = new MongoClient(process.env.MONGO_URI);
    await client.connect();

    db = client.db("shop");
    return db;
}

module.exports = connectDB;