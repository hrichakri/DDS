const express = require('express');
const mongoose = require('mongoose');
const { users } = require('../data/store');
const UserSchema = require('../models/userSchema');
const authMiddleware = require('../middleware/authMiddleware');
const freezeMiddleware = require('../middleware/freezeMiddleware');
const sessionService = require('../services/sessionService');
const fraudService = require('../services/fraudService');

const router = express.Router();

router.get('/profile', authMiddleware, freezeMiddleware, (req, res) => {
  try {
    const user = users.get(req.user.userId);
    
    res.json({
      success: true,
      user: {
        userId: user.userId,
        name: user.name,
        email: user.email,
        phone: user.phone,
        protectedApps: user.protectedApps,
        language: user.language,
        appsConfigured: user.appsConfigured,
        accountFrozen: user.accountFrozen
      }
    });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Failed to fetch profile' });
  }
});

router.post('/protected-apps', authMiddleware, freezeMiddleware, async (req, res) => {
  try {
    const { apps } = req.body;
    const user = users.get(req.user.userId);
    
    if (!apps || apps.length === 0) {
      return res.status(400).json({ success: false, message: 'Select at least one app' });
    }

    user.protectedApps = apps;
    user.appsConfigured = true;
    users.set(req.user.userId, user);
    
    // Save to MongoDB
    if (mongoose.connection.readyState === 1) {
      await UserSchema.findOneAndUpdate(
        { userId: req.user.userId },
        { protectedApps: apps, appsConfigured: true },
        { new: true }
      );
    }
    
    sessionService.logActivity(req.user.userId, 'protected_apps_updated', { apps });
    
    res.json({ success: true, message: 'Protected apps updated' });
  } catch (error) {
    console.error('Protected apps error:', error);
    res.status(500).json({ success: false, message: 'Failed to update apps' });
  }
});

router.post('/language', authMiddleware, freezeMiddleware, async (req, res) => {
  try {
    const { language } = req.body;
    const user = users.get(req.user.userId);
    
    user.language = language;
    users.set(req.user.userId, user);
    
    // Save to MongoDB
    if (mongoose.connection.readyState === 1) {
      await UserSchema.findOneAndUpdate(
        { userId: req.user.userId },
        { language },
        { new: true }
      );
    }
    
    res.json({ success: true, language });
  } catch (error) {
    console.error('Language update error:', error);
    res.status(500).json({ success: false, message: 'Failed to update language' });
  }
});

router.get('/sessions', authMiddleware, freezeMiddleware, (req, res) => {
  try {
    const sessions = sessionService.getUserSessions(req.user.userId);
    res.json({ success: true, sessions });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Failed to fetch sessions' });
  }
});

router.delete('/sessions/:sessionId', authMiddleware, freezeMiddleware, (req, res) => {
  try {
    sessionService.invalidateSession(req.params.sessionId);
    res.json({ success: true, message: 'Session terminated' });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Failed to terminate session' });
  }
});

router.get('/activity', authMiddleware, freezeMiddleware, (req, res) => {
  try {
    const limit = parseInt(req.query.limit) || 50;
    const activity = sessionService.getUserActivity(req.user.userId, limit);
    res.json({ success: true, activity });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Failed to fetch activity' });
  }
});

router.get('/fraud-alerts', authMiddleware, freezeMiddleware, (req, res) => {
  try {
    const alerts = fraudService.getUserAlerts(req.user.userId);
    res.json({ success: true, alerts });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Failed to fetch alerts' });
  }
});

router.get('/dashboard-stats', authMiddleware, freezeMiddleware, (req, res) => {
  try {
    const user = users.get(req.user.userId);
    const sessions = sessionService.getUserSessions(req.user.userId);
    const alerts = fraudService.getUserAlerts(req.user.userId);
    const recentActivity = sessionService.getUserActivity(req.user.userId, 10);
    
    const unresolvedAlerts = alerts.filter(a => !a.resolved);
    const securityScore = Math.max(0, 100 - (unresolvedAlerts.length * 15));
    
    res.json({
      success: true,
      stats: {
        securityScore,
        protectedAppsCount: user.protectedApps.length,
        activeDevices: sessions.length,
        fraudAlerts: unresolvedAlerts.length,
        accountStatus: user.accountFrozen ? 'frozen' : 'active',
        recentActivity
      }
    });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Failed to fetch stats' });
  }
});

module.exports = router;
