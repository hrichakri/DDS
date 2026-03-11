const express = require('express');
const jwt = require('jsonwebtoken');
const AppSession = require('../models/appSessionSchema');
const router = express.Router();

router.get('/check', async (req, res) => {
  try {
    const token = req.header('Authorization')?.replace('Bearer ', '');
    
    if (!token) {
      return res.status(401).json({ 
        success: false, 
        reason: 'NO_TOKEN'
      });
    }

    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    
    if (decoded.type === 'app') {
      const session = await AppSession.findOne({ token, isActive: true });
      
      if (!session) {
        return res.status(401).json({ 
          success: false, 
          reason: 'SESSION_REVOKED'
        });
      }

      return res.json({
        success: true,
        appName: session.appName,
        userId: session.userId
      });
    }

    res.json({
      success: true,
      userId: decoded.userId
    });

  } catch (error) {
    res.status(401).json({ 
      success: false, 
      reason: 'INVALID_TOKEN'
    });
  }
});

module.exports = router;