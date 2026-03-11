const jwt = require('jsonwebtoken');
const AppSession = require('../models/appSessionSchema');

// Enhanced middleware for app session validation
const appSessionMiddleware = async (req, res, next) => {
  try {
    const token = req.header('Authorization')?.replace('Bearer ', '');
    
    if (!token) {
      return res.status(401).json({ 
        success: false, 
        message: 'Access denied',
        code: 'NO_TOKEN'
      });
    }

    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    
    // Check if app session token
    if (decoded.type === 'app') {
      const session = await AppSession.findOne({ token, isActive: true });
      
      if (!session) {
        return res.status(401).json({ 
          success: false, 
          message: 'Session revoked',
          code: 'SESSION_REVOKED'
        });
      }

      // Update last access
      session.lastAccess = new Date();
      await session.save();

      req.user = decoded;
      req.appSession = session;
    } else {
      req.user = decoded;
    }
    
    next();
  } catch (error) {
    if (error.name === 'TokenExpiredError') {
      return res.status(401).json({ 
        success: false, 
        message: 'Token expired',
        code: 'TOKEN_EXPIRED'
      });
    }
    
    return res.status(401).json({ 
      success: false, 
      message: 'Invalid token',
      code: 'INVALID_TOKEN'
    });
  }
};

module.exports = appSessionMiddleware;