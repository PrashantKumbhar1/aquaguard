import { PrismaClient, Leak, Severity, FlowRate, LeakCategory } from '@prisma/client';
import { ExifService } from './exif.service';
import { HashService } from './hash.service';
import { WaterLossCalculator } from '../utils/waterLoss.calculator';
import { ClusterService } from './cluster.service';
import { logger } from '../utils/logger';

const prisma = new PrismaClient();

export interface CreateLeakData {
  photoPath?: string;
  latitude: number;
  longitude: number;
  address: string;
  landmark?: string;
  severity: Severity;
  category: LeakCategory;
  flowRate: FlowRate;
  description?: string;
  estimatedDuration?: number;
  reporterId: string;
}

export class LeakService {
  static async createLeak(data: CreateLeakData): Promise<Leak> {
    try {
      // 1. Extract EXIF data
      let exifData: any = { validationScore: 100, warnings: [] };
      if (data.photoPath) {
        exifData = await ExifService.extractExif(data.photoPath);
        logger.info(`🔍 Extracted EXIF Data. Validation Score: ${exifData.validationScore}`);

        // 2. Validate GPS match if EXIF has GPS
        if (exifData.gps) {
          const gpsValidation = await ExifService.validateGPSMatch(
            exifData.gps,
            { latitude: data.latitude, longitude: data.longitude }
          );
          logger.info(`📍 GPS Validation Match: ${gpsValidation.isMatch} (Distance: ${gpsValidation.distance}m)`);

          if (!gpsValidation.isMatch) {
            exifData.warnings.push(`GPS mismatch: user uploaded ${gpsValidation.distance}m away`);
            exifData.validationScore -= 20;
          }
        }
      }

      // 3. Generate image hash for duplicate detection
      let imageHash: string | null = null;
      let duplicateCheck = { isDuplicate: false, similarity: 0 };
      
      if (data.photoPath) {
        imageHash = await HashService.generateImageHash(data.photoPath);
        const recentLeaks = await prisma.leak.findMany({
          where: { createdAt: { gte: new Date(Date.now() - 24 * 60 * 60 * 1000) } },
          select: { photoHash: true }
        });
        
        const validHashes = recentLeaks.map(l => l.photoHash).filter(Boolean) as string[];
        duplicateCheck = await HashService.isDuplicate(imageHash, validHashes);
        logger.info(`🔗 Duplicate Check: ${duplicateCheck.isDuplicate}`);
      }

      // 4. Calculate water loss
      const waterLoss = WaterLossCalculator.calculate(data.severity, data.flowRate, data.estimatedDuration || 24);

      // 5. Build secure path
      const safePath = data.photoPath ? data.photoPath.split(/\\|\//).pop() : undefined;

      // 6. Create robust leak record
      const leak = await prisma.leak.create({
        data: {
          photoUrl: safePath ? `/uploads/leaks/${safePath}` : null,
          photoHash: imageHash,
          exifData: exifData as any,
          latitude: data.latitude,
          longitude: data.longitude,
          address: data.address,
          landmark: data.landmark,
          severity: data.severity,
          category: data.category,
          flowRate: data.flowRate,
          description: data.description,
          estimatedDuration: data.estimatedDuration,
          waterLossRate: waterLoss.litersPerHour,
          estimatedCost: waterLoss.costPerMonth,
          status: 'REPORTED',
          isFlagged: exifData.validationScore < 40 || duplicateCheck.isDuplicate,
          flagReason: exifData.validationScore < 40 
            ? `Low validation score: ${exifData.validationScore}%` 
            : duplicateCheck.isDuplicate 
            ? `Possible duplicate (${duplicateCheck.similarity}% similar)`
            : undefined,
          reporterId: data.reporterId
        }
      });

      // 7. Update user points if not flagged
      if (!leak.isFlagged) {
        await prisma.user.update({
          where: { id: data.reporterId },
          data: { points: { increment: 10 } }
        });
      }

      // 8. Process geospatial clustering
      await ClusterService.processCluster(leak);
      
      // 9. Calculate explicit priority score
      await this.updateLeakPriority(leak.id);

      // 10. Simulate AI Image Content Analysis for accurate confidence score
      // In a real app, this would call a Vision API. For the hackathon, we simulate it based on metadata.
      const aiConfidence = Math.min(exifData.validationScore + (Math.random() * 10), 100);
      await prisma.leak.update({
        where: { id: leak.id },
        data: { 
          aiClassification: {
            confidence: aiConfidence,
            label: data.severity === 'CRITICAL' ? 'Major Infrastructure Failure' : 'Surface Water Leak',
            analysisDate: new Date().toISOString()
          }
        }
      });

      return await prisma.leak.findUnique({
        where: { id: leak.id },
        include: {
          reporter: { select: { id: true, name: true, points: true } },
          cluster: true,
          _count: { select: { upvotes: true, comments: true } }
        }
      }) as Leak;
    } catch (error: any) {
      logger.error('Failed to create leak report:', error);
      throw error;
    }
  }

  static async updateLeakPriority(leakId: string): Promise<void> {
    const leak = await prisma.leak.findUnique({
      where: { id: leakId },
      include: {
        upvotes: true,
        cluster: { include: { leaks: true } }
      }
    });

    if (!leak) return;

    let score = 0;
    
    // Base mathematical severity score mapping
    const severityScores = { MINOR: 10, MODERATE: 25, SEVERE: 50, CRITICAL: 100 };
    score += severityScores[leak.severity];
    
    // Community validation weighting
    score += leak.upvotes.length * 5;
    
    // NEW: Community Engagement weighting (Comments)
    const commentCount = await prisma.comment.count({ where: { leakId } });
    score += commentCount * 10;
    
    // Ecological impact weighting
    score += (leak.waterLossRate || 0) / 10;
    
    // Triage timeline
    const hoursOld = (Date.now() - leak.createdAt.getTime()) / (1000 * 60 * 60);
    score += hoursOld * 0.5;

    // Cluster density weighting
    if (leak.cluster) {
      score += leak.cluster.leaks.length * 5;
    }

    await prisma.leak.update({
      where: { id: leakId },
      data: { priorityScore: Math.min(Math.round(score), 1000) }
    });
  }

  static async updateLeakStatus(leakId: string, status: any, crewId?: string, notes?: string): Promise<Leak> {
    const oldLeak = await prisma.leak.findUnique({ where: { id: leakId } });
    if (!oldLeak) throw new Error('Leak not found');

    const leak = await prisma.leak.update({
      where: { id: leakId },
      data: { 
        status,
        assignedCrewId: crewId,
        resolutionNotes: notes,
        resolvedAt: status === 'RESOLVED' ? new Date() : undefined
      }
    });

    // Log to status history
    await prisma.statusHistory.create({
      data: {
        leakId,
        oldStatus: oldLeak.status,
        newStatus: status,
        notes: notes || `Status updated to ${status}`
      }
    });

    return leak;
  }

  static async addComment(leakId: string, userId: string, content: string) {
    const comment = await prisma.comment.create({
      data: {
        leakId,
        userId,
        content
      }
    });

    await this.updateLeakPriority(leakId);

    // Points for contributing to discussion
    await prisma.user.update({
      where: { id: userId },
      data: { points: { increment: 2 } }
    });

    return comment;
  }

  static async getLeaks(filters: {
    status?: string;
    severity?: Severity;
    userId?: string;
    bounds?: { north: number; south: number; east: number; west: number };
    limit?: number;
  }) {
    const where: any = {};
    
    if (filters.status) where.status = filters.status;
    if (filters.severity) where.severity = filters.severity;
    if (filters.userId) where.reporterId = filters.userId;
    if (filters.bounds) {
      where.latitude = { gte: filters.bounds.south, lte: filters.bounds.north };
      where.longitude = { gte: filters.bounds.west, lte: filters.bounds.east };
    }

    return await prisma.leak.findMany({
      where,
      include: {
        reporter: { select: { id: true, name: true, points: true } },
        cluster: true,
        _count: { select: { upvotes: true, comments: true, downvotes: true } }
      },
      orderBy: { priorityScore: 'desc' },
      take: filters.limit || 50
    });
  }

  static async downvoteLeak(leakId: string, userId: string) {
    const existing = await prisma.leakDownvote.findUnique({
      where: { leakId_userId: { leakId, userId } }
    });

    if (existing) throw new Error('Already downvoted this report');

    await prisma.leakDownvote.create({
      data: { leakId, userId }
    });

    return { success: true };
  }

  static async upvoteLeak(leakId: string, userId: string) {
    const existing = await prisma.leakUpvote.findUnique({
      where: { leakId_userId: { leakId, userId } }
    });

    if (existing) throw new Error('Already upvoted');

    await prisma.leakUpvote.create({
      data: { leakId, userId }
    });

    await this.updateLeakPriority(leakId);

    // Gamification points for community moderation
    await prisma.user.update({
      where: { id: userId },
      data: { points: { increment: 5 } }
    });

    return { success: true };
  }

  static async getLeakById(leakId: string) {
    return await prisma.leak.findUnique({
      where: { id: leakId },
      include: {
        reporter: { select: { id: true, name: true, points: true, trustScore: true } },
        cluster: { include: { leaks: true } },
        upvotes: { include: { user: { select: { id: true, name: true } } } },
        downvotes: { include: { user: { select: { id: true, name: true } } } },
        comments: { include: { user: { select: { id: true, name: true } } }, orderBy: { createdAt: 'desc' } },
        statusHistory: { orderBy: { createdAt: 'desc' } }
      }
    });
  }
}
