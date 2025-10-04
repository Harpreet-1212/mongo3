// VS Code Project: E-commerce Catalog with Nested Documents

// Folder Structure:
// ecommerce-catalog/
// │
// ├── package.json
// ├── server.js
// ├── .env
// └── models/
// │    └── Product.js
// └── routes/
//      └── productRoutes.js

// ------------------- package.json -------------------
{
  "name": "ecommerce-catalog",
  "version": "1.0.0",
  "description": "E-commerce catalog using nested documents in MongoDB",
  "main": "server.js",
  "scripts": {
    "start": "node server.js"
  },
  "dependencies": {
    "body-parser": "^1.20.2",
    "dotenv": "^16.3.1",
    "express": "^4.18.2",
    "mongoose": "^7.5.1"
  }
}

// ------------------- .env -------------------
MONGO_URI=mongodb://127.0.0.1:27017/ecommerceDB
PORT=5000

// ------------------- models/Product.js -------------------
const mongoose = require('mongoose');

const variantSchema = new mongoose.Schema({
    color: { type: String, required: true },
    size: { type: String, required: true },
    stock: { type: Number, required: true, min: 0 }
});

const productSchema = new mongoose.Schema({
    name: { type: String, required: true },
    price: { type: Number, required: true, min: 0 },
    category: { type: String, required: true },
    variants: [variantSchema]
}, { timestamps: true });

module.exports = mongoose.model('Product', productSchema);

// ------------------- routes/productRoutes.js -------------------
const express = require('express');
const router = express.Router();
const Product = require('../models/Product');

// CREATE a new product
router.post('/products', async (req, res) => {
    try {
        const product = await Product.create(req.body);
        res.status(201).json(product);
    } catch (error) {
        res.status(400).json({ error: error.message });
    }
});

// READ all products
router.get('/products', async (req, res) => {
    try {
        const products = await Product.find();
        res.status(200).json(products);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

// READ products by category
router.get('/products/category/:category', async (req, res) => {
    try {
        const products = await Product.find({ category: req.params.category });
        res.status(200).json(products);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

// READ only variant details
router.get('/products/:id/variants', async (req, res) => {
    try {
        const product = await Product.findById(req.params.id, 'name variants');
        if (!product) return res.status(404).json({ error: 'Product not found' });
        res.status(200).json(product);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

module.exports = router;

// ------------------- server.js -------------------
const express = require('express');
const mongoose = require('mongoose');
const dotenv = require('dotenv');
const bodyParser = require('body-parser');
const productRoutes = require('./routes/productRoutes');

dotenv.config();
const app = express();
const PORT = process.env.PORT || 5000;

app.use(bodyParser.json());
app.use('/api', productRoutes);

mongoose.connect(process.env.MONGO_URI, {
    useNewUrlParser: true,
    useUnifiedTopology: true
})
.then(() => {
    console.log('MongoDB connected successfully');
    app.listen(PORT, () => console.log(`Server running on port ${PORT}`));
})
.catch((err) => console.error('MongoDB connection error:', err));

// ------------------- Sample JSON for POST /api/products -------------------
/*
{
    "name": "T-Shirt",
    "price": 299,
    "category": "Clothing",
    "variants": [
        {"color": "Red", "size": "M", "stock": 10},
        {"color": "Blue", "size": "L", "stock": 5}
    ]
}
*/