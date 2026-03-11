const mongoose = require("mongoose");

const userSchema = new mongoose.Schema({
  name: String,
  userId: { type: String, unique: true },
  email: String,
  phone: String,
  password: String,
  otp: String
});

module.exports = mongoose.model("User", userSchema);
