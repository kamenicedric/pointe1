export type AttendanceStatus = 'present' | 'late' | 'absent' | 'pending';
export type UserRole = 'employee' | 'manager' | 'admin';

export interface User {
  id: string;
  email: string;
  firstName: string;
  lastName: string;
  role: UserRole;
  siteId: string;
  biometricEnrolled: boolean;
  createdAt: Date;
}

export interface Site {
  id: string;
  name: string;
  address: string;
  latitude: number;
  longitude: number;
  radius: number; // in meters
  timezone: string;
}

export interface AttendanceRecord {
  id: string;
  userId: string;
  date: string; // YYYY-MM-DD
  checkInTime?: string; // HH:mm:ss
  checkOutTime?: string;
  status: AttendanceStatus;
  gpsVerified: boolean;
  biometricVerified: boolean;
  createdAt: Date;
  modifiedBy?: string;
  modificationReason?: string;
}

export interface GeoPosition {
  latitude: number;
  longitude: number;
  accuracy: number;
  timestamp: number;
}

export interface CheckInState {
  isInTimeWindow: boolean;
  isInGeoZone: boolean;
  isBiometricReady: boolean;
  canCheckIn: boolean;
  currentPosition?: GeoPosition;
  distanceToSite?: number;
  timeWindowStart: string;
  timeWindowEnd: string;
  lateThreshold: string;
}

export interface DashboardStats {
  totalEmployees: number;
  presentToday: number;
  lateToday: number;
  absentToday: number;
  pendingToday: number;
}
