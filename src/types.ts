export type Role = 'STUDENT' | 'STAFF' | 'ADMIN';

export type ShiftStatus = 'ON_SHIFT' | 'OFF_SHIFT' | 'ON_BREAK';

export type BinStatus = 'NORMAL' | 'NEAR_FULL' | 'OVERFLOWING' | 'MAINTENANCE';

export interface User {
  id: string;
  name: string;
  email: string;
  role: Role;
  shiftStatus: ShiftStatus;
}

export interface Bin {
  id: string; // QR code identifier
  locationZone: string; // e.g. "Canteen", "Library North", "Student Union", "Science Block"
  capacityLiters: number;
  status: BinStatus;
  riskScore: number; // 0 to 100
  lastEmptiedAt: string; // ISO date string
  activeReportCount: number;
  latitude?: number;
  longitude?: number;
  estimatedHoursToOverflow?: number;
}

export interface Report {
  id: string;
  binId: string;
  userId?: string;
  userEmail?: string;
  ipAddress: string;
  fillLevel: 'FULL' | 'OVERFLOWING' | 'DAMAGED';
  comment?: string;
  timestamp: string;
  status: 'ACTIVE' | 'RESOLVED';
}

export interface EmptyLog {
  id: string;
  binId: string;
  binLocation?: string;
  staffId: string;
  staffName: string;
  timestamp: string;
  fillLevelBeforeEmptying: string;
  timeToEmptyMinutes: number;
}

export interface ZoneAnalytics {
  zone: string;
  totalBins: number;
  highRiskCount: number;
  activeReports: number;
  avgEmptyTimeMin: number;
}

export interface AntiSpamCheck {
  allowed: boolean;
  minutesRemaining?: number;
  message: string;
}

export interface PredictiveBreakdown {
  binId: string;
  binLocation: string;
  reportVelocityScore: number; // 0-40 based on recent reports count & recency
  historicalRhythmScore: number; // 0-30 based on elapsed time vs historical empty cadence
  zoneTimeFactorScore: number; // 0-30 based on zone peak hours (e.g. Canteen at lunch)
  totalRiskScore: number; // 0-100 sum clamped
  estimatedHoursToOverflow: number;
}
