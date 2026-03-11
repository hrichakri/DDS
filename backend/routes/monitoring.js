const express = require('express');
const authMiddleware = require('../middleware/authMiddleware');
const fraudService = require('../services/fraudService');
const sessionService = require('../services/sessionService');
const { users, sessions, fraudAlerts } = require('../data/store');

const router = express.Router();

// Real-time security stats
router.get('/security-stats', authMiddleware, async (req, res) => {
  try {
    const userId = req.user.userId;
    const userSessions = await sessionService.getUserSessions(userId);
    const userAlerts = fraudService.getUserAlerts(userId);
    const recentActivity = sessionService.getUserActivity(userId, 5);
    
    // Calculate real-time metrics
    const activeThreats = userAlerts.filter(a => !a.resolved && a.score >= 60).length;
    const suspiciousSessions = userSessions.filter(s => {
      const check = sessionService.detectSuspiciousActivity(s.sessionId);
      return check.suspicious;
    }).length;
    
    // Machine Learning Score
    const mlScore = 100 - (activeThreats * 15) - (suspiciousSessions * 10);
    
    res.json({
      success: true,
      realtime: {
        mlDetectionScore: Math.max(0, mlScore),
        activeThreats,
        suspiciousSessions,
        totalSessions: userSessions.length,
        recentActivity: recentActivity.length,
        lastUpdate: Date.now(),
        status: mlScore >= 80 ? 'SECURE' : mlScore >= 60 ? 'WARNING' : 'CRITICAL'
      }
    });
  } catch (error) {
    console.error('Security stats error:', error);
    res.status(500).json({ success: false, message: 'Failed to fetch security stats' });
  }
});

// Real-time threat feed
router.get('/threat-feed', authMiddleware, (req, res) => {
  try {
    const threats = fraudService.getRealtimeThreats();
    const userThreats = threats.filter(t => t.userId === req.user.userId);
    
    res.json({
      success: true,
      threats: userThreats.map(t => ({
        id: t.alertId,
        type: t.reasons.join(', '),
        severity: t.riskLevel,
        score: t.score,
        timestamp: t.timestamp,
        device: t.device,
        ip: t.ipAddress
      }))
    });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Failed to fetch threats' });
  }
});

// Session health check
router.get('/session-health', authMiddleware, async (req, res) => {
  try {
    const sessions = await sessionService.getUserSessions(req.user.userId);
    const healthChecks = sessions.map(s => {
      const check = sessionService.detectSuspiciousActivity(s.sessionId);
      return {
        sessionId: s.sessionId,
        device: s.device,
        healthy: !check.suspicious,
        reason: check.reason || 'Normal',
        fraudScore: s.fraudScore,
        lastActivity: s.lastActivity
      };
    });
    
    res.json({
      success: true,
      sessions: healthChecks,
      overallHealth: healthChecks.filter(s => s.healthy).length / healthChecks.length * 100
    });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Failed to check session health' });
  }
});

module.exports = router;
