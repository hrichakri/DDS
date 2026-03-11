const { v4: uuidv4 } = require('uuid');
const { sessions, activityLogs } = require('../data/store');
const Session = require('../models/sessionModel');
const SessionSchema = require('../models/sessionSchema');
const mongoose = require('mongoose');

class SessionService {
  async createSession(userId, metadata) {
    const sessionId = uuidv4();
    
    const sessionData = {
      sessionId,
      userId,
      device: metadata.device || 'Unknown',
      ip: metadata.ip || '0.0.0.0',
      browser: metadata.browser || 'Unknown',
      location: metadata.location || 'Unknown',
      createdAt: Date.now(),
      lastActivity: Date.now(),
      active: true,
      fraudScore: 0,
      fraudEvents: []
    };

    const session = new Session(sessionData);
    sessions.set(sessionId, session);
    
    // Save to MongoDB for persistence
    try {
      if (mongoose.connection.readyState === 1) {
        const dbSession = new SessionSchema(sessionData);
        await dbSession.save();
      }
    } catch (error) {
      console.error('Session save error:', error.message);
    }

    this.logActivity(userId, 'session_created', { sessionId, ...metadata });
    
    return session;
  }

  getSession(sessionId) {
    return sessions.get(sessionId);
  }

  async getUserSessions(userId) {
    let userSessions = [];
    
    // Try MongoDB first
    try {
      if (mongoose.connection.readyState === 1) {
        const dbSessions = await SessionSchema.find({ userId, active: true })
          .sort({ lastActivity: -1 });
        userSessions = dbSessions.map(s => ({
          sessionId: s.sessionId,
          userId: s.userId,
          device: s.device,
          ip: s.ip,
          browser: s.browser,
          location: s.location,
          createdAt: s.createdAt,
          lastActivity: s.lastActivity,
          active: s.active,
          fraudScore: s.fraudScore
        }));
        
        // Sync to in-memory
        userSessions.forEach(s => sessions.set(s.sessionId, s));
        return userSessions;
      }
    } catch (error) {
      console.error('Session fetch error:', error.message);
    }
    
    // Fallback to in-memory
    return Array.from(sessions.values())
      .filter(s => s.userId === userId && s.active)
      .sort((a, b) => b.lastActivity - a.lastActivity);
  }

  async invalidateSession(sessionId) {
    const session = sessions.get(sessionId);
    if (session) {
      session.active = false;
      sessions.set(sessionId, session);
      
      // Update MongoDB
      try {
        if (mongoose.connection.readyState === 1) {
          await SessionSchema.findOneAndUpdate(
            { sessionId },
            { active: false },
            { new: true }
          );
        }
      } catch (error) {
        console.error('Session invalidate error:', error.message);
      }
      
      this.logActivity(session.userId, 'session_invalidated', { sessionId });
    }
  }

  async invalidateAllUserSessions(userId) {
    console.log(`🔒 Invalidating ALL sessions for user: ${userId}`);
    
    // Get all user sessions from both memory and database
    const userSessions = await this.getUserSessions(userId);
    
    // Invalidate each session
    for (const session of userSessions) {
      await this.invalidateSession(session.sessionId);
    }
    
    // Also update all sessions in database directly
    try {
      if (mongoose.connection.readyState === 1) {
        await SessionSchema.updateMany(
          { userId, active: true },
          { active: false, invalidatedAt: Date.now() }
        );
      }
    } catch (error) {
      console.error('Bulk session invalidation error:', error.message);
    }
    
    // Clear from memory
    for (const [sessionId, session] of sessions.entries()) {
      if (session.userId === userId) {
        session.active = false;
        sessions.set(sessionId, session);
      }
    }
    
    console.log(`✅ Invalidated ${userSessions.length} sessions for user ${userId}`);
    return userSessions.length;
  }

  updateFraudScore(sessionId, score, reason) {
    const session = sessions.get(sessionId);
    if (session) {
      session.fraudScore += score;
      session.fraudEvents.push({
        reason,
        score,
        timestamp: Date.now()
      });
      sessions.set(sessionId, session);
    }
  }

  logActivity(userId, action, metadata) {
    const logId = uuidv4();
    
    // Add fraud analysis to metadata
    if (action === 'session_created' || action === 'login_attempt') {
      const analysis = this.analyzeFraudRisk(userId, metadata);
      metadata.fraudScore = analysis.score;
      metadata.riskLevel = analysis.riskLevel;
    }
    
    activityLogs.set(logId, {
      id: logId,
      userId,
      action,
      metadata,
      timestamp: Date.now()
    });
  }
  
  analyzeFraudRisk(userId, metadata) {
    const userSessions = Array.from(sessions.values()).filter(s => s.userId === userId);
    let score = 0;
    
    if (userSessions.length > 0) {
      const knownDevices = new Set(userSessions.map(s => s.device));
      if (metadata.device && !knownDevices.has(metadata.device)) {
        score += 30;
      }
      
      const knownIPs = new Set(userSessions.map(s => s.ip));
      if (metadata.ip && !knownIPs.has(metadata.ip)) {
        score += 25;
      }
    }
    
    return {
      score,
      riskLevel: score >= 60 ? 'HIGH' : score >= 30 ? 'MEDIUM' : 'LOW'
    };
  }

  getUserActivity(userId, limit = 50) {
    return Array.from(activityLogs.values())
      .filter(log => log.userId === userId)
      .sort((a, b) => b.timestamp - a.timestamp)
      .slice(0, limit);
  }
  
  // Real-time session monitoring
  getActiveSessionsCount() {
    return Array.from(sessions.values()).filter(s => s.active).length;
  }
  
  // Detect suspicious session activity
  detectSuspiciousActivity(sessionId) {
    const session = sessions.get(sessionId);
    if (!session) return false;
    
    const timeSinceCreation = Date.now() - session.createdAt;
    const timeSinceActivity = Date.now() - session.lastActivity;
    
    // Session active for too long without activity
    if (timeSinceActivity > 3600000 && session.active) {
      return { suspicious: true, reason: 'Inactive session' };
    }
    
    // High fraud score
    if (session.fraudScore > 50) {
      return { suspicious: true, reason: 'High fraud score' };
    }
    
    return { suspicious: false };
  }
}

module.exports = new SessionService();
