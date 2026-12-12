const mongoose = require('mongoose');

const userSchema = new mongoose.Schema({
  name: { type: String, required: true, trim: true, maxlength: 100 },
  email: { type: String, required: true, trim: true, lowercase: true, unique: true, maxlength: 254 },
  salt: { type: String, required: true, select: false },
  hash: { type: String, required: true, select: false }
}, { collection: 'users', bufferCommands: false });

module.exports = mongoose.model('User', userSchema);
