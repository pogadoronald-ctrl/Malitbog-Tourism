require('dotenv').config(); 

const express = require('express');
const mongoose = require('mongoose');
const path = require('path');
const contentRoutes = require('./routes/contentRoutes');
const contactRoutes = require('./routes/contactsRoutes')
const dotenv = require('dotenv');

const app = express();

// Middleware
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Static files
app.use(express.static(path.join(__dirname, '../public')));
app.use('/uploads', express.static(path.join(__dirname, '../public/uploads')));

// Routes
app.use('/api/contents', contentRoutes);
app.use('/api/contacts', contactRoutes);

// MongoDB connection
mongoose.connect(process.env.MONGO_URI)
.then(() => console.log('MongoDB connected'))
.catch(err => console.error('MongoDB connection error:', err));

module.exports = app;
