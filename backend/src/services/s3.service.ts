import { S3Client, PutObjectCommand, GetObjectCommand } from '@aws-sdk/client-s3';
import { getSignedUrl } from '@aws-sdk/s3-request-presigner';
import fs from 'fs';
import path from 'path';

// Cloudflare R2 / AWS S3 Configuration
const s3Config = {
  region: process.env.R2_REGION || 'auto',
  endpoint: `https://${process.env.R2_ACCOUNT_ID}.r2.cloudflarestorage.com`,
  credentials: {
    accessKeyId: process.env.R2_ACCESS_KEY_ID || '',
    secretAccessKey: process.env.R2_SECRET_ACCESS_KEY || '',
  },
};

// Initialize only if keys exist, avoiding crash on local dev
const s3Client = (process.env.R2_ACCOUNT_ID && process.env.R2_ACCESS_KEY_ID) 
  ? new S3Client(s3Config)
  : null;

const BUCKET_NAME = process.env.R2_BUCKET_NAME || 'aquaguard-leaks';

export class CloudStorageService {
  /**
   * Upload abstract method to handle Cloudflare R2 upload
   * Falls back to local URL if R2 is not configured
   */
  static async uploadImage(filepath: string, filename: string): Promise<string> {
    if (!s3Client) {
      console.log('⚠️ R2 not configured. Using local fallback.');
      return `/uploads/${filename}`;
    }

    try {
      const fileStream = fs.createReadStream(filepath);
      
      const uploadParams = {
        Bucket: BUCKET_NAME,
        Key: `leaks/${filename}`,
        Body: fileStream,
        ContentType: 'image/jpeg',
      };

      await s3Client.send(new PutObjectCommand(uploadParams));

      // In production, configure a Custom Domain for your R2 Bucket
      // E.g., https://cdn.aquaguard.gov.in/leaks/...
      const publicUrl = `https://${process.env.R2_PUBLIC_DOMAIN || 'pub-YOUR_CLOUDFLARE_DEV_DOMAIN.r2.dev'}/leaks/${filename}`;
      return publicUrl;
      
    } catch (error) {
      console.error('❌ Cloudflare R2 Upload Error:', error);
      throw new Error('Failed to upload image to cloud storage');
    }
  }
}
