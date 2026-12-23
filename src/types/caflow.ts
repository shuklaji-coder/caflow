export type ClientType =
  | "Private Limited"
  | "LLP"
  | "Partnership"
  | "Proprietorship"
  | "Individual / HUF"
  | "Trust / NGO";

export type ServiceType =
  | "GST Filing"
  | "Income Tax"
  | "TDS Compliance"
  | "Statutory Audit"
  | "Tax Audit"
  | "ROC Filing"
  | "Accounting & Bookkeeping"
  | "Advisory";

export type ClientStatus = "Active" | "Inactive" | "Onboarding";

export interface Client {
  id: string;
  name: string;
  contactPerson: string;
  pan: string; // Fictional demo PAN e.g. DEMO01234A
  gstin?: string; // Fictional demo GSTIN
  email: string;
  phone: string;
  address: string;
  city: string;
  clientType: ClientType;
  services: ServiceType[];
  assignedStaffId: string;
  onboardingDate: string;
  status: ClientStatus;
  annualRetainer: number;
  notes?: string;
}

export type DocumentCategory =
  | "PAN Card"
  | "Aadhaar"
  | "Bank Statements"
  | "GST Returns"
  | "Income Tax Returns"
  | "Form 16"
  | "TDS Documents"
  | "Audit Documents"
  | "Financial Statements"
  | "Other Documents";

export type DocumentStatus = "Received" | "Pending" | "Verified" | "Rejected";

export interface DocumentItem {
  id: string;
  clientId: string;
  title: string;
  category: DocumentCategory;
  financialYear: string;
  period?: string;
  status: DocumentStatus;
  fileName?: string;
  fileSize?: string;
  fileType?: string;
  uploadedAt?: string;
  verifiedBy?: string;
  rejectionReason?: string;
  requestedAt?: string;
  previewSummary?: string;
}

export type ComplianceCategory =
  | "GST Returns"
  | "Income Tax Returns"
  | "TDS"
  | "Advance Tax"
  | "Tax Audit"
  | "ROC Compliance";

export type ComplianceStatus = "Upcoming" | "In Progress" | "Completed" | "Overdue";
export type PriorityLevel = "Low" | "Medium" | "High" | "Urgent";

export interface ComplianceRecord {
  id: string;
  clientId: string;
  title: string;
  category: ComplianceCategory;
  financialYear: string;
  dueDate: string; // YYYY-MM-DD (editable demo deadline)
  assignedStaffId: string;
  status: ComplianceStatus;
  priority: PriorityLevel;
  notes?: string;
}

export type StaffRole =
  | "Managing Partner"
  | "Senior Accountant"
  | "Tax Associate"
  | "Audit Executive"
  | "Junior Accountant";

export interface StaffMember {
  id: string;
  name: string;
  role: StaffRole;
  email: string;
  phone: string;
  avatarInitials: string;
  specialties: ServiceType[];
  capacityTasks: number;
  efficiencyScore: number;
}

export type TaskStatus = "To Do" | "In Progress" | "Under Review" | "Completed";

export interface TaskItem {
  id: string;
  title: string;
  description: string;
  clientId?: string;
  assignedStaffId: string;
  dueDate: string;
  priority: PriorityLevel;
  status: TaskStatus;
  category: ServiceType | "Internal";
  createdAt: string;
}

export type InvoiceStatus = "Paid" | "Unpaid" | "Overdue";

export interface InvoiceLineItem {
  description: string;
  amount: number;
}

export interface Invoice {
  id: string;
  invoiceNumber: string;
  clientId: string;
  serviceDescription: string;
  items: InvoiceLineItem[];
  amount: number;
  taxAmount: number;
  totalAmount: number;
  issueDate: string;
  dueDate: string;
  paidDate?: string;
  paymentMethod?: string;
  status: InvoiceStatus;
}

export type AppointmentType =
  | "Tax Consultation"
  | "GST Review"
  | "Audit Planning"
  | "Notice & Scrutiny"
  | "Onboarding Call"
  | "Investment Review";

export type AppointmentStatus = "Confirmed" | "Pending" | "Completed" | "Rescheduled";

export interface Appointment {
  id: string;
  clientId: string;
  type: AppointmentType;
  date: string; // YYYY-MM-DD
  time: string; // HH:MM
  durationMinutes: number;
  assignedStaffId: string;
  mode: "In-Office" | "Video Call" | "Phone Call";
  status: AppointmentStatus;
  notes: string;
}

export type InvestmentType =
  | "Term Life Insurance"
  | "Health Insurance"
  | "ELSS / Mutual Fund"
  | "Corporate FD"
  | "NPS / Retirement"
  | "Keyman Insurance";

export type FollowUpStatus = "Scheduled" | "Reminder Sent" | "Renewed" | "Pending Action";

export interface InvestmentRecord {
  id: string;
  clientId: string;
  investmentType: InvestmentType;
  policyName: string;
  provider: string;
  premiumOrValue: number;
  renewalDate: string;
  maturityDate: string;
  reminderDate: string;
  followUpStatus: FollowUpStatus;
  assignedStaffId: string;
  notes?: string;
}

export type WhatsAppTemplateType =
  | "Document Pending Reminder"
  | "Payment Reminder"
  | "Appointment Confirmation"
  | "Compliance Deadline Reminder"
  | "Work Status Update";

export interface WhatsAppMessage {
  id: string;
  clientId: string;
  templateType: WhatsAppTemplateType;
  recipientPhone: string;
  body: string;
  sentAt: string;
  status: "Simulated Sent" | "Delivered (Demo)";
  triggeredBy: string;
}

export interface ClientQuery {
  id: string;
  clientId: string;
  subject: string;
  message: string;
  createdAt: string;
  status: "Open" | "Answered";
  reply?: string;
}

export interface ActivityEvent {
  id: string;
  clientId?: string;
  actor: string;
  action: string;
  category: "Client" | "Document" | "Compliance" | "Billing" | "WhatsApp" | "Task" | "Appointment" | "Portal";
  timestamp: string;
}

export interface FirmSettings {
  firmName: string;
  partnerName: string;
  email: string;
  phone: string;
  address: string;
  gstin: string;
  defaultGstRate: number;
  autoRemindersEnabled: boolean;
  whatsappApiConnected: boolean;
  clientPortalEnabled: boolean;
}

export interface CAFlowState {
  hasDismissedWelcome: boolean;
  guidedTourOpen: boolean;
  guidedTourStep: number;
  portalClientId: string;
  clients: Client[];
  documents: DocumentItem[];
  compliances: ComplianceRecord[];
  staff: StaffMember[];
  tasks: TaskItem[];
  invoices: Invoice[];
  appointments: Appointment[];
  investments: InvestmentRecord[];
  whatsappMessages: WhatsAppMessage[];
  clientQueries: ClientQuery[];
  activities: ActivityEvent[];
  readNotificationIds: string[];
  settings: FirmSettings;
}
