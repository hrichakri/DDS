const express = require('express');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const { v4: uuidv4 } = require('uuid');
const { users } = require('../data/store');

const router = express.Router();

// Simple Register - NO OTP
router.post('/simple-register', async (req, res) => {
  try {
    const { name, email, phone, password } = req.body;
    
    if (!name || !email || !phone || !password) {
      return res.status(400).json({ success: false, message: 'All fields required' });
    }

    // Check existing
    for (let [key, user] of users) {
      if (user.email === email) {
        return res.status(409).json({ success: false, message: 'Email already exists' });
      }
    }

    const userId = 'user_' + uuidv4().substring(0, 8);
    const hashedPassword = await bcrypt.hash(password, 10);
    
    const user = {
      userId,
      name,
      email,
      phone,
      password: hashedPassword,
      protectedApps: [],
      language: 'en',
      appsConfigured: false,
      accountFrozen: false,
      createdAt: Date.now()
    };
    
    users.set(userId, user);
    
    const token = jwt.sign({ userId }, process.env.JWT_SECRET, { expiresIn: '24h' });
    
    res.json({
      success: true,
      token,
      user: {
        userId,
        name,
        email,
        phone,
        protectedApps: [],
        appsConfigured: false
      }
    });
  } catch (error) {
    console.error('Register error:', error);
    res.status(500).json({ success: false, message: 'Registration failed' });
  }
});

// Simple Login - NO OTP
router.post('/simple-login', async (req, res) => {
  try {
    const { email, password } = req.body;
    
    if (!email || !password) {
      return res.status(400).json({ success: false, message: 'Email and password required' });
    }

    let user = null;
    for (let [key, u] of users) {
      if (u.email === email) {
        user = u;
        break;
      }
    }
    
    if (!user) {
      return res.status(401).json({ success: false, message: 'Invalid credentials' });
    }
    
    const validPassword = await bcrypt.compare(password, user.password);
    if (!validPassword) {
      return res.status(401).json({ success: false, message: 'Invalid credentials' });
    }
    
    const token = jwt.sign({ userId: user.userId }, process.env.JWT_SECRET, { expiresIn: '24h' });
    
    res.json({
      success: true,
      token,
      user: {
        userId: user.userId,
        name: user.name,
        email: user.email,
        phone: user.phone,
        protectedApps: user.protectedApps,
        appsConfigured: user.appsConfigured
      }
    });
  } catch (error) {
    console.error('Login error:', error);
    res.status(500).json({ success: false, message: 'Login failed' });
  }
});

module.exports = router;
