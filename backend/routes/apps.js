const express = require('express');
const jwt = require('jsonwebtoken');
const AppSession = require('../models/appSessionSchema');
const authMiddleware = require('../middleware/authMiddleware');
const router = express.Router();

router.post('/open/:appName', authMiddleware, async (req, res) => {
  try {
    const { appName } = req.params;
    const { device } = req.body;
    const userId = req.user.userId;

    const appToken = jwt.sign(
      { userId, appName, device, type: 'app' },
      process.env.JWT_SECRET,
      { expiresIn: '24h' }
    );

    const appSession = new AppSession({
      userId,
      appName,
      device: device || 'unknown',
      token: appToken,
      isActive: true
    });

    await appSession.save();

    res.json({
      success: true,
      appToken,
      sessionId: appSession._id
    });

  } catch (error) {
    res.status(500).json({ success: false, message: 'Failed to create app session' });
  }
});

module.exports = router;