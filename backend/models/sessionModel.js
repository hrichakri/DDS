class Session {
  constructor(data) {
    this.sessionId = data.sessionId;
    this.userId = data.userId;
    this.device = data.device;
    this.ip = data.ip;
    this.browser = data.browser;
    this.location = data.location || 'Unknown';
    this.active = true;
    this.createdAt = Date.now();
    this.lastActivity = Date.now();
    this.fraudScore = 0;
    this.fraudEvents = [];
  }
}

module.exports = Session;
