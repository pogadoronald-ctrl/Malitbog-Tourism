const Contact = require('../models/contactModels');

// Create new contact
exports.createContact = async (req, res) => {
    try {
        const { name, description } = req.body;

        if (!name || !description) {
        return res.status(400).json({ error: 'Name and description are required.' });
        }

        const contact = new Contact({ name, description });
        await contact.save();

        res.status(201).json({ message: 'Contact saved!', contactId: contact._id });
    } catch (err) {
        console.error('Error saving contact:', err);
        res.status(500).json({ error: 'Server error' });
    }
};

// Get all contacts
exports.getContacts = async (req, res) => {
    try {
        const contacts = await Contact.find().sort({ createdAt: -1 });
        res.status(200).json(contacts);
    } catch (err) {
        console.error('Error fetching contacts:', err);
        res.status(500).json({ error: 'Failed to fetch contacts' });
    }
};

// Update contact
exports.updateContact = async (req, res) => {
    const { id } = req.params;
    const { name, description } = req.body;

    try {
        const contact = await Contact.findById(id);
        if (!contact) {
        return res.status(404).json({ error: 'Contact not found' });
    }

    contact.name = name || contact.name;
    contact.description = description || contact.description;
    contact.updatedAt = new Date();

    await contact.save();

    res.status(200).json({ message: 'Contact updated!' });
    } catch (err) {
        console.error('Error updating contact:', err);
        res.status(500).json({ error: 'Failed to update contact' });
    }
};

// Delete contact
exports.deleteContact = async (req, res) => {
    const { id } = req.params;

    try {
        const result = await Contact.findByIdAndDelete(id);
        if (!result) {
        return res.status(404).json({ error: 'Contact not found' });
        }
        res.status(200).json({ message: 'Contact deleted!' });
    } catch (err) {
        console.error('Error deleting contact:', err);
        res.status(500).json({ error: 'Failed to delete contact' });
    }
};
