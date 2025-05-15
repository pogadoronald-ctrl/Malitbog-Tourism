const fs = require('fs/promises');
const path = require('path');
const {
    Attractions,
    Accommodations,
    FoodBeverages,
    ArtsProducts,
    Festivals,
    Articles,
    Culture,
} = require('../models/contentModels');

// Helper to get Mongoose model by category string
function getModelByCategory(category) {
    switch (category.toLowerCase()) {
        case 'attractions':
        return Attractions;
        case 'accommodations':
        return Accommodations;
        case 'food_beverages':
        case 'foodbeverages':
        return FoodBeverages;
        case 'arts_products':
        case 'artsproducts':
        return ArtsProducts;
        case 'festivals':
        return Festivals;
        case 'articles':
        return Articles;
        case 'culture':
        return Culture;
        default:
        return  res.status(400).json({ error: 'Invalid category' });
    }
}

// Create Content
exports.createContent = async (req, res) => {
    try {
        const { category, title, description, address } = req.body;
        if (!category) {
        return res.status(400).json({ error: 'Category is required' });
        }

        const Model = getModelByCategory(category);
        if (!Model) {
        return res.status(400).json({ error: 'Invalid category' });
        }
        if (!title || !description || !address) {
        return res.status(400).json({ error: 'Title, description, and address are required' });
        }

        const bgImage = req.files['bg-image']?.[0]?.filename || null;
        const imgAndVids = req.files['img-vids']?.map(file => file.filename) || [];

        const newContent = new Model({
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

// Get All Contents by category (query param: ?category=...)
exports.getAllContents = async (req, res) => {
    try {
        const category = req.query.category;
        if (!category) {
        return res.status(400).json({ error: 'Category query parameter is required' });
        }

        const Model = getModelByCategory(category);
        if (!Model) {
        return res.status(400).json({ error: 'Invalid category' });
        }

        const contents = await Model.find();
        res.status(200).json(contents);
    } catch (error) {
        console.error('Error fetching contents:', error);
        res.status(500).json({ message: 'Failed to fetch contents' });
    }
};

// Update Content by ID
exports.updateContent = async (req, res) => {
    try {
        const contentId = req.params.id;
        const { category, title, description, address } = req.body;

        if (!category) {
        return res.status(400).json({ error: 'Category is required' });
        }

        const Model = getModelByCategory(category);
        if (!Model) {
        return res.status(400).json({ error: 'Invalid category' });
        }

        const bgImage = req.files['bg-image']?.[0]?.filename;
        const imgAndVids = req.files['img-vids']?.map(file => file.filename);

        const updateFields = { title, description, address };
        if (bgImage) updateFields.bgImage = bgImage;
        if (imgAndVids && imgAndVids.length > 0) updateFields.imgAndVids = imgAndVids;

        const updatedContent = await Model.findByIdAndUpdate(contentId, updateFields, { new: true });

        if (!updatedContent) {
        return res.status(404).json({ error: 'Content not found' });
        }

        res.status(200).json(updatedContent);
    } catch (error) {
        console.error('Error updating content:', error);
        res.status(500).json({ error: 'Failed to update content' });
    }
};

// Delete Content by ID
exports.deleteContent = async (req, res) => {
    try {
        const contentId = req.params.id;
        const category = req.query.category; // read category from query

        if (!category) {
            return res.status(400).json({ error: 'Category query parameter is required for deletion' });
        }

        const Model = getModelByCategory(category);

        if (!Model) {
            return res.status(400).json({ error: `Invalid category: ${category}` });
        }

        const content = await Model.findById(contentId);

        if (!content) {
            return res.status(404).json({ error: 'Content not found' });
        }

        // Delete background image file
        if (content.bgImage) {
            const bgImagePath = path.join(__dirname, '..', '..', 'public', 'uploads', content.bgImage);
            try {
                await fs.unlink(bgImagePath);
                console.log(`Deleted background image: ${bgImagePath}`);
            } catch (err) {
                console.warn(`Failed to delete background image: ${bgImagePath}`, err);
            }
        }

        // Delete other image/video files
        if (Array.isArray(content.imgAndVids)) {
            for (const file of content.imgAndVids) {
                const filePath = path.join(__dirname, '..', '..', 'public', 'uploads', file);
                try {
                await fs.unlink(filePath);
                console.log(`Deleted file: ${filePath}`);
                } catch (err) {
                console.warn(`Failed to delete file: ${filePath}`, err);
                }
            }
        }

        await Model.findByIdAndDelete(contentId);

        res.status(200).json({ message: 'Content and associated files deleted successfully' });
    } catch (error) {
        console.error('Error deleting content:', error);
        res.status(500).json({ error: 'Failed to delete content' });
    }
};