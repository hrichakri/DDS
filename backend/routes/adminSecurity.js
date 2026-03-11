const express = require('express');
const authMiddleware = require('../middleware/authMiddleware');
const router = express.Router();

// In-memory storage for security events
const securityEvents = [];

// Receive security events from dashboard
router.post('/security-event', authMiddleware, (req, res) => {
  try {
    const { eventType, data, timestamp } = req.body;
    
    const event = {
      id: Date.now(),
      eventType,
      data,
      timestamp: timestamp || new Date().toISOString(),
      userId: req.user.userId,
      processed: false
    };
    
    securityEvents.unshift(event);
    
    // Keep only last 1000 events
    if (securityEvents.length > 1000) {
      securityEvents.splice(1000);
    }
    
    console.log(`🚨 Security Event: ${eventType} from user ${req.user.userId}`);
    
    res.json({
      success: true,
      message: 'Security event logged',
      eventId: event.id
    });
    
  } catch (error) {
    console.error('Security event error:', error);
    res.status(500).json({ success: false, message: 'Failed to log event' });
  }
});

// Get security events for admin panel
router.get('/security-events', authMiddleware, (req, res) => {
  try {
    const { limit = 50, eventType } = req.query;
    
    let events = securityEvents;
    
    if (eventType) {
      events = events.filter(event => event.eventType === eventType);
    }
    
    const limitedEvents = events.slice(0, parseInt(limit));
    
    res.json({
      success: true,
      events: limitedEvents,
      total: events.length
    });
    
  } catch (error) {
    console.error('Get events error:', error);
    res.status(500).json({ success: false, message: 'Failed to get events' });
  }
});

// Get security statistics
router.get('/security-stats', authMiddleware, (req, res) => {
  try {
    const now = Date.now();
    const oneHour = 60 * 60 * 1000;
    const oneDay = 24 * 60 * 60 * 1000;
    
    const recentEvents = securityEvents.filter(event => 
      now - new Date(event.timestamp).getTime() < oneDay
    );
    
    const stats = {
      totalEvents: securityEvents.length,
      todayEvents: recentEvents.length,
      emergencyLocks: securityEvents.filter(e => e.eventType === 'EMERGENCY_LOCK').length,
      threatsDetected: securityEvents.filter(e => e.eventType === 'THREAT_DETECTED').length,
      simulatedAttacks: securityEvents.filter(e => e.eventType === 'SIMULATED_ATTACK').length,
      lastEvent: securityEvents[0] || null
    };
    
    res.json({
      success: true,
      stats
    });
    
  } catch (error) {
    console.error('Stats error:', error);
    res.status(500).json({ success: false, message: 'Failed to get stats' });
  }
});

module.exports = router;