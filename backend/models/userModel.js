class User {
  constructor(data) {
    this.userId = data.userId;
    this.email = data.email;
    this.phone = data.phone;
    this.password = data.password;
    this.name = data.name;
    this.protectedApps = data.protectedApps || [];
    this.language = data.language || 'en';
    this.accountFrozen = false;
    this.appsConfigured = false;
    this.createdAt = Date.now();
    this.lastLogin = null;
  }
}

module.exports = User;
