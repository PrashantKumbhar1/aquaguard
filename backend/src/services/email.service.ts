import nodemailer from 'nodemailer';
import { logger } from '../utils/logger';

const transporter = nodemailer.createTransport({
  host: process.env.MAIL_HOST || 'smtp.gmail.com',
  port: parseInt(process.env.MAIL_PORT || '587'),
  secure: process.env.MAIL_PORT === '465', 
  auth: {
    user: process.env.MAIL_USER,
    pass: process.env.MAIL_PASS,
  },
  tls: {
    rejectUnauthorized: false
  }
});

export class EmailService {
  static async sendOTP(email: string, otp: string): Promise<void> {
    try {
      if (!process.env.MAIL_USER || process.env.MAIL_PASS === 'xxxx-xxxx-xxxx-xxxx') {
        logger.info(`📧 [MOCK] Sending Email OTP to ${email}: ${otp}`);
        return;
      }

      await transporter.sendMail({
        from: process.env.MAIL_FROM || '"AquaGuard" <onboarding@aquaguard.com>',
        to: email,
        subject: 'Your AquaGuard Security OTP',
        html: `
        <!DOCTYPE html>
        <html>
        <head>
        <style>
          body { font-family: 'Inter', Arial, sans-serif; background-color: #f4f4f4; padding: 20px; }
          .container { background: white; padding: 30px; border-radius: 10px; max-width: 500px; margin: 0 auto; box-shadow: 0 4px 6px rgba(0,0,0,0.05); }
          .header { text-align: center; color: #0091ea; font-size: 24px; font-weight: bold; }
          .otp { font-size: 42px; font-weight: 800; color: #006db3; text-align: center; letter-spacing: 8px; margin: 30px 0; background: #e6f7ff; padding: 15px; border-radius: 8px;}
          .footer { text-align: center; color: #666; font-size: 14px; margin-top: 30px; border-top: 1px solid #eee; padding-top: 15px;}
        </style>
        </head>
        <body>
          <div class="container">
            <div class="header">🌊 AquaGuard Security</div>
            <p>Hello,</p>
            <p>Your highly secure One-Time Password (OTP) for login is:</p>
            <div class="otp">${otp}</div>
            <p>This OTP is valid for <strong>5 minutes</strong>.</p>
            <p>If you didn't request this code, please secure your account immediately or ignore this email.</p>
            <div class="footer">
              <p>Together, let's save every drop! 💧</p>
              <p style="color: #999; font-size: 12px;">AquaGuard - Smart Water Leak Management</p>
            </div>
          </div>
        </body>
        </html>
        `
      });
      logger.info(`✅ OTP successfully sent to ${email}`);
    } catch (error: any) {
      logger.error('❌ Email sending failed:', error.message);
      throw new Error(`SMTP Error: ${error.message}`);
    }
  }

  static async sendWelcomeEmail(email: string, name: string): Promise<void> {
    try {
      if (!process.env.MAIL_USER || process.env.MAIL_PASS === 'xxxx-xxxx-xxxx-xxxx') {
        logger.info(`📧 [MOCK] Sending Welcome Email to ${name} (${email})`);
        return;
      }

      await transporter.sendMail({
        from: process.env.MAIL_FROM || '"AquaGuard" <onboarding@aquaguard.com>',
        to: email,
        subject: 'Welcome to AquaGuard! 🌊',
        html: `
        <!DOCTYPE html>
        <html>
        <head>
        <style>
          body { font-family: 'Inter', Arial, sans-serif; background-color: #f4f4f4; padding: 20px; }
          .container { background: white; padding: 30px; border-radius: 10px; max-width: 500px; margin: 0 auto; box-shadow: 0 4px 6px rgba(0,0,0,0.05); }
          .header { text-align: center; color: #0091ea; }
          .button { background: #0091ea; color: white; padding: 14px 30px; text-decoration: none; border-radius: 6px; display: inline-block; margin: 20px 0; font-weight: bold; }
          .perks { background: #fdfbf7; border: 1px solid #f5e6d3; padding: 15px; border-radius: 8px; margin: 20px 0; }
        </style>
        </head>
        <body>
          <div class="container">
            <h1 class="header">🌊 Welcome to AquaGuard!</h1>
            <p>Hi ${name},</p>
            <p>Thank you for joining AquaGuard - India's first AI-powered water leak reporting platform!</p>
            <div class="perks">
              <p style="margin-top:0;"><strong>Here is what you can do:</strong></p>
              <ul style="margin-bottom:0; padding-left: 20px;">
                <li>📸 Report water leaks accurately in your area</li>
                <li>🏆 Earn points and climb the Smart Citizen leaderboard</li>
                <li>📊 Track the real-time impact of your reports</li>
                <li>🌍 Save water, save money!</li>
              </ul>
            </div>
            <div style="text-align: center;">
              <a href="${process.env.FRONTEND_URL || 'http://localhost:5173'}" class="button">Start Reporting Leaks</a>
            </div>
            <p style="text-align: center; color: #666;">Every drop counts! 💧</p>
          </div>
        </body>
        </html>
        `
      });
    } catch (error) {
      logger.error('❌ Welcome email failed:', error);
      // Non-critical
    }
  }
}
