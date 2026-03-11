const crypto = require('crypto');

class EncryptionService {
  constructor() {
    this.algorithm = 'aes-256-cbc';
    this.key = crypto.scryptSync(process.env.JWT_SECRET || 'default-secret', 'salt', 32);
  }

  // Encrypt data
  encrypt(text) {
    try {
      const iv = crypto.randomBytes(16);
      const cipher = crypto.createCipheriv(this.algorithm, this.key, iv);
      let encrypted = cipher.update(text, 'utf8', 'hex');
      encrypted += cipher.final('hex');
      return iv.toString('hex') + ':' + encrypted;
    } catch (error) {
      console.error('Encryption error:', error);
      return text;
    }
  }

  // Decrypt data
  decrypt(text) {
    try {
      const parts = text.split(':');
      const iv = Buffer.from(parts.shift(), 'hex');
      const encryptedText = parts.join(':');
      const decipher = crypto.createDecipheriv(this.algorithm, this.key, iv);
      let decrypted = decipher.update(encryptedText, 'hex', 'utf8');
      decrypted += decipher.final('utf8');
      return decrypted;
    } catch (error) {
      console.error('Decryption error:', error);
      return text;
    }
  }

  // Hash sensitive data
  hash(data) {
    return crypto.createHash('sha256').update(data).digest('hex');
  }

  // Generate secure token
  generateToken(length = 32) {
    return crypto.randomBytes(length).toString('hex');
  }

  // Verify data integrity
  verifyIntegrity(data, hash) {
    return this.hash(data) === hash;
  }
}

module.exports = new EncryptionService();
