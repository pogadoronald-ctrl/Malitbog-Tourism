const express = require('express');
const path = require('path');
const connectDB = require('./models/db');  
const contactsRoutes = require('./routes/contactsRoutes');
const contentRoutes = require('./routes/contentRoutes')

const app = express();

app.use(express.json());
app.use(express.static(path.join(__dirname, '..', 'public'))); 

async function connectToDb() {
    const client = await connectDB();
    if (!client) {
        console.error("Failed to connect to the database");
        process.exit(1); 
    }
    console.log("Connected to MongoDB successfully!");

    const db = client.db('malitbogTourism');
    
    app.use((req, res, next) => {
        console.log('📥 Middleware triggered');
        req.db = db;
        next();
    });

    app.use('/api/contacts', contactsRoutes);
    app.use('/api/content', contentRoutes)

    // Static HTML route
    app.get('/', (req, res) => {
        res.sendFile(path.join(__dirname, '..', 'public', 'index.html'));
    });

    app.get('/admin', (req, res) => {
        res.sendFile(path.join(__dirname, '..', 'public', 'admin', 'admin.html'));
    });
}

module.exports = { app, connectToDb };
