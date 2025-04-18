const express = require('express');
const path = require('path');
const { MongoClient } = require('mongodb');

const app = express();
const port = process.env.PORT || 8080;

// Middleware
app.use(express.json());
app.use(express.static(path.join(__dirname, 'public')));

// MongoDB connection URI and options
const uri = 'mongodb://mongo:27017';  // 'mongo' is the service name from docker-compose.yml
const client = new MongoClient(uri);

async function run() {
    try {
        // Connect to MongoDB
        await client.connect();
        console.log("Connected to MongoDB");

        const db = client.db('malitbogTourism'); // Database name
        const places = db.collection('places'); // Collection name

        // Route to insert sample data
        app.post('/api/add-place', async (req, res) => {
            const { name, location, description } = req.body;
            const result = await places.insertOne({ name, location, description });
            res.json({ message: 'Place added', id: result.insertedId });
        });

        // Route to get all places
        app.get('/api/places', async (req, res) => {
            const data = await places.find().toArray();
            res.json(data);
        });

        // Main page
        app.get('/', (req, res) => {
            res.sendFile(path.join(__dirname, 'public', 'index.html'));
        });

        // Start the server after DB connects
        app.listen(port, () => {
            console.log(`App listening on port ${port}`);
        });

    } catch (err) {
        console.error('MongoDB connection error:', err);
        await client.close();
    }
}

run();
