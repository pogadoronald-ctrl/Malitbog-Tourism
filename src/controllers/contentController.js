const fs = require('fs');
const path = require('path');
const ContentModel = require('../models/contentModels');

exports.createContent = async (req, res) => {
    try {
        console.log('req.body:', req.body);
        console.log('req.files:', req.files);

        const { title, description, address } = req.body;

        if (!title || !description || !address) {
        return res.status(400).json({ error: 'Title, description, and address are required' });
        }

        const bgImage = req.files['bg-image']?.[0]?.filename || null;
        const imgAndVids = req.files['img-vids']?.map(file => file.filename) || [];

        const newContent = new ContentModel({
        title,
        description,
        address,
        bgImage,
        imgAndVids,
        });

        const savedContent = await newContent.save();
        res.status(201).json(savedContent);
    } catch (error) {
        console.error('Error creating content:', error);
        res.status(500).json({ error: 'Failed to create content' });
    }
};


exports.getAllContents = async (req, res) => {
    try {
        const contents = await ContentModel.find();
        console.log('Fetched contents:', contents);
        res.status(200).json(contents);
    } catch (error) {
        console.error('Error fetching contents:', error);
        res.status(500).json({ message: 'Failed to fetch contents' });
    }
};


exports.updateContent = async (req, res) => {
    try {
        const contentId = req.params.id;
        const { title, description, address } = req.body;

        const bgImage = req.files['bg-image']?.[0]?.filename;
        const imgAndVids = req.files['img-vids']?.map(file => file.filename);

        const updateFields = { title, description, address };
        if (bgImage) updateFields.bgImage = bgImage;
        if (imgAndVids && imgAndVids.length > 0) updateFields.imgAndVids = imgAndVids;

        const updatedContent = await ContentModel.findByIdAndUpdate(contentId, updateFields, { new: true });

        if (!updatedContent) {
        return res.status(404).json({ error: 'Content not found' });
        }

        res.status(200).json(updatedContent);
    } catch (error) {
        console.error('Error updating content:', error);
        res.status(500).json({ error: 'Failed to update content' });
    }
};

exports.deleteContent = async (req, res) => {
    try {
        const contentId = req.params.id;
        const content = await ContentModel.findById(contentId);

        if (!content) {
            return res.status(404).json({ error: 'Content not found' });
        }

        // Delete bgImage file if exists
        if (content.bgImage) {
            const bgImagePath = path.join(__dirname, '..', 'uploads', content.bgImage);
            if (fs.existsSync(bgImagePath)) {
                fs.unlinkSync(bgImagePath);
            }
        }

        // Delete imgAndVids files if exist
        if (content.imgAndVids && content.imgAndVids.length > 0) {
            content.imgAndVids.forEach(file => {
                const filePath = path.join(__dirname, '..', 'uploads', file);
                if (fs.existsSync(filePath)) {
                    fs.unlinkSync(filePath);
                }
            });
        }

        // Now delete content record from DB
        await ContentModel.findByIdAndDelete(contentId);

        res.status(200).json({ message: 'Content and files deleted successfully' });
    } catch (error) {
        console.error('Error deleting content:', error);
        res.status(500).json({ error: 'Failed to delete content' });
    }
};

