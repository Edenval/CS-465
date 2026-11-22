const mongoose = require('mongoose');
const host = process.env.DB_HOST || '127.0.0.1';
const dbURI = process.env.MONGODB_URI || `mongodb://${host}:27017/travlr`;

// Monitor connection events
mongoose.connection.on('connected', () => {
  console.log('Mongoose connected to travlr');
});
mongoose.connection.on('error', (err) => {
  console.error('Mongoose connection error:', err.message);
});
mongoose.connection.on('disconnected', () => {
  console.log('Mongoose disconnected');
});

// Connect once, and report failures instead of leaving them unhandled.
const connect = async () => {
  if (mongoose.connection.readyState === 1) return mongoose.connection;
  await mongoose.connect(dbURI, { serverSelectionTimeoutMS: 5000 });
  return mongoose.connection;
};

// Configure for graceful shutdown
const close = () => mongoose.disconnect();

// Import Mongoose schema
require('./travlr');
module.exports = { mongoose, connect, close };
