const express = require('express');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const mongoose = require('mongoose');
const { users, sessions, fraudAlerts, activityLogs } = require('../data/store');
const UserSchema = require('../models/userSchema');
const SessionSchema = require('../models/sessionSchema');
const adminMiddleware = require('../middleware/adminMiddleware');

const router = express.Router();

// Admin login
router.post('/login', async (req, res) => {
  try {
    const { email, password } = req.body;
    
    if (!email || !password) {
      return res.status(400).json({ success: false, message: 'Email and password required' });
    }

    // Simple admin check - accept both emails
    const validEmails = ['admin@dds.com', 'mdaimanshafi492@gmail.com'];
    const validPasswords = ['Admin@123', 'Admin@786'];
    
    if (!validEmails.includes(email)) {
      return res.status(401).json({ success: false, message: 'Invalid admin credentials' });
    }

    if (!validPasswords.includes(password)) {
      return res.status(401).json({ success: false, message: 'Invalid admin credentials' });
    }

    const token = jwt.sign(
      { email, role: 'admin' },
      process.env.JWT_SECRET,
      { expiresIn: '24h' }
    );

    res.json({
      success: true,
      token,
      admin: { email, role: 'admin' }
    });

  } catch (error) {
    console.error('Admin login error:', error);
    res.status(500).json({ success: false, message: 'Login failed' });
  }
});

// Get dashboard stats (Protected)
router.get('/stats', adminMiddleware, async (req, res) => {
  try {
    let totalUsers = users.size;
    let totalLogins = 0;
    let activeSessions = 0;

    // Try MongoDB first
    if (mongoose.connection.readyState === 1) {
      totalUsers = await UserSchema.countDocuments();
      activeSessions = await SessionSchema.countDocuments({ active: true });
      
      const allSessions = await SessionSchema.find();
      totalLogins = allSessions.length;
    } else {
      // Fallback to in-memory
      totalLogins = sessions.size;
      activeSessions = Array.from(sessions.values()).filter(s => s.active).length;
    }

    const attackAttempts = fraudAlerts.size;

    res.json({
      success: true,
      stats: {
        totalUsers,
        totalLogins,
        attackAttempts,
        activeSessions,
        totalFeedback: 0
      }
    });
  } catch (error) {
    console.error('Stats error:', error);
    res.status(500).json({ success: false, message: 'Failed to fetch stats' });
  }
});

// Get all users (Protected)
router.get('/users', adminMiddleware, async (req, res) => {
  try {
    let usersList = [];

    // Try MongoDB first
    if (mongoose.connection.readyState === 1) {
      const dbUsers = await UserSchema.find().sort({ createdAt: -1 });
      usersList = dbUsers.map(user => ({
        userId: user.userId,
        name: user.name,
        email: user.email,
        phone: user.phone,
        createdAt: user.createdAt,
        lastLogin: user.lastLogin,
        accountFrozen: user.accountFrozen,
        protectedApps: user.protectedApps
      }));
    } else {
      // Fallback to in-memory
      usersList = Array.from(users.values()).map(user => ({
        userId: user.userId,
        name: user.name,
        email: user.email,
        phone: user.phone,
        createdAt: user.createdAt,
        lastLogin: user.lastLogin,
        accountFrozen: user.accountFrozen,
        protectedApps: user.protectedApps
      }));
    }

    res.json({
      success: true,
      users: usersList
    });
  } catch (error) {
    console.error('Users fetch error:', error);
    res.status(500).json({ success: false, message: 'Failed to fetch users' });
  }
});

// Get fraud alerts (Protected)
router.get('/alerts', adminMiddleware, (req, res) => {
  try {
    const alerts = Array.from(fraudAlerts.values()).map(alert => ({
      alertId: alert.alertId,
      userId: alert.userId,
      score: alert.score,
      reasons: alert.reasons,
      timestamp: alert.timestamp,
      resolved: alert.resolved
    }));

    res.json({
      success: true,
      alerts
    });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Failed to fetch alerts' });
  }
});

// Get activity logs (Protected)
router.get('/activity', adminMiddleware, (req, res) => {
  try {
    const logs = Array.from(activityLogs.values())
      .sort((a, b) => b.timestamp - a.timestamp)
      .slice(0, 100)
      .map(log => ({
        ...log,
        time: new Date(log.timestamp).toLocaleString(),
        user: users.get(log.userId)?.email || log.userId
      }));

    res.json({
      success: true,
      logs
    });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Failed to fetch activity' });
  }
});

// Get reports (Protected)
router.get('/reports', adminMiddleware, (req, res) => {
  res.json({
    success: true,
    reports: []
  });
});

// Get feedback (Protected)
const feedbackStore = new Map();

router.post('/feedback', async (req, res) => {
  try {
    const {name, email, subject, message, timestamp} = req.body;
    const feedbackId = 'fb_' + Date.now();
    
    const feedback = {
      feedbackId,
      name,
      email,
      subject,
      message,
      timestamp: timestamp || Date.now(),
      status: 'new'
    };
    
    feedbackStore.set(feedbackId, feedback);
    
    res.json({success: true, message: 'Feedback received'});
  } catch (error) {
    res.status(500).json({success: false, message: 'Failed to submit feedback'});
  }
});

router.get('/feedback', adminMiddleware, (req, res) => {
  try {
    const feedback = Array.from(feedbackStore.values())
      .sort((a, b) => b.timestamp - a.timestamp);
    
    res.json({success: true, feedback});
  } catch (error) {
    res.status(500).json({success: false, message: 'Failed to fetch feedback'});
  }
});

// Get attack logs (Protected)
router.get('/attacks', adminMiddleware, (req, res) => {
  try {
    const attacks = Array.from(fraudAlerts.values())
      .filter(alert => alert.score >= 60)
      .sort((a, b) => b.timestamp - a.timestamp)
      .map(alert => ({
        time: new Date(alert.timestamp).toLocaleString(),
        userId: alert.userId,
        type: alert.reasons?.join(', ') || 'Suspicious Activity',
        ipAddress: alert.ipAddress || 'Unknown',
        device: alert.device || 'Unknown',
        severity: alert.score >= 80 ? 'High' : 'Medium'
      }));

    res.json({
      success: true,
      attacks
    });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Failed to fetch attacks' });
  }
});

// Get user details (Protected)
router.get('/users/:userId', adminMiddleware, async (req, res) => {
  try {
    const { userId } = req.params;
    let user = null;

    if (mongoose.connection.readyState === 1) {
      user = await UserSchema.findOne({ userId });
    } else {
      user = users.get(userId);
    }

    if (!user) {
      return res.status(404).json({ success: false, message: 'User not found' });
    }

    res.json({
      success: true,
      user: {
        userId: user.userId,
        name: user.name,
        email: user.email,
        phone: user.phone,
        createdAt: user.createdAt,
        lastLogin: user.lastLogin,
        accountFrozen: user.accountFrozen,
        protectedApps: user.protectedApps,
        language: user.language
      }
    });
  } catch (error) {
    console.error('User details error:', error);
    res.status(500).json({ success: false, message: 'Failed to fetch user details' });
  }
});

module.exports = router;
