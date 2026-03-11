const express = require('express');
const mongoose = require('mongoose');
const { users, fraudAlerts } = require('../data/store');
const UserSchema = require('../models/userSchema');
const fraudService = require('../services/fraudService');
const sessionService = require('../services/sessionService');

const router = express.Router();

// Get all users for 
router.get('/users', async (req, res) => {
  try {
    let usersList = [];

    // Try MongoDB first
    if (mongoose.connection.readyState === 1) {
      const dbUsers = await UserSchema.find().select('userId name email').limit(20);
      usersList = dbUsers.map(u => ({
        userId: u.userId,
        name: u.name,
        email: u.email
      }));
    } else {
      // Fallback to in-memory
      usersList = Array.from(users.values()).map(u => ({
        userId: u.userId,
        name: u.name,
        email: u.email
      }));
    }

    res.json({
      success: true,
      users: usersList
    });
  } catch (error) {
    console.error(' users error:', error);
    res.status(500).json({ success: false, message: 'Failed to fetch users' });
  }
});

// Simulate attack
router.post('/simulate-attack', async (req, res) => {
  try {
    const { userId, attackType, attackName } = req.body;

    if (!userId || !attackType) {
      return res.status(400).json({ success: false, message: 'Missing parameters' });
    }

    // Generate attack metadata based on type
    const attackMetadata = generateAttackMetadata(attackType);
    
    // Run fraud analysis
    const fraudAnalysis = fraudService.analyzeLogin(userId, attackMetadata);
    
    // Create fraud alert
    const alert = fraudService.createAlert(
      userId,
      fraudAnalysis.fraudScore,
      [attackName, ...fraudAnalysis.reasons],
      attackMetadata
    );

    // Log activity
    sessionService.logActivity(userId, 'attack_detected', {
      attackType,
      attackName,
      fraudScore: fraudAnalysis.fraudScore,
      blocked: true,
      ...attackMetadata
    });

    res.json({
      success: true,
      fraudScore: fraudAnalysis.fraudScore,
      riskLevel: fraudAnalysis.riskLevel,
      blocked: true,
      alertId: alert.alertId,
      message: 'Attack detected and blocked'
    });

  } catch (error) {
    console.error('Attack simulation error:', error);
    res.status(500).json({ success: false, message: 'Simulation failed' });
  }
});

// Generate attack metadata
function generateAttackMetadata(attackType) {
  const baseMetadata = {
    ip: generateRandomIP(),
    location: 'Unknown Location',
    browser: 'Unknown Browser',
    timestamp: Date.now()
  };

  switch (attackType) {
    case 'brute-force':
      return {
        ...baseMetadata,
        device: 'Automated Script/Python',
        attempts: Math.floor(Math.random() * 50) + 10,
        pattern: 'Rapid login attempts'
      };

    case 'phishing':
      return {
        ...baseMetadata,
        device: 'Fake Login Page',
        source: 'Suspicious Domain',
        pattern: 'Credential harvesting'
      };

    case 'session-hijack':
      return {
        ...baseMetadata,
        device: 'Stolen Token Device',
        method: 'Token replay attack',
        pattern: 'Session token mismatch'
      };

    case 'bot-attack':
      return {
        ...baseMetadata,
        device: 'Bot/Crawler/Automated',
        userAgent: 'Mozilla/5.0 (compatible; Bot/1.0)',
        pattern: 'Non-human behavior'
      };

    default:
      return baseMetadata;
  }
}

// Generate random IP
function generateRandomIP() {
  return `${Math.floor(Math.random() * 255)}.${Math.floor(Math.random() * 255)}.${Math.floor(Math.random() * 255)}.${Math.floor(Math.random() * 255)}`;
}

// Get  stats
router.get('/stats', (req, res) => {
  try {
    const totalAlerts = fraudAlerts.size;
    const highRiskAlerts = Array.from(fraudAlerts.values()).filter(a => a.score >= 80).length;
    const blockedAttacks = Array.from(fraudAlerts.values()).filter(a => !a.resolved).length;

    res.json({
      success: true,
      stats: {
        totalAlerts,
        highRiskAlerts,
        blockedAttacks,
        successRate: totalAlerts > 0 ? ((blockedAttacks / totalAlerts) * 100).toFixed(0) : 100
      }
    });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Failed to fetch stats' });
  }
});

module.exports = router;
