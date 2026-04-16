import { PrismaClient, Leak, Cluster } from '@prisma/client';
import { ExifService } from './exif.service';
import { logger } from '../utils/logger';

const prisma = new PrismaClient();

export class ClusterService {
  private static readonly CLUSTER_RADIUS = 100; // clusters elements within 100m
  private static readonly CLUSTER_TIME_WINDOW = 48; // clusters elements within 48 hours

  static async findNearbyLeaks(latitude: number, longitude: number, radiusMeters: number = this.CLUSTER_RADIUS): Promise<Leak[]> {
    // Spatial fetch simulated via PostGIS equivalent fetch pattern
    const recentLeaks = await prisma.leak.findMany({
      where: {
        status: { in: ['REPORTED', 'VERIFIED'] },
        createdAt: {
          gte: new Date(Date.now() - this.CLUSTER_TIME_WINDOW * 60 * 60 * 1000)
        }
      }
    });

    return recentLeaks.filter(leak => {
      const distance = ExifService.calculateDistance(latitude, longitude, leak.latitude, leak.longitude);
      return distance <= radiusMeters;
    });
  }

  static async processCluster(leak: Leak): Promise<Cluster | null> {
    try {
      const nearbyLeaks = await this.findNearbyLeaks(leak.latitude, leak.longitude);
      
      if (nearbyLeaks.length === 0) {
        // Standalone leak
        return null;
      }

      // Identify if there is an existing cluster ID assigned to these leaks
      const existingClusterId = nearbyLeaks.find(l => l.clusterId)?.clusterId;

      if (existingClusterId) {
        // Upgrade existing cluster
        const existingCluster = await prisma.cluster.findUnique({
          where: { id: existingClusterId },
          include: { leaks: true }
        });

        if (existingCluster) {
          const updatedCluster = await prisma.cluster.update({
            where: { id: existingCluster.id },
            data: {
              leaks: { connect: { id: leak.id } },
              totalReports: existingCluster.totalReports + 1,
              centerLatitude: this.calculateCentroidLat([...existingCluster.leaks, leak]),
              centerLongitude: this.calculateCentroidLng([...existingCluster.leaks, leak])
            }
          });
          await this.updateClusterPriority(updatedCluster.id);
          logger.info(`🔗 Leak ${leak.id} appended to existing cluster ${updatedCluster.id}`);
          return updatedCluster;
        }
      }

      // No existing cluster, mathematically form a new cluster
      const allLeaksInCluster = [...nearbyLeaks, leak];
      const cluster = await prisma.cluster.create({
        data: {
          centerLatitude: this.calculateCentroidLat(allLeaksInCluster),
          centerLongitude: this.calculateCentroidLng(allLeaksInCluster),
          radius: this.CLUSTER_RADIUS,
          totalReports: allLeaksInCluster.length,
          status: 'REPORTED'
        }
      });

      await prisma.leak.updateMany({
        where: { id: { in: allLeaksInCluster.map(l => l.id) } },
        data: { clusterId: cluster.id }
      });

      await this.updateClusterPriority(cluster.id);
      logger.info(`✨ Formed new cluster ${cluster.id} containing ${allLeaksInCluster.length} leaks`);
      return cluster;

    } catch (error) {
      logger.error('Cluster processing failed:', error);
      return null;
    }
  }

  private static calculateCentroidLat(leaks: Leak[]): number {
    return leaks.reduce((acc, leak) => acc + leak.latitude, 0) / leaks.length;
  }

  private static calculateCentroidLng(leaks: Leak[]): number {
    return leaks.reduce((acc, leak) => acc + leak.longitude, 0) / leaks.length;
  }

  static async updateClusterPriority(clusterId: string): Promise<void> {
    const cluster = await prisma.cluster.findUnique({
      where: { id: clusterId },
      include: { leaks: true }
    });
    if (!cluster) return;

    let priorityScore = 0;
    cluster.leaks.forEach(leak => priorityScore += leak.priorityScore);
    priorityScore = Math.min(Math.round(priorityScore * 1.2), 1000); // 20% bump for clustered volume

    await prisma.cluster.update({
      where: { id: clusterId },
      data: { priorityScore }
    });
  }
}
