import { PrismaClient, User } from '@prisma/client';
import { generateOTP, getOTPExpiry, isOTPExpired } from '../utils/otp';
import { generateToken, generateRefreshToken } from '../utils/jwt';
import { EmailService } from './email.service';
import { isValidEmail, isValidPhone } from '../utils/validators';
import { logger } from '../utils/logger';

const prisma = new PrismaClient();

export class AuthService {
  static async sendOTP(identifier: string, type: 'email' | 'phone'): Promise<{ success: boolean; message: string }> {
    try {
      if (type === 'email' && !isValidEmail(identifier)) {
        throw new Error('Invalid email format');
      }
      if (type === 'phone' && !isValidPhone(identifier)) {
        throw new Error('Invalid phone number format');
      }

      const otp = generateOTP();
      const expiresAt = getOTPExpiry();

      // Invalidate old OTPs
      await prisma.oTP.deleteMany({
        where: { identifier }
      });

      // Store new secure OTP
      await prisma.oTP.create({
        data: {
          identifier,
          code: otp,
          expiresAt,
          verified: false
        }
      });

      if (type === 'email') {
        await EmailService.sendOTP(identifier, otp);
      } else {
        // SMS Integration placeholder - For Hackathon Demo, we log to console prominently
        console.log('\n━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
        console.log(`📱 MOCK SMS TO: ${identifier}`);
        console.log(`🔐 YOUR OTP IS: ${otp}`);
        console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━\n');
      }

      return {
        success: true,
        message: `Secure OTP sent to ${type === 'email' ? 'your email' : 'your phone'}`
      };
    } catch (error: any) {
      logger.error(`Error in sendOTP: ${error.message}`);
      throw new Error(error.message || 'Failed to send OTP');
    }
  }

  static async verifyOTP(identifier: string, code: string, name?: string): Promise<{
    user: User;
    token: string;
    refreshToken: string;
    isNewUser: boolean;
  }> {
    try {
      // Find valid OTP record
      // If name is provided, this is the second call (new user completing signup)
      // so we also accept already-verified OTPs from the first call
      const otpRecord = await prisma.oTP.findFirst({
        where: {
          identifier,
          code,
          ...(name ? {} : { verified: false })
        },
        orderBy: { createdAt: 'desc' }
      });

      if (!otpRecord) throw new Error('Invalid OTP provided');
      
      if (isOTPExpired(otpRecord.expiresAt)) {
        throw new Error('OTP has expired. Please request a new one.');
      }

      // Mark OTP as verified (idempotent if already verified)
      if (!otpRecord.verified) {
        await prisma.oTP.update({
          where: { id: otpRecord.id },
          data: { verified: true }
        });
      }

      const isEmail = isValidEmail(identifier);
      let user = await prisma.user.findFirst({
        where: isEmail ? { email: identifier } : { phone: identifier }
      });

      let isNewUser = false;

      if (!user) {
        if (!name) {
          // If no user exists and no name provided, indicate that name is required.
          isNewUser = true;
          // We return empty user so controller can handle "ask for name" state
          return { user: {} as User, token: '', refreshToken: '', isNewUser };
        }
        
        isNewUser = true;
        user = await prisma.user.create({
          data: {
            email: isEmail ? identifier : undefined,
            phone: isEmail ? undefined : identifier,
            name: name,
            role: 'CITIZEN',
            points: 0,
            trustScore: 100.0
          }
        });

        if (isEmail) {
          // Non-blocking welcome email execution
          EmailService.sendWelcomeEmail(identifier, user.name).catch(console.error);
        }
      }

      const payload = {
        userId: user.id,
        email: user.email || undefined,
        phone: user.phone || undefined,
        role: user.role
      };

      const token = generateToken(payload);
      const refreshToken = generateRefreshToken(payload);

      logger.info(`User ${user.id} authenticated successfully. New User: ${isNewUser}`);

      return { user, token, refreshToken, isNewUser };
    } catch (error: any) {
      logger.error(`Error verifying OTP: ${error.message}`);
      throw new Error(error.message || 'OTP verification failed');
    }
  }

  static async getProfile(userId: string): Promise<User | null> {
    return await prisma.user.findUnique({
      where: { id: userId },
      include: {
        leaksReported: {
          take: 5,
          orderBy: { createdAt: 'desc' }
        }
      }
    });
  }

  static async updateProfile(userId: string, data: { name?: string }): Promise<User> {
    return await prisma.user.update({
      where: { id: userId },
      data
    });
  }
}
