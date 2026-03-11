// Session Store - In-memory session management
class SessionStore {
  constructor() {
    this.sessions = new Map(); // sessionId -> { userId, token, createdAt, lastAccess }
    this.userSessions = new Map(); // userId -> Set of sessionIds
    this.revokedTokens = new Set(); // Revoked JWT tokens
    
    // Cleanup expired sessions every 10 minutes
    setInterval(() => this.cleanup(), 10 * 60 * 1000);
  }

  // Register new session
  registerSession(sessionId, userId, token) {
    const sessionData = {
      userId,
      token,
      createdAt: Date.now(),
      lastAccess: Date.now()
    };

    this.sessions.set(sessionId, sessionData);

    // Track user sessions
    if (!this.userSessions.has(userId)) {
      this.userSessions.set(userId, new Set());
    }
    this.userSessions.get(userId).add(sessionId);

    console.log(`✅ Session registered: ${sessionId} for user: ${userId}`);
  }

  // Check if session is active
  isSessionActive(sessionId, token) {
    if (this.revokedTokens.has(token)) {
      return false;
    }

    const session = this.sessions.get(sessionId);
    if (!session || session.token !== token) {
      return false;
    }

    // Update last access
    session.lastAccess = Date.now();
    return true;
  }

  // Revoke all sessions for a user (PANIC button)
  revokeAllUserSessions(userId) {
    const userSessionIds = this.userSessions.get(userId);
    if (!userSessionIds) {
      return 0;
    }

    let revokedCount = 0;
    for (const sessionId of userSessionIds) {
      const session = this.sessions.get(sessionId);
      if (session) {
        this.revokedTokens.add(session.token);
        this.sessions.delete(sessionId);
        revokedCount++;
      }
    }

    this.userSessions.delete(userId);
    console.log(`🚨 PANIC: Revoked ${revokedCount} sessions for user: ${userId}`);
    return revokedCount;
  }

  // Revoke specific session
  revokeSession(sessionId) {
    const session = this.sessions.get(sessionId);
    if (session) {
      this.revokedTokens.add(session.token);
      this.sessions.delete(sessionId);
      
      // Remove from user sessions
      const userSessionIds = this.userSessions.get(session.userId);
      if (userSessionIds) {
        userSessionIds.delete(sessionId);
        if (userSessionIds.size === 0) {
          this.userSessions.delete(session.userId);
        }
      }
      return true;
    }
    return false;
  }

  // Get active sessions for user
  getUserSessions(userId) {
    const sessionIds = this.userSessions.get(userId);
    if (!sessionIds) return [];

    const sessions = [];
    for (const sessionId of sessionIds) {
      const session = this.sessions.get(sessionId);
      if (session) {
        sessions.push({
          sessionId,
          createdAt: session.createdAt,
          lastAccess: session.lastAccess
        });
      }
    }
    return sessions;
  }

  // Cleanup expired sessions (24 hours)
  cleanup() {
    const now = Date.now();
    const expireTime = 24 * 60 * 60 * 1000; // 24 hours
    let cleanedCount = 0;

    for (const [sessionId, session] of this.sessions.entries()) {
      if (now - session.lastAccess > expireTime) {
        this.revokeSession(sessionId);
        cleanedCount++;
      }
    }

    // Clean old revoked tokens (keep for 1 hour)
    const revokedTokensArray = Array.from(this.revokedTokens);
    if (revokedTokensArray.length > 1000) {
      this.revokedTokens.clear();
    }

    if (cleanedCount > 0) {
      console.log(`🧹 Cleaned ${cleanedCount} expired sessions`);
    }
  }

  // Get stats
  getStats() {
    return {
      activeSessions: this.sessions.size,
      activeUsers: this.userSessions.size,
      revokedTokens: this.revokedTokens.size
    };
  }
}

// Export singleton instance
module.exports = new SessionStore();