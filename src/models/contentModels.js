const mongoose = require('mongoose');

const contentSchema = new mongoose.Schema({
    title: { type: String, required: true },
    description: { type: String, required: true },
    address: { type: String, required: true },
    bgImage: { type: String },
    imgAndVids: [String],
    createdAt: { type: Date, default: Date.now }
});


const Attractions = mongoose.model('Attractions', contentSchema, 'attractions');
const Accommodations = mongoose.model('Accommodations', contentSchema, 'accommodations');
const FoodBeverages = mongoose.model('FoodBeverages', contentSchema, 'food_beverages');
const ArtsProducts = mongoose.model('ArtsProducts', contentSchema, 'arts_products');
const Festivals = mongoose.model('Festivals', contentSchema, 'festivals');
const Articles = mongoose.model('Articles', contentSchema, 'articles');
const Culture = mongoose.model('Culture', contentSchema, 'culture');


const Content = mongoose.model('Content', contentSchema);
module.exports = { 
    Attractions, Accommodations, FoodBeverages, ArtsProducts, Festivals, Articles, Culture, Content
};