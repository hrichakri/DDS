const { users } = require('../data/store');
const UserSchema = require('../models/userSchema');
const mongoose = require('mongoose');

const freezeMiddleware = async (req, res, next) => {
  try {
    let user = null;
    
    // Try MongoDB first
    if (mongoose.connection.readyState === 1) {
      user = await UserSchema.findOne({ userId: req.user.userId });
      if (user) {
        // Sync to in-memory
        users.set(user.userId, {
          userId: user.userId,
          email: user.email,
          phone: user.phone,
          password: user.password,
          name: user.name,
          protectedApps: user.protectedApps,
          language: user.language,
          appsConfigured: user.appsConfigured,
          accountFrozen: user.accountFrozen,
          lastLogin: user.lastLogin,
          createdAt: user.createdAt
        });
      }
    }
    
    // Fallback to in-memory
    if (!user) {
      user = users.get(req.user.userId);
    }
    
    if (!user) {
      return res.status(404).json({ success: false, message: 'User not found' });
    }

    if (user.accountFrozen) {
      return res.status(403).json({ 
        success: false, 
        message: 'Account frozen due to security concerns',
        frozen: true,
        recoveryUrl: '/recovery.html'
      });
    }

    next();
  } catch (error) {
    console.error('Freeze middleware error:', error);
    return res.status(500).json({ success: false, message: 'Server error' });
  }
};

module.exports = freezeMiddleware;
