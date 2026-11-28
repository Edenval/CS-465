const mongoose = require('mongoose');

const tripSchema = new mongoose.Schema({
  code: { type: String, required: true, index: true, uppercase: true, trim: true },
  name: { type: String, required: true },
  image: { type: String, required: true },
  description: { type: String, required: true },
  description2: { type: String, required: true }
}, { collection: 'trips', bufferCommands: false });

module.exports = mongoose.model('Trip', tripSchema);
