const users = new Map();
const sessions = new Map();
const otpStore = new Map();
const blacklistedTokens = new Set();
const activityLogs = new Map();
const fraudAlerts = new Map();

module.exports = {
  users,
  sessions,
  otpStore,
  blacklistedTokens,
  activityLogs,
  fraudAlerts
};
