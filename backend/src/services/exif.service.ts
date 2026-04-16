import exifr from 'exifr';
import { logger } from '../utils/logger';

export interface ExifData {
  gps?: {
    latitude: number;
    longitude: number;
    altitude?: number;
  };
  timestamp?: Date;
  camera?: {
    make?: string;
    model?: string;
  };
  software?: string;
  isValid: boolean;
  validationScore: number;
  warnings: string[];
}

export class ExifService {
  static async extractExif(filePath: string): Promise<ExifData> {
    try {
      const exif = await exifr.parse(filePath, {
        gps: true,
        pick: [
          'GPSLatitude', 'GPSLongitude', 'GPSAltitude', 
          'DateTime', 'DateTimeOriginal', 'Make', 'Model', 
          'Software', 'Orientation'
        ]
      });

      if (!exif) {
        return {
          isValid: false,
          validationScore: 0,
          warnings: ['No EXIF data found. Could be tampered or compressed by social media.']
        };
      }

      const warnings: string[] = [];
      let score = 0;

      // GPS Assessment
      let gpsData;
      if (exif.latitude && exif.longitude) {
        gpsData = {
          latitude: exif.latitude,
          longitude: exif.longitude,
          altitude: exif.GPSAltitude
        };
        score += 40;
      } else {
        warnings.push('No geographic coordinates found. High risk of fraud.');
      }

      // Timestamp Assessment
      let timestamp;
      const rawDate = exif.DateTimeOriginal || exif.DateTime;
      if (rawDate) {
        timestamp = new Date(rawDate);
        const hoursSincePhoto = (Date.now() - timestamp.getTime()) / (1000 * 60 * 60);
        
        if (hoursSincePhoto <= 24) {
          score += 20;
        } else {
          warnings.push(`Photo is older than 24 hours (${hoursSincePhoto.toFixed(1)} hours).`);
          score += 5;
        }

        if (timestamp > new Date()) {
          warnings.push('Photo timestamp is set in the future. Suspicious modification.');
          score -= 10;
        }
      } else {
        warnings.push('No original timestamp metadata found.');
      }

      // Device Assessment
      let camera;
      if (exif.Make || exif.Model) {
        camera = { make: exif.Make, model: exif.Model };
        score += 15;
      } else {
        warnings.push('No device hardware signature found.');
      }

      // Software Detection
      const software = exif.Software;
      if (software) {
        const editingSoftware = ['photoshop', 'gimp', 'paint', 'screenshot', 'snipping', 'lightroom'];
        const isEdited = editingSoftware.some(s => software.toLowerCase().includes(s));
        
        if (isEdited) {
          warnings.push(`Photo bears signatures of editing software (${software}).`);
          score -= 20;
        } else {
          score += 10;
        }
      }

      score = Math.max(0, Math.min(100, score));

      return {
        gps: gpsData,
        timestamp,
        camera,
        software,
        isValid: score >= 40, // Needs minimum score of 40% to be deemed valid
        validationScore: score,
        warnings
      };
    } catch (error: any) {
      logger.error(`EXIF parser failure: ${error.message}`);
      return {
        isValid: false,
        validationScore: 0,
        warnings: ['Internal failure during EXIF extraction or corrupted image file.']
      };
    }
  }

  // Haversine formula to validate user proximity to photo coordinates
  static calculateDistance(lat1: number, lon1: number, lat2: number, lon2: number): number {
    const R = 6371e3; // Earth radius (m)
    const p1 = (lat1 * Math.PI) / 180;
    const p2 = (lat2 * Math.PI) / 180;
    const dp = ((lat2 - lat1) * Math.PI) / 180;
    const dl = ((lon2 - lon1) * Math.PI) / 180;

    const a = Math.sin(dp/2) * Math.sin(dp/2) +
              Math.cos(p1) * Math.cos(p2) *
              Math.sin(dl/2) * Math.sin(dl/2);
    
    return R * (2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a)));
  }

  static async validateGPSMatch(
    exifGPS: { latitude: number; longitude: number },
    userGPS: { latitude: number; longitude: number },
    toleranceMeters: number = 100
  ): Promise<{ isMatch: boolean; distance: number }> {
    const distance = this.calculateDistance(
      exifGPS.latitude, exifGPS.longitude,
      userGPS.latitude, userGPS.longitude
    );
    return {
      isMatch: distance <= toleranceMeters,
      distance: Math.round(distance)
    };
  }
}
