const jwt = require('jsonwebtoken');
const { sessions, blacklistedTokens } = require('../data/store');
const AppSession = require('../models/appSessionSchema');

const authMiddleware = async (req, res, next) => {
  try {
    const authHeader = req.headers.authorization;
    
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      return res.status(401).json({ success: false, message: 'No token provided' });
    }

    const token = authHeader.split(' ')[1];
    
    if (blacklistedTokens.has(token)) {
      return res.status(401).json({ success: false, message: 'Token invalidated' });
    }

    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    
    if (decoded.type === 'app') {
      const appSession = await AppSession.findOne({ token, isActive: true });
      if (!appSession) {
        return res.status(401).json({ success: false, message: 'Session revoked', reason: 'SESSION_REVOKED' });
      }
      req.appSession = appSession;
    }
    
    const session = sessions.get(decoded.sessionId);

    if (!session || !session.active) {
      return res.status(401).json({ success: false, message: 'Invalid session' });
    }

    session.lastActivity = Date.now();
    sessions.set(decoded.sessionId, session);

    req.user = decoded;
    req.sessionId = decoded.sessionId;
    req.token = token;
    next();
  } catch (error) {
    return res.status(401).json({ success: false, message: 'Invalid token' });
  }
};

module.exports = authMiddleware;
