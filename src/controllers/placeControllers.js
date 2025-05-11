const { getDB } = require('../models/db');

exports.addPlace = async (req, res) => {
    const { name, location, description } = req.body;
    try {
        const db = getDB();
        const result = await db.collection('places').insertOne({ name, location, description });
        res.json({ message: 'Place added', id: result.insertedId });
    } catch (err) {
        res.status(500).json({ error: 'Failed to add place' });
    }
};

exports.getPlaces = async (req, res) => {
    try {
        const db = getDB();
        const data = await db.collection('places').find().toArray();
        res.json(data);
    } catch (err) {
        res.status(500).json({ error: 'Failed to fetch places' });
    }
};
