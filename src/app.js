// src/app.js
const express = require('express');
const path = require('path');
const connectDB = require('./models/db');  // Adjust the path if needed

const app = express();

// Middleware
app.use(express.json());
app.use(express.static(path.join(__dirname, '..', 'public'))); // Adjust the path if needed

// Connect to MongoDB
async function connectToDb() {
    const client = await connectDB();
    if (!client) {
        console.error("Failed to connect to database");
        process.exit(1); // Stop the app if DB connection fails
    }

    const db = client.db('malitbogTourism');
    const places = db.collection('places');

    // API routes
    app.post('/api/add-place', async (req, res) => {
        const { name, location, description } = req.body;
        const result = await places.insertOne({ name, location, description });
        res.json({ message: 'Place added', id: result.insertedId });
    });

    app.get('/api/places', async (req, res) => {
        const data = await places.find().toArray();
        res.json(data);
    });

    // Static HTML route
    app.get('/', (req, res) => {
        res.sendFile(path.join(__dirname, '..', 'public', 'index.html'));
    });

    app.get('/admin', (req, res) => {
        res.sendFile(path.join(__dirname, '..', 'public', 'admin', 'admin.html'));
    });

    app.get('/admin/contact-information', (req, res) => {
        res.sendFile(path.join(__dirname, '..', 'public', 'admin', 'contact.html'));
    });

    app.get('/admin/content', (req, res) => {
        res.sendFile(path.join(__dirname, '..', 'public', 'admin', 'content.html'));
    });

    app.get('/admin/feedback', (req, res) => {
        res.sendFile(path.join(__dirname, '..', 'public', 'admin', 'feedback.html'));
    });

    app.get('/admin/users', (req, res) => {
        res.sendFile(path.join(__dirname, '..', 'public', 'admin', 'users.html'));
    });

    app.get('/admin/settings', (req, res) => {
        res.sendFile(path.join(__dirname, '..', 'public', 'admin', 'settings.html'));
    });
}

connectToDb().then(() => {
    console.log('Database connected successfully!');
}).catch((err) => {
    console.error('Error connecting to the database:', err);
});

// Export the app instance so index.js can listen to it
module.exports = app;
