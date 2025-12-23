// Service Types
export enum ServiceType {
  GENERAL = "GENERAL",
  OIL_CHANGE = "OIL_CHANGE",
  REPAIR = "REPAIR",
  FULL_SERVICE = "FULL_SERVICE",
}

// Booking Status
export enum BookingStatus {
  PENDING = "PENDING",
  CONFIRMED = "CONFIRMED",
  COMPLETED = "COMPLETED",
  CANCELLED = "CANCELLED",
}

// Staff Skills
export enum StaffSkill {
  ENGINE = "ENGINE",
  ELECTRICAL = "ELECTRICAL",
  GENERAL = "GENERAL",
}

// Service Slot
export interface ServiceSlot {
  id?: number;
  date: string; // YYYY-MM-DD
  startTime: string; // HH:mm
  endTime: string; // HH:mm
  totalSpots: number;
  availableSpots: number;
  buildingId: number;
}

// Service Type Model
export interface ServiceTypeModel {
  id?: number;
  name: string;
  code: ServiceType;
  description?: string;
  basePrice: number;
  durationMinutes: number;
  requiredSkills: StaffSkill[];
  requiredInventory?: number[]; // Array of inventory item IDs
}

// Booking Model
export interface Booking {
  id?: number;
  customerId: number;
  serviceTypeId: number;
  serviceSlotId: number;
  buildingId: number;
  status: BookingStatus;
  vehicleInfo?: string;
  notes?: string;
  assignedStaffId?: number;
  createdAt?: string;
  updatedAt?: string;
  // Relations
  customer?: Customer;
  serviceType?: ServiceTypeModel;
  serviceSlot?: ServiceSlot;
  assignedStaff?: StaffMember;
}

// Customer Model
export interface Customer {
  id?: number;
  firstName: string;
  lastName: string;
  email: string;
  phone: string;
  username: string;
  password?: string;
  createdAt?: string;
}

// Staff Member (Extended from Employee)
export interface StaffMember {
  id: number;
  firstName: string;
  middleName?: string;
  lastName: string;
  email: string;
  username: string;
  skills: StaffSkill[];
  workingHours?: WorkingHours;
  buildingList: number[];
}

// Working Hours
export interface WorkingHours {
  id?: number;
  staffId: number;
  dayOfWeek: number; // 0-6 (Sunday-Saturday)
  startTime: string; // HH:mm
  endTime: string; // HH:mm
  isAvailable: boolean;
}

// Inventory Item
export interface InventoryItem {
  id?: number;
  name: string;
  description?: string;
  category?: string;
  quantity: number;
  minimumThreshold: number;
  unit: string; // e.g., "pieces", "liters", "kg"
  price?: number;
  buildingId?: number;
}

// Service Item (for pricing)
export interface ServiceItem {
  id?: number;
  name: string;
  description?: string;
  price: number;
  category?: string;
}

// Service Assignment
export interface ServiceAssignment {
  id?: number;
  bookingId: number;
  staffId: number;
  serviceSlotId: number;
  assignedAt: string;
}

// Booking Request
export interface BookingRequest {
  serviceTypeId: number;
  serviceSlotId: number;
  buildingId: number;
  vehicleInfo?: string;
  notes?: string;
}

// Reschedule Request
export interface RescheduleRequest {
  bookingId: number;
  newServiceSlotId: number;
}

// API Responses
export interface ServiceSlotResponse {
  id: number;
  date: string;
  startTime: string;
  endTime: string;
  totalSpots: number;
  availableSpots: number;
  buildingId: number;
}

export interface BookingResponse extends Booking {
  id: number;
  customerId: number;
  serviceTypeId: number;
  serviceSlotId: number;
  buildingId: number;
  status: BookingStatus;
}

