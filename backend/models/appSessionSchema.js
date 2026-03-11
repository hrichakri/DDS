const mongoose = require('mongoose');

const appSessionSchema = new mongoose.Schema({
  userId: { type: String, required: true, index: true },
  appName: { type: String, required: true },
  device: { type: String, required: true },
  token: { type: String, required: true, unique: true },
  isActive: { type: Boolean, default: true, index: true },
  killedAt: { type: Date, default: null },
  createdAt: { type: Date, default: Date.now }
});

module.exports = mongoose.model('AppSession', appSessionSchema);