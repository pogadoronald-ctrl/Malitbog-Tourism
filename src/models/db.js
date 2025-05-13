const { MongoClient } = require('mongodb');

async function connectDB(retries = 5, delay = 3000) {
    const uri = 'mongodb://mongo:27017/';
    const client = new MongoClient(uri);

    while (retries) {
        try {
            await client.connect();
            console.log('Connected to MongoDB');

            const admin = client.db().admin();
            const info = await admin.serverStatus();
            console.log('🖥️ Server Info:', {
                host: info.host,
                version: info.version,
                process: info.process,
            });

            return client;
        } catch (error) {
            console.error(`MongoDB connection failed. Retries left: ${retries - 1}`);
            retries--;

            if (!retries) {
                console.error('All MongoDB connection attempts failed.');
                throw error;
            }

            await new Promise(res => setTimeout(res, delay));
        }
    }
}

module.exports = connectDB;
