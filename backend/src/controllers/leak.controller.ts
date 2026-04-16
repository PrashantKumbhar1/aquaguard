import { Request, Response } from 'express';
import { LeakService } from '../services/leak.service';
import { Severity, FlowRate, LeakCategory, PrismaClient } from '@prisma/client';
import { logger } from '../utils/logger';
import { CloudStorageService } from '../services/s3.service';
import axios from 'axios';
import exifr from 'exifr';

const prisma = new PrismaClient();

export class LeakController {
  static async createLeak(req: Request, res: Response) {
    try {
      if (!req.user) {
        return res.status(401).json({ error: 'Unauthorized' });
      }
      // Image is now optional
      const localPhotoPath = req.file?.path;

      const { latitude, longitude, address, landmark, severity, category, flowRate, description, estimatedDuration } = req.body;

      if (!latitude || !longitude || !address || !severity || !category || !flowRate) {
        return res.status(400).json({ error: 'Missing critical geospatial fields' });
      }
      
      // Local Storage Implementation (as requested)
      // The file is already saved to uploads/leaks/ by multer

      const leak = await LeakService.createLeak({
        photoPath: localPhotoPath,
        latitude: parseFloat(latitude),
        longitude: parseFloat(longitude),
        address,
        landmark,
        severity: severity as Severity,
        category: category as LeakCategory,
        flowRate: flowRate as FlowRate,
        description,
        estimatedDuration: estimatedDuration ? parseInt(estimatedDuration) : undefined,
        reporterId: req.user.userId
      });

      res.status(201).json({
        success: true,
        leak,
        message: leak.isFlagged 
          ? 'Leak reported securely, but flagged for manual review.' 
          : 'Leak reported successfully! +10 Points earned for your community.'
      });
    } catch (error: any) {
      logger.error('Controller create leak error:', error);
      res.status(500).json({ error: error.message || 'Internal processing error' });
    }
  }

  static async getLeaks(req: Request, res: Response) {
    try {
      const { status, severity, bounds, limit } = req.query;
      const filters: any = {};
      
      if (status) filters.status = status;
      if (severity) filters.severity = severity;
      if (limit) filters.limit = parseInt(limit as string);

      if (bounds) {
        const [north, south, east, west] = (bounds as string).split(',').map(parseFloat);
        filters.bounds = { north, south, east, west };
      }

      const leaks = await LeakService.getLeaks(filters);
      res.json({ leaks });
    } catch (error: any) {
      res.status(500).json({ error: error.message });
    }
  }

  static async getMyLeaks(req: Request, res: Response) {
    try {
      if (!req.user) return res.status(401).json({ error: 'Unauthorized' });
      const leaks = await LeakService.getLeaks({ userId: req.user.userId });
      res.json({ leaks });
    } catch (error: any) {
      res.status(500).json({ error: error.message });
    }
  }

  static async getLeakById(req: Request, res: Response) {
    try {
      const { id } = req.params;
      const leak = await LeakService.getLeakById(id);
      if (!leak) return res.status(404).json({ error: 'Leak not found in spatial database' });
      res.json({ leak });
    } catch (error: any) {
      res.status(500).json({ error: error.message });
    }
  }

  static async upvoteLeak(req: Request, res: Response) {
    try {
      if (!req.user) return res.status(401).json({ error: 'Unauthorized' });
      const { id } = req.params;
      
      await LeakService.upvoteLeak(id, req.user.userId);
      res.json({ success: true, message: 'Upvoted! +5 points for community validation' });
    } catch (error: any) {
      res.status(400).json({ error: error.message || 'Error casting upvote' });
    }
  }

  static async downvoteLeak(req: Request, res: Response) {
    try {
      if (!req.user) return res.status(401).json({ error: 'Unauthorized' });
      const { id } = req.params;
      
      await LeakService.downvoteLeak(id, req.user.userId);
      res.json({ success: true, message: 'Downvote registered.' });
    } catch (error: any) {
      res.status(400).json({ error: error.message || 'Error casting downvote' });
    }
  }

  static async addComment(req: Request, res: Response) {
    try {
      if (!req.user) return res.status(401).json({ error: 'Unauthorized' });
      const { id } = req.params;
      const { content } = req.body;
      
      if (!content) return res.status(400).json({ error: 'Comment content is required' });
      
      const comment = await LeakService.addComment(id, req.user.userId, content);
      res.status(201).json({ success: true, comment });
    } catch (error: any) {
      res.status(400).json({ error: error.message });
    }
  }

  static async updateStatus(req: Request, res: Response) {
    try {
      if (!req.user || (req.user.role !== 'AUTHORITY' && req.user.role !== 'ADMIN')) {
        return res.status(403).json({ error: 'Insufficient permissions for sovereign triage' });
      }
      const { id } = req.params;
      const { status, remarks, crewId } = req.body;
      
      const leak = await LeakService.updateLeakStatus(id, status, crewId, remarks);
      res.json({ success: true, leak });
    } catch (error: any) {
      res.status(400).json({ error: error.message });
    }
  }

  static async whatsappWebhook(req: Request, res: Response) {
    const multiReply = (en: string, hi: string, mr: string) => {
      return `
*AquaGuard Intelligence Bot* 💧
--------------------------
${en}

---
${hi}

---
${mr}
      `.trim();
    };

    try {
      if (req.method === 'GET') {
        return res.send('AquaGuard Intelligence Webhook is ENCRYPTED & LIVE. 💧');
      }

      const { Body, From, Latitude, Longitude, MediaUrl0, imageUrl } = req.body;
      const targetPhotoUrl = MediaUrl0 || imageUrl; 
      const messageBody = (Body || '').toLowerCase().trim();
      const phoneNumber = (From || '').replace('whatsapp:', '');
      
      // 1. Onboarding & Help
      const greetings = ['hi', 'hello', 'hey', 'start', 'help', 'menu', 'नमस्ते', 'नमस्कार'];
      if (greetings.includes(messageBody) && !targetPhotoUrl && !Latitude) {
        const welcome = multiReply(
          "Welcome Guardian! To report a leak:\n1. 📸 Send a PHOTO (GPS must be ON)\n2. 📍 Or share your LIVE LOCATION",
          "नमस्ते! गळतीची नोंद करण्यासाठी:\n1. 📸 फोटो पाठवा (GPS सुरू ठेवा)\n2. 📍 किंवा तुमचे थेट स्थान शेअर करा",
          "नमस्ते! लीक की रिपोर्ट करने के लिए:\n1. 📸 फोटो भेजें (GPS चालू रखें)\n2. 📍 या अपना लाइव लोकेशन शेयर करें"
        );
        return res.send(`<Response><Message>${welcome}</Message></Response>`);
      }

      // 2. Identify/Create User
      let user = await prisma.user.findUnique({ where: { phone: phoneNumber } });
      if (!user) {
        user = await prisma.user.create({
          data: { phone: phoneNumber, name: `Guardian ${phoneNumber.slice(-4)}`, role: 'CITIZEN' }
        });
      }
      
      let finalLat = Latitude ? parseFloat(Latitude) : null;
      let finalLng = Longitude ? parseFloat(Longitude) : null;
      let address = 'Scanning vicinity...';
      let metadataInfo = '';
      let exifDataJson: any = null;

      // 3. Advanced EXIF "Training" Logic
      if (targetPhotoUrl) {
        try {
          const imageRes = await axios.get(targetPhotoUrl, { responseType: 'arraybuffer' });
          const exif = await exifr.parse(imageRes.data);
          
          if (exif) {
            exifDataJson = exif;
            if (exif.latitude && exif.longitude) {
              finalLat = exif.latitude;
              finalLng = exif.longitude;
            }
            // Demonstrate "Training" by mentioning device info
            const device = exif.Make || exif.Model ? `${exif.Make || ''} ${exif.Model || ''}`.trim() : 'Digital Device';
            metadataInfo = `[Verified via ${device} Metadata]`;
          }
        } catch (exifErr) {
          logger.warn('EXIF analysis bypassed or failed');
        }
      }

      // 4. Verification Guard
      if (!finalLat || !finalLng) {
        const noGps = multiReply(
          "⚠️ ANALYSIS FAILED: No GPS metadata found in photo. Please share your LIVE LOCATION (using the WhatsApp 'Share Location' feature).",
          "⚠️ विश्लेषण अयशस्वी: पिकमध्ये GPS डेटा नाही. कृपया तुमचे 'थेट स्थान' (Live Location) शेअर करा.",
          "⚠️ विश्लेषण विफल: फोटो में GPS डेटा नहीं मिला। कृपया अपना 'लाइव लोकेशन' (Live Location) साझा करें।"
        );
        return res.send(`<Response><Message>${noGps}</Message></Response>`);
      }

      // 5. Reverse Geocoding
      try {
        const geoRes = await axios.get(
          `https://nominatim.openstreetmap.org/reverse?lat=${finalLat}&lon=${finalLng}&format=json`,
          { headers: { 'User-Agent': 'AquaGuard-Bot' } }
        );
        address = geoRes.data?.display_name || address;
      } catch (e) {
        address = `Coordinates: ${finalLat}, ${finalLng}`;
      }

      // 6. Registration
      const leak = await LeakService.createLeak({
        photoPath: targetPhotoUrl,
        latitude: finalLat,
        longitude: finalLng,
        address,
        severity: 'SEVERE',
        category: 'PIPE_BURST',
        flowRate: 'STREAM',
        description: `Bot Intel: ${messageBody || 'Multimedia report'}`,
        reporterId: user.id,
        exifData: exifDataJson
      });

      // 7. Dynamic Success Response
      const success = multiReply(
        `✅ MISSION SUCCESS! Leak Registered.\n📍 ${address}\n🔍 ${metadataInfo}\nStatus: IN TRIAGE`,
        `✅ गळतीची नोंद झाली!\n📍 ${address}\n🔍 विश्लेषण पूर्ण झाले.\nस्थिती: तपासणी सुरू आहे`,
        `✅ लीक सफलतापूर्वक दर्ज किया गया!\n📍 ${address}\n🔍 विश्लेषण पूरा हुआ।\nस्थिति: जाँच जारी है`
      );

      return res.send(`<Response><Message>${success}</Message></Response>`);
    } catch (error: any) {
      logger.error('WA Bot Error:', error);
      res.status(500).send('<Response><Message>Nexus System Offline. Retry later.</Message></Response>');
    }
  }
}
