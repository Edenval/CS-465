const mongoose = require('mongoose');

// Define the trip schema
const tripSchema = new mongoose.Schema({
  code: { type: String, required: true, index: true, uppercase: true, trim: true },
  name: { type: String, required: true, index: true },
  length: { type: String, required: true },
  start: { type: Date, required: true },
  resort: { type: String, required: true },
  perPerson: { type: String, required: true },
  image: { type: String, required: true },
  description: { type: String, required: true },
  // Keep the second paragraph already used by the Module Three Travel page.
  description2: { type: String, required: true }
}, { collection: 'trips', bufferCommands: false });

module.exports = mongoose.model('Trip', tripSchema);
