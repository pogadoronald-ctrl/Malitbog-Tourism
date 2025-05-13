const { ObjectId } = require('mongodb');


exports.createContact = async (req, res) => {
    try {
        const { name, description } = req.body;

        if (!name || !description) {
            console.warn('Missing name or description');
            return res.status(400).json({ error: 'Name and description are required.' });
        }

        const contact = {
            name,
            description,
            createdAt: new Date()
        };

        const result = await req.db.collection('contacts').insertOne(contact);

        if (result && result.insertedId) {
            console.log('Inserted contact ID:', result.insertedId);
            res.status(201).json({ message: 'Contact saved!', contactId: result.insertedId });
        } else {
            console.error('Failed to insert contact - no insertedId returned');
            throw new Error('Failed to insert the contact');
        }

    } catch (err) {
        console.error('Error saving contact:', err);
        res.status(500).json({ error: 'Server error' });
    }
};

exports.getContacts = async (req, res) => {
    try {
        const contacts = await req.db.collection('contacts').find({}).toArray();
        res.status(200).json(contacts);
    } catch (err) {
        console.error('Error fetching contacts:', err);
        res.status(500).json({ error: 'Failed to fetch contacts' });
    }
};


exports.updateContact = async (req, res) => {
    const { id } = req.params;
    const { name, description } = req.body;

    if (!ObjectId.isValid(id)) {
        return res.status(400).json({ error: 'Invalid contact ID' });
    }  

    try {

        const result = await req.db.collection('contacts').updateOne(
            { _id: new ObjectId(id) },
            { $set: { name, description, updatedAt: new Date() } }
        );

        if (result.modifiedCount > 0) {
            res.status(200).json({ message: 'Contact updated!' });
        } else {
            res.status(404).json({ error: 'Contact not found or no changes made' });
        }
    } catch (err) {
        console.error('Error updating contact:', err);
        res.status(500).json({ error: 'Failed to update contact' });
    }
};

exports.deleteContact = async (req, res) => {
    const { id } = req.params;

    if (!ObjectId.isValid(id)) {
        return res.status(400).json({ error: 'Invalid contact ID' });
    }   

    try {
        const result = await req.db.collection('contacts').deleteOne({ _id: new ObjectId(id) });

        if (result.deletedCount > 0) {
            res.status(200).json({ message: 'Contact deleted!' });
        } else {
            res.status(404).json({ error: 'Contact not found' });
        }
    } catch (err) {
        console.error('Error deleting contact:', err);
        res.status(500).json({ error: 'Failed to delete contact' });
    }
};



