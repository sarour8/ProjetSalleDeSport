
const mongoose = require('mongoose');

const productSchema = new mongoose.Schema({
  name: String,
  description: String,
  price: { type: Number, required: true },
  stock: { type: Number, default: 0 },
  category: { type: String }
}, { timestamps: true });

const Product = mongoose.model('Product', productSchema);
module.exports = Product;