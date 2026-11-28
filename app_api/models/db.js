const mongoose = require('mongoose');

const dbURI = process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/travlr';

const connect = () => mongoose.connect(dbURI, { serverSelectionTimeoutMS: 5000 });
const disconnect = () => mongoose.disconnect();

module.exports = { connect, disconnect };
