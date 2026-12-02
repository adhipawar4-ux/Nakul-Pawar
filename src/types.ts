export type NavSection =
  | 'overview'
  | 'inventory'
  | 'donors'
  | 'requests'
  | 'compatibility';

export type BloodGroup = 'A+' | 'A-' | 'B+' | 'B-' | 'AB+' | 'AB-' | 'O+' | 'O-';

export type BloodComponent =
  | 'Whole Blood'
  | 'Packed RBC'
  | 'Fresh Frozen Plasma'
  | 'Platelets';

export type UnitStatus = 'Available' | 'Reserved' | 'Expiring Soon';

export interface BloodUnit {
  id: string;
  bagNumber: string;
  bloodGroup: BloodGroup;
  component: BloodComponent;
  volumeMl: number;
  collectedDate: string;
  expiryDate: string;
  storageChamber: string;
  status: UnitStatus;
}

export interface DonorRecord {
  id: string;
  name: string;
  bloodGroup: BloodGroup;
  age: number;
  weightKg: number;
  hemoglobin: number;
  phone: string;
  city: string;
  lastDonationDate: string;
  totalDonations: number;
  eligible: boolean;
  deferralReason?: string;
}

export type RequestUrgency = 'Emergency' | 'Urgent' | 'Routine';
export type RequestStatus = 'Pending' | 'Issued' | 'Cancelled';

export interface BloodRequest {
  id: string;
  requestCode: string;
  patientName: string;
  hospitalName: string;
  ward: string;
  bloodGroup: BloodGroup;
  component: BloodComponent;
  unitsRequired: number;
  urgency: RequestUrgency;
  requestedAt: string;
  status: RequestStatus;
  issuedFromBags?: string[];
}

export interface DonationDrive {
  id: string;
  title: string;
  organizer: string;
  venue: string;
  date: string;
  timeWindow: string;
  targetUnits: number;
  registeredDonors: number;
}
