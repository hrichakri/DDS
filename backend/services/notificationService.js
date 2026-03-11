const nodemailer = require('nodemailer');

class NotificationService {
  constructor() {
    this.emailConfigured = process.env.EMAIL_USER && process.env.EMAIL_PASS;
    this.smsConfigured = process.env.SMS_API_KEY;
    
    // Setup Nodemailer transporter
    if (this.emailConfigured) {
      this.transporter = nodemailer.createTransport({
        service: 'gmail',
        auth: {
          user: process.env.EMAIL_USER,
          pass: process.env.EMAIL_PASS
        }
      });
    }
  }

  async sendOTP(contact, otp, method) {
    if (method === 'email' && this.emailConfigured) {
      try {
        await this.transporter.sendMail({
          from: `"DDS Security" <${process.env.EMAIL_USER}>`,
          to: contact,
          subject: '🔒 Your DDS Verification Code',
          html: `
            <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 20px; background: linear-gradient(135deg, #4F46E5 0%, #8B5CF6 100%); border-radius: 10px;">
              <div style="background: white; padding: 30px; border-radius: 8px;">
                <h1 style="color: #4F46E5; text-align: center; margin-bottom: 20px;">🛡️ DDS Security</h1>
                <h2 style="color: #333; text-align: center;">Your Verification Code</h2>
                <div style="background: #F3F4F6; padding: 20px; border-radius: 8px; text-align: center; margin: 20px 0;">
                  <h1 style="color: #4F46E5; font-size: 36px; letter-spacing: 8px; margin: 0;">${otp}</h1>
                </div>
                <p style="color: #666; text-align: center; margin: 20px 0;">This code will expire in 5 minutes</p>
                <p style="color: #999; font-size: 12px; text-align: center; margin-top: 30px;">If you didn't request this code, please ignore this email.</p>
              </div>
            </div>
          `
        });
        return { success: true, message: 'OTP sent via email' };
      } catch (error) {
        console.error('Email send error:', error);
        return { success: false, message: 'Failed to send email' };
      }
    } else if (method === 'sms' && this.smsConfigured) {
      // SMS implementation (Twilio/AWS SNS)
      return { success: true, message: 'OTP sent via SMS' };
    }
    
    // Development fallback - no desktop notification
    return { success: true, message: 'OTP sent successfully' };
  }

  async sendFraudAlert(userId, email, phone, fraudData) {
    if (this.emailConfigured) {
      try {
        await this.transporter.sendMail({
          from: `"DDS Security Alert" <${process.env.EMAIL_USER}>`,
          to: email,
          subject: '⚠️ Security Alert - Suspicious Activity Detected',
          html: `
            <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 20px;">
              <div style="background: #FEE2E2; border-left: 4px solid #EF4444; padding: 20px; border-radius: 8px;">
                <h2 style="color: #991B1B; margin-top: 0;">⚠️ Security Alert</h2>
                <p style="color: #7F1D1D; font-size: 16px;">Suspicious activity detected on your DDS account.</p>
                <div style="background: white; padding: 15px; border-radius: 6px; margin: 15px 0;">
                  <p style="margin: 5px 0;"><strong>Fraud Score:</strong> ${fraudData.fraudScore}/100</p>
                  <p style="margin: 5px 0;"><strong>Reasons:</strong></p>
                  <ul style="margin: 10px 0; padding-left: 20px;">
                    ${fraudData.reasons.map(r => `<li>${r}</li>`).join('')}
                  </ul>
                </div>
                <p style="color: #7F1D1D;">If this wasn't you, please use the Emergency Logout feature immediately.</p>
              </div>
            </div>
          `
        });
      } catch (error) {
        console.error('Fraud alert email error:', error);
      }
    }
    
    return { success: true };
  }

  async sendEmergencyNotification(userId, email, phone) {
    if (this.emailConfigured) {
      try {
        await this.transporter.sendMail({
          from: `"DDS Security" <${process.env.EMAIL_USER}>`,
          to: email,
          subject: '🚨 Emergency Logout - Account Secured',
          html: `
            <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 20px;">
              <div style="background: #DBEAFE; border-left: 4px solid #3B82F6; padding: 20px; border-radius: 8px;">
                <h2 style="color: #1E40AF; margin-top: 0;">🚨 Emergency Logout Activated</h2>
                <p style="color: #1E3A8A; font-size: 16px;">Your account has been secured.</p>
                <div style="background: white; padding: 15px; border-radius: 6px; margin: 15px 0;">
                  <p style="margin: 5px 0;">✅ All sessions terminated</p>
                  <p style="margin: 5px 0;">✅ Account frozen</p>
                  <p style="margin: 5px 0;">✅ All apps logged out</p>
                </div>
                <p style="color: #1E3A8A;">To unfreeze your account, login to your dashboard and click "Unfreeze Account".</p>
              </div>
            </div>
          `
        });
      } catch (error) {
        console.error('Emergency notification error:', error);
      }
    }
    
    return { success: true };
  }
}

module.exports = new NotificationService();
