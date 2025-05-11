// db.js
const { MongoClient } = require('mongodb');

async function connectDB() {
    const uri = 'mongodb://mongo:27017';  // MongoDB connection string
    const client = new MongoClient(uri);

    try {
        await client.connect();
        console.log('Connected to MongoDB');
        return client;
    } catch (error) {
        console.error('Failed to connect to MongoDB', error);
    }
}

module.exports = connectDB;
