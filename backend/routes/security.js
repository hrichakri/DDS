const express = require('express');
const { sessionAuth, sessionStore } = require('../middleware/sessionAuth');
const router = express.Router();

// PANIC BUTTON - Revoke all user sessions
router.post('/panic', sessionAuth, async (req, res) => {
  try {
    const userId = req.user.userId;
    
    // Revoke all sessions for this user
    const revokedCount = sessionStore.revokeAllUserSessions(userId);
    
    // Log security event
    console.log(`🚨 PANIC ACTIVATED by user: ${userId} - ${revokedCount} sessions revoked`);
    
    res.json({
      success: true,
      message: 'Emergency logout completed. All sessions revoked.',
      revokedSessions: revokedCount,
      timestamp: new Date().toISOString()
    });

  } catch (error) {
    console.error('Panic button error:', error);
    res.status(500).json({ 
      success: false, 
      message: 'Emergency logout failed' 
    });
  }
});

// Get active sessions
router.get('/sessions', sessionAuth, (req, res) => {
  try {
    const userId = req.user.userId;
    const sessions = sessionStore.getUserSessions(userId);
    
    res.json({
      success: true,
      sessions: sessions.map(session => ({
        sessionId: session.sessionId,
        createdAt: new Date(session.createdAt).toISOString(),
        lastAccess: new Date(session.lastAccess).toISOString(),
        isCurrent: session.sessionId === req.sessionId
      })),
      count: sessions.length
    });

  } catch (error) {
    console.error('Get sessions error:', error);
    res.status(500).json({ 
      success: false, 
      message: 'Failed to get sessions' 
    });
  }
});

// Revoke specific session
router.delete('/sessions/:sessionId', sessionAuth, (req, res) => {
  try {
    const { sessionId } = req.params;
    const userId = req.user.userId;
    
    // Verify session belongs to user
    const userSessions = sessionStore.getUserSessions(userId);
    const sessionExists = userSessions.some(s => s.sessionId === sessionId);
    
    if (!sessionExists) {
      return res.status(404).json({ 
        success: false, 
        message: 'Session not found' 
      });
    }
    
    const revoked = sessionStore.revokeSession(sessionId);
    
    res.json({
      success: true,
      message: revoked ? 'Session revoked successfully' : 'Session not found',
      sessionId
    });

  } catch (error) {
    console.error('Revoke session error:', error);
    res.status(500).json({ 
      success: false, 
      message: 'Failed to revoke session' 
    });
  }
});

// Session health check
router.get('/health', sessionAuth, (req, res) => {
  res.json({
    success: true,
    message: 'Session is active',
    userId: req.user.userId,
    sessionId: req.sessionId,
    timestamp: new Date().toISOString()
  });
});

// System stats (admin only)
router.get('/stats', sessionAuth, (req, res) => {
  try {
    const stats = sessionStore.getStats();
    
    res.json({
      success: true,
      stats: {
        ...stats,
        timestamp: new Date().toISOString()
      }
    });

  } catch (error) {
    console.error('Stats error:', error);
    res.status(500).json({ 
      success: false, 
      message: 'Failed to get stats' 
    });
  }
});

module.exports = router;