import { User, Bin, Report, EmptyLog } from '../types';

export const INITIAL_USERS: User[] = [
  {
    id: 'usr-admin-1',
    name: 'Dr. Sarah Lin',
    email: 'admin@campus.edu',
    role: 'ADMIN',
    shiftStatus: 'ON_SHIFT'
  },
  {
    id: 'usr-staff-1',
    name: 'Marcus Vance',
    email: 'marcus.vance@campus.edu',
    role: 'STAFF',
    shiftStatus: 'ON_SHIFT'
  },
  {
    id: 'usr-staff-2',
    name: 'Elena Rostova',
    email: 'elena.rostova@campus.edu',
    role: 'STAFF',
    shiftStatus: 'ON_SHIFT'
  },
  {
    id: 'usr-student-1',
    name: 'Alex Rivera',
    email: 'alex.rivera@student.campus.edu',
    role: 'STUDENT',
    shiftStatus: 'OFF_SHIFT'
  }
];

const now = new Date();
const hoursAgo = (h: number) => new Date(now.getTime() - h * 3600 * 1000).toISOString();

export const INITIAL_BINS: Bin[] = [
  {
    id: 'BIN-CANTEEN-01',
    locationZone: 'Canteen',
    capacityLiters: 120,
    status: 'OVERFLOWING',
    riskScore: 92,
    lastEmptiedAt: hoursAgo(5.2),
    activeReportCount: 3,
    latitude: 37.7749,
    longitude: -122.4194
  },
  {
    id: 'BIN-UNION-01',
    locationZone: 'Student Union',
    capacityLiters: 150,
    status: 'NEAR_FULL',
    riskScore: 78,
    lastEmptiedAt: hoursAgo(4.1),
    activeReportCount: 2,
    latitude: 37.7752,
    longitude: -122.4180
  },
  {
    id: 'BIN-CANTEEN-02',
    locationZone: 'Canteen',
    capacityLiters: 100,
    status: 'NEAR_FULL',
    riskScore: 68,
    lastEmptiedAt: hoursAgo(3.5),
    activeReportCount: 1,
    latitude: 37.7747,
    longitude: -122.4198
  },
  {
    id: 'BIN-LIBRARY-01',
    locationZone: 'Library North',
    capacityLiters: 90,
    status: 'NORMAL',
    riskScore: 34,
    lastEmptiedAt: hoursAgo(1.8),
    activeReportCount: 0,
    latitude: 37.7760,
    longitude: -122.4170
  },
  {
    id: 'BIN-SCIENCE-01',
    locationZone: 'Science Block',
    capacityLiters: 110,
    status: 'NORMAL',
    riskScore: 28,
    lastEmptiedAt: hoursAgo(2.1),
    activeReportCount: 0,
    latitude: 37.7735,
    longitude: -122.4210
  },
  {
    id: 'BIN-SPORTS-01',
    locationZone: 'Sports Complex',
    capacityLiters: 120,
    status: 'NORMAL',
    riskScore: 15,
    lastEmptiedAt: hoursAgo(1.0),
    activeReportCount: 0,
    latitude: 37.7720,
    longitude: -122.4230
  }
];

export const INITIAL_REPORTS: Report[] = [
  {
    id: 'rep-001',
    binId: 'BIN-CANTEEN-01',
    userId: 'usr-student-1',
    userEmail: 'alex.rivera@student.campus.edu',
    ipAddress: '192.168.1.105',
    fillLevel: 'OVERFLOWING',
    comment: 'Trash piling up on top of lid near lunch queue!',
    timestamp: hoursAgo(0.2),
    status: 'ACTIVE'
  },
  {
    id: 'rep-002',
    binId: 'BIN-CANTEEN-01',
    ipAddress: '192.168.1.112',
    fillLevel: 'FULL',
    comment: 'Plastic bottles spilling onto floor',
    timestamp: hoursAgo(0.5),
    status: 'ACTIVE'
  },
  {
    id: 'rep-003',
    binId: 'BIN-UNION-01',
    ipAddress: '192.168.1.140',
    fillLevel: 'FULL',
    comment: 'Nearly reaching top after coffee rush',
    timestamp: hoursAgo(0.8),
    status: 'ACTIVE'
  },
  {
    id: 'rep-004',
    binId: 'BIN-CANTEEN-02',
    ipAddress: '192.168.1.168',
    fillLevel: 'FULL',
    timestamp: hoursAgo(1.2),
    status: 'ACTIVE'
  }
];

export const INITIAL_EMPTY_LOGS: EmptyLog[] = [
  {
    id: 'log-101',
    binId: 'BIN-CANTEEN-01',
    binLocation: 'Canteen',
    staffId: 'usr-staff-1',
    staffName: 'Marcus Vance',
    timestamp: hoursAgo(5.2),
    fillLevelBeforeEmptying: 'OVERFLOWING',
    timeToEmptyMinutes: 14
  },
  {
    id: 'log-102',
    binId: 'BIN-LIBRARY-01',
    binLocation: 'Library North',
    staffId: 'usr-staff-2',
    staffName: 'Elena Rostova',
    timestamp: hoursAgo(1.8),
    fillLevelBeforeEmptying: 'FULL',
    timeToEmptyMinutes: 9
  },
  {
    id: 'log-103',
    binId: 'BIN-UNION-01',
    binLocation: 'Student Union',
    staffId: 'usr-staff-1',
    staffName: 'Marcus Vance',
    timestamp: hoursAgo(4.1),
    fillLevelBeforeEmptying: 'FULL',
    timeToEmptyMinutes: 18
  },
  {
    id: 'log-104',
    binId: 'BIN-SCIENCE-01',
    binLocation: 'Science Block',
    staffId: 'usr-staff-2',
    staffName: 'Elena Rostova',
    timestamp: hoursAgo(2.1),
    fillLevelBeforeEmptying: 'NORMAL',
    timeToEmptyMinutes: 11
  },
  {
    id: 'log-105',
    binId: 'BIN-SPORTS-01',
    binLocation: 'Sports Complex',
    staffId: 'usr-staff-1',
    staffName: 'Marcus Vance',
    timestamp: hoursAgo(1.0),
    fillLevelBeforeEmptying: 'NORMAL',
    timeToEmptyMinutes: 8
  },
  {
    id: 'log-106',
    binId: 'BIN-CANTEEN-02',
    binLocation: 'Canteen',
    staffId: 'usr-staff-1',
    staffName: 'Marcus Vance',
    timestamp: hoursAgo(8.5),
    fillLevelBeforeEmptying: 'OVERFLOWING',
    timeToEmptyMinutes: 22
  }
];
