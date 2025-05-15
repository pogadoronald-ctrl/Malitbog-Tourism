const mongoose = require('mongoose');

const contactSchema = new mongoose.Schema({
    name: {
    type: String,
    required: true,
    trim: true
    },
    description: {
        type: String,
        required: true,
        trim: true
    },
    createdAt: {
        type: Date,
        default: Date.now
    },
    updatedAt: {
        type: Date
    }
});

const Contact = mongoose.model('Contact', contactSchema);

module.exports = Contact;
