import { Bin, Report, EmptyLog, PredictiveBreakdown, BinStatus } from '../types';

/**
 * AI Predictive Routing Engine
 * Simulates Time-Series Forecasting for Bin Fill Rates
 * Cross-references real-time active reports, historical emptying rhythms, and contextual zone variables.
 */

// Zone fill cycle baselines in hours
const ZONE_CYCLE_HOURS: Record<string, number> = {
  'Canteen': 3.5,
  'Student Union': 5.0,
  'Library North': 8.0,
  'Science Block': 7.0,
  'Sports Complex': 6.0,
  'Auditorium': 9.0,
};

/**
 * Checks contextual time-of-day campus peak hours multiplier
 */
function getZoneTimeFactor(locationZone: string, date: Date = new Date()): number {
  const hour = date.getHours();
  
  if (locationZone.includes('Canteen')) {
    // Lunch peak (11:00 - 14:00) & Dinner peak (17:00 - 19:30)
    if ((hour >= 11 && hour <= 14) || (hour >= 17 && hour <= 19)) {
      return 28; // Heavy activity
    } else if (hour >= 8 && hour < 11) {
      return 15; // Breakfast
    }
  } else if (locationZone.includes('Student Union')) {
    // Afternoon & Evening social activity (12:00 - 21:00)
    if (hour >= 12 && hour <= 21) {
      return 25;
    }
  } else if (locationZone.includes('Library')) {
    // Midday & Study grind hours (13:00 - 22:00)
    if (hour >= 13 && hour <= 22) {
      return 22;
    }
  } else if (locationZone.includes('Science')) {
    // Standard lab/class hours (09:00 - 17:00)
    if (hour >= 9 && hour <= 17) {
      return 20;
    }
  } else if (locationZone.includes('Sports')) {
    // Evening workout hours (16:00 - 21:00)
    if (hour >= 16 && hour <= 21) {
      return 26;
    }
  }

  return 8; // Baseline quiet hours
}

export function calculateBinRiskBreakdown(
  bin: Bin,
  reports: Report[],
  emptyLogs: EmptyLog[],
  now: Date = new Date()
): PredictiveBreakdown {
  const activeBinReports = reports.filter(r => r.binId === bin.id && r.status === 'ACTIVE');

  // 1. Report Velocity Score (0 to 40)
  let reportScore = 0;
  activeBinReports.forEach(r => {
    const reportTime = new Date(r.timestamp).getTime();
    const ageMinutes = (now.getTime() - reportTime) / (1000 * 60);

    let weight = 10;
    if (r.fillLevel === 'OVERFLOWING') weight = 20;
    else if (r.fillLevel === 'DAMAGED') weight = 15;

    // Recency multiplier
    if (ageMinutes <= 15) {
      reportScore += weight * 1.5;
    } else if (ageMinutes <= 60) {
      reportScore += weight * 1.0;
    } else if (ageMinutes <= 180) {
      reportScore += weight * 0.6;
    } else {
      reportScore += weight * 0.3;
    }
  });
  const reportVelocityScore = Math.min(40, Math.round(reportScore));

  // 2. Historical Rhythm Score (0 to 30)
  const lastEmptiedTime = new Date(bin.lastEmptiedAt).getTime();
  const hoursSinceEmpty = Math.max(0, (now.getTime() - lastEmptiedTime) / (1000 * 3600));

  // Determine expected zone cycle
  const expectedCycle = ZONE_CYCLE_HOURS[bin.locationZone] || 6.0;
  
  // Calculate average fill rhythm from historical EmptyLogs if available
  const binEmptyLogs = emptyLogs.filter(l => l.binId === bin.id);
  let averageIntervalHours = expectedCycle;
  if (binEmptyLogs.length >= 2) {
    // Sort ascending
    const sorted = [...binEmptyLogs].sort((a, b) => new Date(a.timestamp).getTime() - new Date(b.timestamp).getTime());
    let totalDiff = 0;
    for (let i = 1; i < sorted.length; i++) {
      totalDiff += (new Date(sorted[i].timestamp).getTime() - new Date(sorted[i - 1].timestamp).getTime()) / (1000 * 3600);
    }
    averageIntervalHours = (totalDiff / (sorted.length - 1)) || expectedCycle;
  }

  const cycleRatio = hoursSinceEmpty / averageIntervalHours;
  let historicalRhythmScore = 0;
  if (cycleRatio >= 1.2) {
    historicalRhythmScore = 30; // Overdue
  } else if (cycleRatio >= 0.8) {
    historicalRhythmScore = 20 + Math.round((cycleRatio - 0.8) * 25);
  } else if (cycleRatio >= 0.5) {
    historicalRhythmScore = 10 + Math.round((cycleRatio - 0.5) * 33);
  } else {
    historicalRhythmScore = Math.round(cycleRatio * 20);
  }
  historicalRhythmScore = Math.min(30, historicalRhythmScore);

  // 3. Zone Contextual Time Factor (0 to 30)
  const zoneTimeFactorScore = Math.min(30, getZoneTimeFactor(bin.locationZone, now));

  // Sum total risk score (0 to 100)
  const totalRiskScore = Math.min(100, Math.max(0, reportVelocityScore + historicalRhythmScore + zoneTimeFactorScore));

  // Calculate estimated hours remaining until overflow
  let estimatedHoursToOverflow = 0;
  if (totalRiskScore >= 90) estimatedHoursToOverflow = 0.2;
  else if (totalRiskScore >= 75) estimatedHoursToOverflow = 0.8;
  else if (totalRiskScore >= 50) estimatedHoursToOverflow = 2.5;
  else if (totalRiskScore >= 25) estimatedHoursToOverflow = 5.0;
  else estimatedHoursToOverflow = 8.5;

  return {
    binId: bin.id,
    binLocation: bin.locationZone,
    reportVelocityScore,
    historicalRhythmScore,
    zoneTimeFactorScore,
    totalRiskScore,
    estimatedHoursToOverflow
  };
}

/**
 * Calculates risk scores for all bins and updates bin status accordingly
 */
export function processAllBinsRisk(
  bins: Bin[],
  reports: Report[],
  emptyLogs: EmptyLog[],
  now: Date = new Date()
): Bin[] {
  return bins.map(bin => {
    const breakdown = calculateBinRiskBreakdown(bin, reports, emptyLogs, now);
    const activeReports = reports.filter(r => r.binId === bin.id && r.status === 'ACTIVE');

    let status: BinStatus = 'NORMAL';
    if (breakdown.totalRiskScore >= 75 || activeReports.some(r => r.fillLevel === 'OVERFLOWING')) {
      status = 'OVERFLOWING';
    } else if (breakdown.totalRiskScore >= 50 || activeReports.length > 0) {
      status = 'NEAR_FULL';
    }

    return {
      ...bin,
      riskScore: breakdown.totalRiskScore,
      status,
      activeReportCount: activeReports.length,
      estimatedHoursToOverflow: breakdown.estimatedHoursToOverflow
    };
  });
}
