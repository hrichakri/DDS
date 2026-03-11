const express = require('express');
const AppSession = require('../models/appSessionSchema');
const authMiddleware = require('../middleware/authMiddleware');
const router = express.Router();

// Emergency lock - kill all user sessions on ALL devices
router.post('/lock', authMiddleware, async (req, res) => {
  try {
    const userId = req.user.userId;

    // Kill all active sessions for this user across ALL devices
    const result = await AppSession.updateMany(
      { userId, isActive: true },
      { 
        isActive: false, 
        killedAt: new Date(),
        killReason: 'emergency_cross_device_logout'
      }
    );

    console.log(`🚨 EMERGENCY LOCK: ${result.modifiedCount} sessions killed for user ${userId} on ALL devices`);

    res.json({
      success: true,
      message: 'Emergency lock activated on ALL devices',
      killedSessions: result.modifiedCount,
      devicesAffected: 'all',
      timestamp: new Date().toISOString()
    });

  } catch (error) {
    console.error('Emergency lock error:', error);
    res.status(500).json({ success: false, message: 'Emergency lock failed' });
  }
});

module.exports = router;