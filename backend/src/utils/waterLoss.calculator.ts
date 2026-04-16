import { Severity, FlowRate } from '@prisma/client';

export interface WaterLossResult {
  litersPerHour: number;
  litersPerDay: number;
  costPerDay: number; 
  costPerMonth: number;
  treesEquivalent: number; 
}

export class WaterLossCalculator {
  // Approximate standard losses based on pipe bursting data (L/hour)
  private static readonly FLOW_RATES = {
    DRIP: { MINOR: 10, MODERATE: 25, SEVERE: 50, CRITICAL: 100 },
    STREAM: { MINOR: 100, MODERATE: 250, SEVERE: 500, CRITICAL: 1000 },
    GUSH: { MINOR: 500, MODERATE: 1000, SEVERE: 2000, CRITICAL: 3000 },
    FLOOD: { MINOR: 2000, MODERATE: 5000, SEVERE: 10000, CRITICAL: 20000 }
  };

  private static readonly WATER_COST_PER_LITER = 0.05; // ₹0.05 per liter
  private static readonly LITERS_PER_TREE_PER_DAY = 100;

  static calculate(severity: Severity, flowRate: FlowRate, durationHours: number = 24): WaterLossResult {
    const litersPerHour = this.FLOW_RATES[flowRate][severity];
    const litersPerDay = litersPerHour * 24;
    
    // Extrapolate socio-economic cost
    const costPerDay = litersPerDay * this.WATER_COST_PER_LITER;
    const costPerMonth = costPerDay * 30;
    
    // Extrapolate environmental impact
    const treesEquivalent = Math.floor(litersPerDay / this.LITERS_PER_TREE_PER_DAY);

    return {
      litersPerHour,
      litersPerDay,
      costPerDay: Math.round(costPerDay),
      costPerMonth: Math.round(costPerMonth),
      treesEquivalent
    };
  }

  static estimateTotalLoss(severity: Severity, flowRate: FlowRate, hoursActive: number): number {
    const litersPerHour = this.FLOW_RATES[flowRate][severity];
    return litersPerHour * hoursActive;
  }
}
