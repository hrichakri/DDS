const jwt = require('jsonwebtoken');
const sessionStore = require('../utils/sessionStore');

// Enhanced auth middleware with session validation
const sessionAuth = (req, res, next) => {
  try {
    const token = req.header('Authorization')?.replace('Bearer ', '');
    
    if (!token) {
      return res.status(401).json({ 
        success: false, 
        message: 'Access denied. No token provided.',
        code: 'NO_TOKEN'
      });
    }

    // Verify JWT token
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    
    // Generate session ID from token and user
    const sessionId = `${decoded.userId}_${token.slice(-10)}`;
    
    // Check if session is active
    if (!sessionStore.isSessionActive(sessionId, token)) {
      return res.status(401).json({ 
        success: false, 
        message: 'Session revoked. Please login again.',
        code: 'SESSION_REVOKED'
      });
    }

    // Attach user info and session to request
    req.user = decoded;
    req.sessionId = sessionId;
    req.token = token;
    
    next();
  } catch (error) {
    if (error.name === 'TokenExpiredError') {
      return res.status(401).json({ 
        success: false, 
        message: 'Token expired. Please login again.',
        code: 'TOKEN_EXPIRED'
      });
    }
    
    return res.status(401).json({ 
      success: false, 
      message: 'Invalid token.',
      code: 'INVALID_TOKEN'
    });
  }
};

// Session registration helper (call after successful login)
const registerSession = (userId, token) => {
  const sessionId = `${userId}_${token.slice(-10)}`;
  sessionStore.registerSession(sessionId, userId, token);
  return sessionId;
};

// Session cleanup helper (call on logout)
const cleanupSession = (sessionId) => {
  return sessionStore.revokeSession(sessionId);
};

module.exports = {
  sessionAuth,
  registerSession,
  cleanupSession,
  sessionStore
};