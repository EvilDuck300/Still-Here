export interface User {
  id: string;
  name: string;
  type: 'primary' | 'caregiver';
  phone: string;
  email: string;
}

export interface EmergencyContact {
  id: string;
  name: string;
  relationship: string;
  phone: string;
  email?: string;
  priority: number;
}

export interface Event {
  id: string;
  timestamp: string;
  type: 'fall' | 'seizure' | 'inactivity' | 'bathroom_timeout';
  duration: number;
  location: string;
  status: 'detected' | 'checking_in' | 'user_ok' | 'escalated' | 'resolved';
  userResponse?: 'acknowledged' | 'no_response';
  escalatedAt?: string;
  resolvedAt?: string;
  notes?: string;
}

export interface MedicationInfo {
  currentMedications: string[];
  rescueMedications: string[];
  allergies: string[];
  medicalHistory: string[];
}

export type DeviceKind = 'camera' | 'bathroom_sensor' | 'motion_sensor' | 'other';
export type DeviceOnlineStatus = 'online' | 'offline' | 'unknown';
export type ConnectionStatus = 'online' | 'offline' | 'error';

export interface DeviceStatus {
  id: string;
  name: string;
  kind: DeviceKind;
  status: DeviceOnlineStatus;
}

export interface Settings {
  escalationTimeLimit: number;
  bathroomTimeLimit: number;
  emergencyContacts: EmergencyContact[];
  /** Prefer showing devices by name; keep id only for pairing internals */
  deviceId?: string;
  devices?: DeviceStatus[];
}

export interface CheckInStatus {
  isActive: boolean;
  eventId?: string;
  eventType?: Event['type'];
  startTime?: string;
  timeRemaining?: number;
}

export interface Alert {
  id: string;
  eventId: string;
  timestamp: string;
  severity: 'low' | 'medium' | 'high' | 'critical';
  message: string;
  read: boolean;
}
