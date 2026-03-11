const mongoose = require('mongoose');
const UserSchema = require('../models/userSchema');
const SessionSchema = require('../models/sessionSchema');
const { users, sessions } = require('../data/store');

class DataLoader {
  async loadAllData() {
    if (mongoose.connection.readyState !== 1) {
      console.log('⚠️  MongoDB not connected, skipping data load');
      return;
    }

    try {
      console.log('🔄 Loading data from MongoDB...');
      
      // Load users
      await this.loadUsers();
      
      // Load sessions
      await this.loadSessions();
      
      console.log('✅ Data loaded successfully from MongoDB');
    } catch (error) {
      console.error('❌ Data load error:', error.message);
    }
  }

  async loadUsers() {
    try {
      const dbUsers = await UserSchema.find();
      
      dbUsers.forEach(user => {
        users.set(user.userId, {
          userId: user.userId,
          email: user.email,
          phone: user.phone,
          password: user.password,
          name: user.name,
          protectedApps: user.protectedApps || [],
          language: user.language || 'en',
          appsConfigured: user.appsConfigured || false,
          accountFrozen: user.accountFrozen || false,
          lastLogin: user.lastLogin,
          createdAt: user.createdAt
        });
      });
      
      console.log(`   📦 Loaded ${dbUsers.length} users`);
    } catch (error) {
      console.error('   ❌ User load error:', error.message);
    }
  }

  async loadSessions() {
    try {
      const dbSessions = await SessionSchema.find({ active: true });
      
      dbSessions.forEach(session => {
        sessions.set(session.sessionId, {
          sessionId: session.sessionId,
          userId: session.userId,
          device: session.device,
          ip: session.ip,
          browser: session.browser,
          location: session.location,
          createdAt: session.createdAt,
          lastActivity: session.lastActivity,
          active: session.active,
          fraudScore: session.fraudScore || 0,
          fraudEvents: session.fraudEvents || []
        });
      });
      
      console.log(`   📦 Loaded ${dbSessions.length} active sessions`);
    } catch (error) {
      console.error('   ❌ Session load error:', error.message);
    }
  }

  // Periodic sync to keep in-memory data fresh
  startPeriodicSync(intervalMinutes = 5) {
    setInterval(async () => {
      console.log('🔄 Periodic data sync...');
      await this.loadAllData();
    }, intervalMinutes * 60 * 1000);
  }
}

module.exports = new DataLoader();
