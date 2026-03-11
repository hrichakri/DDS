const express = require("express");
const router = express.Router();
const User = require("../models/User");
const bcrypt = require("bcryptjs");

// REGISTER
router.post("/register", async (req, res) => {
  try {
    const { name, userId, email, phone, password } = req.body;

    const hash = await bcrypt.hash(password, 10);

    await User.create({ name, userId, email, phone, password: hash });

    res.json({ success: true, message: "Registered successfully" });
  } catch (err) {
    res.json({ success: false, message: "User already exists" });
  }
});


// REQUEST OTP
router.post("/request-otp", async (req, res) => {
  const { contact } = req.body;

  const otp = Math.floor(100000 + Math.random() * 900000).toString();

  const user = await User.findOne({
    $or: [{ email: contact }, { phone: contact }]
  });

  if (!user) return res.json({ success: false, message: "User not found" });

  user.otp = otp;
  await user.save();

  console.log("OTP:", otp); // terminal me dikhega

  res.json({ success: true, message: "OTP sent", otp });
});


// VERIFY OTP
router.post("/verify-otp", async (req, res) => {
  const { contact, otp } = req.body;

  const user = await User.findOne({
    $or: [{ email: contact }, { phone: contact }]
  });

  if (!user || user.otp !== otp)
    return res.json({ success: false, message: "Invalid OTP" });

  res.json({ success: true, otpToken: "verified" });
});


// LOGIN
router.post("/login", async (req, res) => {
  const { userId, password } = req.body;

  const user = await User.findOne({ userId });
  if (!user) return res.json({ success: false, message: "User not found" });

  const match = await bcrypt.compare(password, user.password);
  if (!match) return res.json({ success: false, message: "Wrong password" });

  res.json({ success: true, token: "loggedin", user });
});

module.exports = router;
