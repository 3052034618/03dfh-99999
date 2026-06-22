export interface Store {
  id: string;
  name: string;
  address: string;
  manager: string;
  phone: string;
  openingDate: string;
  status: 'active' | 'inactive';
}

export interface CoreMetrics {
  storeId: string;
  storeName?: string;
  date: string;
  consultationCount: number;
  dealCount: number;
  startTreatmentCount: number;
  completeTreatmentCount: number;
  dealRate: number;
  startRate: number;
  completeRate: number;
  revenue: number;
}

export interface Package {
  id: string;
  name: string;
  type: 'single' | 'triple' | 'five' | 'combined';
  price: number;
  originalPrice: number;
  salesCount: number;
  revenue: number;
  completionRate: number;
  avgCustomerSatisfaction: number;
}

export interface AppointmentException {
  id: string;
  customerName: string;
  phone: string;
  storeId: string;
  storeName?: string;
  type: 'missed' | 'rescheduled' | 'overdue';
  appointmentDate: string;
  actualDate?: string;
  daysOverdue?: number;
  packageName: string;
  status: 'pending' | 'followed' | 'resolved';
  consultantName: string;
}

export interface Doctor {
  id: string;
  name: string;
  avatar: string;
  storeId: string;
  storeName?: string;
  title: string;
  specialty: string;
  planCount: number;
  satisfactionScore: number;
  abnormalFeedbackRate: number;
  patientCount: number;
  avgTreatmentTime: number;
  ranking: number;
}

export interface Consultant {
  id: string;
  name: string;
  storeId: string;
  storeName?: string;
  followUpCompleteRate: number;
  renewalFollowRate: number;
  totalCustomers: number;
  activeCustomers: number;
  churnReasons: ChurnReason[];
}

export interface ChurnReason {
  reason: string;
  count: number;
  percentage: number;
}

export type CustomerType = 'new' | 'old' | 'sensitive' | 'spot' | 'rejuvenation' | 'antiaging';
export type ValueLevel = 'high' | 'potential' | 'maintain' | 'churn';

export interface CustomerSegment {
  id: string;
  name: string;
  phone: string;
  storeId: string;
  storeName?: string;
  type: CustomerType;
  age: number;
  gender: 'male' | 'female';
  totalSpent: number;
  visitCount: number;
  lastVisitDate: string;
  firstVisitDate: string;
  valueLevel: ValueLevel;
  avgSpendPerVisit: number;
}

export type RiskType = 'interval' | 'complaint' | 'photo' | 'overdue' | 'abnormal';
export type RiskLevel = 'high' | 'medium' | 'low';
export type RiskStatus = 'pending' | 'handling' | 'resolved';

export interface RiskAlert {
  id: string;
  customerName: string;
  phone: string;
  storeId: string;
  storeName?: string;
  type: RiskType;
  level: RiskLevel;
  description: string;
  detectedDate: string;
  handler?: string;
  handleDate?: string;
  handleResult?: string;
  status: RiskStatus;
  doctorName?: string;
  daysSinceDetected: number;
}

export interface StaffSchedule {
  staffName: string;
  role: string;
  scheduledHours: number;
  actualHours: number;
  utilizationRate: number;
  overtimeHours: number;
}

export interface EquipmentUtilization {
  equipmentName: string;
  model: string;
  totalHours: number;
  usedHours: number;
  utilizationRate: number;
  maintenanceDate: string;
}

export interface WeeklyReport {
  id: string;
  storeId: string;
  storeName?: string;
  weekStart: string;
  weekEnd: string;
  staffSchedule: StaffSchedule[];
  equipmentUtilization: EquipmentUtilization[];
  keyMetrics: CoreMetrics;
  suggestions: string[];
  createdAt: string;
  generatedBy: string;
}

export interface TrendData {
  date: string;
  consultationCount: number;
  dealCount: number;
  startTreatmentCount: number;
  completeTreatmentCount: number;
  revenue: number;
}

export type TimeRange = 'day' | 'week' | 'month' | 'quarter' | '7d' | '30d' | '90d' | 'year';
export type UserRole = 'manager' | 'director';

export type ExportType = 'weekly' | 'comparison' | 'customer' | 'risk' | 'custom';
export type ExportStatus = 'completed' | 'pending' | 'failed';

export interface ExportHistory {
  id: string;
  name: string;
  type: ExportType;
  format: 'xlsx' | 'pdf';
  size: string;
  exportedBy: string;
  exportedAt: string;
  status: ExportStatus;
}
