export type Role =
  | "DEVELOPER"
  | "SUPER_ADMIN"
  | "ADMIN"
  | "EVENT_MANAGER"
  | "ACCOUNTANT"
  | "INVENTORY_MANAGER"
  | "WAREHOUSE"
  | "DISPATCH"
  | "STAFF"
  | "CLIENT";

export interface User {
  id: string;
  name: string;
  email: string;
  role: Role;
  phone?: string;
  profileImage?: string;
  status: string;
  department?: string;
}

export interface Client {
  id: string;
  name: string;
  companyName?: string;
  phone: string;
  whatsapp?: string;
  altPhone?: string;
  email: string;
  cnic?: string;
  address?: string;
  city?: string;
  area?: string;
  mapsLink?: string;
  referenceSource?: string;
  notes?: string;
  totalEvents: number;
  totalSpent?: number;
  outstandingBalance?: number;
  createdAt: string;
}

export interface Lead {
  id: string;
  clientId: string;
  source: string;
  requirement: string;
  status: "NEW" | "CONTACTED" | "NEGOTIATING" | "WON" | "LOST";
  followUpDate: string | null;
  assignedTo: string;
}

export interface QuotationItem {
  name: string;
  description: string;
  rate: number;
  quantity: number;
  amount: number;
}

export interface Quotation {
  id: string;
  quotationNumber?: string;
  clientId: string;
  clientName?: string;
  eventId: string | null;
  bookingId?: string;
  items: QuotationItem[];
  totalAmount: number;
  discount: number;
  finalAmount: number;
  status: "DRAFT" | "SENT" | "ACCEPTED" | "REJECTED";
  terms?: string;
  createdAt?: string;
}

export interface ReservedInventoryItem {
  itemId: string;
  name: string;
  category: string;
  quantity: number;
  unitPrice: number;
  remarks?: string;
  imageUrl?: string;
  source?: "Warehouse" | "External Vendor";
  vendorId?: string;
  vendorName?: string;
  vendorContact?: string;
}

export interface AssignedStaffMember {
  staffId: string;
  name: string;
  role: string;
  notes?: string;
}

export interface DispatchChecklistItem {
  itemId: string;
  name: string;
  category?: string;
  qtyRequired: number;
  qtyPacked: number;
  qtyReturned: number;
  damagedQty?: number;
  imageUrl?: string;
  remarks?: string;
  source?: "Warehouse" | "External Vendor";
  vendorName?: string;
  vendorContact?: string;
  status: "PENDING" | "PACKED" | "LOADED" | "DISPATCHED" | "RETURNED" | "MISSING" | "DAMAGED";
}

export interface BookingDocument {
  id: string;
  name: string;
  type: string;
  url: string;
  uploadedAt: string;
}

export interface ActivityTimelineItem {
  id: string;
  timestamp: string;
  action: string;
  performedBy: string;
  notes?: string;
}

export type BookingStatusType =
  | "INQUIRY"
  | "QUOTATION_SENT"
  | "NEGOTIATION"
  | "CONFIRMED"
  | "ADVANCE_RECEIVED"
  | "PREPARING"
  | "DISPATCHED"
  | "EVENT_RUNNING"
  | "COMPLETED"
  | "CLOSED"
  | "CANCELLED";

export interface Booking {
  id: string;
  bookingNumber?: string;
  clientId: string;
  clientName?: string;
  whatsapp?: string;
  altPhone?: string;
  clientEmail?: string;
  cnic?: string;
  companyName?: string;
  referenceSource?: string;
  clientAddress?: string;
  city?: string;
  area?: string;
  clientMapsLink?: string;

  eventName: string;
  eventCategory?: string; // Mehndi, Barat, Walima, Engagement, Birthday, Aqeeqah, Dua-e-Khair, Corporate, Conference, Exhibition, Others
  eventDate: string;
  eventDay?: string;
  startTime?: string;
  endTime?: string;
  setupDate?: string;
  setupTime?: string;
  readyTime?: string;
  pickupDate?: string;
  pickupTime?: string;
  guestCount: number;
  theme?: string;
  dressCode?: string;
  specialInstructions?: string;

  venue: string;
  venueAddress?: string;
  venueMapsLink?: string;
  venueType?: "Indoor" | "Outdoor" | "Both";
  venueContactPerson?: string;
  venueContactPhone?: string;
  venueInstructions?: string;
  parkingNotes?: string;
  loadingAreaNotes?: string;

  servicesSelected?: string[];
  reservedItems?: ReservedInventoryItem[];
  staffAssigned?: AssignedStaffMember[];

  budget: number; // Total Booking Price in PKR
  discount?: number;
  advancePaid?: number;
  remainingBalance?: number;
  paymentMethod?: string; // Cash, Bank, Online Transfer, EasyPaisa, JazzCash, Cheque
  paymentDate?: string;
  paymentRef?: string;
  paymentNotes?: string;

  status: BookingStatusType;
  dispatchStatus?: "PENDING" | "COMPLETED";
  dispatchCompletedAt?: string;
  vendorConfirmed?: boolean;
  vendorConfirmedAt?: string;
  dispatchChecklist?: DispatchChecklistItem[];
  documents?: BookingDocument[];
  activityTimeline?: ActivityTimelineItem[];
  internalNotes?: string;
  createdAt?: string;
  updatedAt?: string;
}

export interface TimelineItem {
  time: string;
  activity: string;
  notes: string;
  staffId: string;
}

export interface ChecklistItem {
  task: string;
  isCompleted: boolean;
  assignedTo: string;
}

export interface EventOperations {
  id: string;
  bookingId: string;
  title: string;
  date: string;
  startTime: string;
  endTime: string;
  venue: string;
  description: string;
  timeline: TimelineItem[];
  checklist: ChecklistItem[];
  notes?: string;
  referenceImages: string[];
}

export interface InventoryItem {
  id: string;
  name: string;
  category: string;
  stockQuantity: number;
  availableQuantity: number;
  reservedQuantity: number;
  damagedQuantity?: number;
  imageUrl?: string;
  purchasePrice?: number;
  rentalPrice?: number;
  supplier?: string;
  location?: string;
  minThreshold?: number;
}

export interface Vendor {
  id: string;
  name: string;
  company: string;
  phone: string;
  whatsapp?: string;
  email: string;
  address?: string;
  serviceCategory?: string;
  offeredItems?: string[];
  notes?: string;
  status?: "ACTIVE" | "INACTIVE";
}

export interface VendorTransaction {
  id: string;
  vendorId: string;
  amount: number;
  type: string;
  status: "PENDING" | "COMPLETED" | "FAILED";
  date: string;
}

export interface StaffMember {
  id: string;
  name: string;
  phone: string;
  role: string;
  department?: string;
  joiningDate: string;
  salary: number;
  performanceRating: number;
}

export interface FinancialTransaction {
  id: string;
  type: "INCOME" | "EXPENSE";
  category: string;
  amount: number;
  date: string;
  referenceId?: string;
  description?: string;
  paymentMethod?: string;
  status: "PENDING" | "COMPLETED" | "FAILED";
}

export interface AlertNotification {
  id: string;
  type: "LOW_INVENTORY" | "UPCOMING_EVENT" | "PENDING_PAYMENT" | "STAFF_TASK" | "CONFLICT_WARNING";
  message: string;
  date: string;
  read: boolean;
}

export interface AuditLog {
  id: string;
  timestamp: string;
  user: string;
  role: string;
  action: string;
  module: string;
  details: string;
  ipAddress?: string;
}

export interface WhiteLabelConfig {
  appName: string;
  companyName: string;
  logoUrl?: string;
  welcomeMessage: string;
  footerText: string;
  supportEmail: string;
  supportPhone: string;
  currency: string;
  taxPercentage?: number;
  quotationPrefix: string;
  bookingPrefix: string;
  invoicePrefix: string;
}

export interface DynamicFormField {
  id: string;
  name: string;
  label: string;
  type: 
    | "text"
    | "textarea"
    | "number"
    | "currency"
    | "phone"
    | "whatsapp"
    | "email"
    | "address"
    | "maps"
    | "date"
    | "time"
    | "dropdown"
    | "multiselect"
    | "checkbox"
    | "radio"
    | "file"
    | "image"
    | "pdf"
    | "signature"
    | "notes"
    | "url"
    | "hidden";
  placeholder?: string;
  defaultValue?: any;
  required: boolean;
  options?: string[];
  section?: string;
  collapsible?: boolean;
  validationRule?: "none" | "email" | "phone" | "cnic" | "number" | "min10";
}

export interface PdfTemplateConfig {
  companyName: string;
  logoUrl?: string;
  headerText: string;
  footerText: string;
  watermarkText: string;
  showStamp: boolean;
  termsAndConditions: string;
  notes: string;
  showSignatureBlock: boolean;
  showQRCode: boolean;
  showBarcode: boolean;
  primaryColor: string;
  fontFamily: string;
  tableStyle: "compact" | "modern" | "classic";
  margins: "tight" | "normal" | "wide";
  sectionsToHide: string[];
}

export interface BookingWorkflowConfig {
  autoUpdateCRM: boolean;
  autoReserveInventory: boolean;
  autoUpdateStock: boolean;
  autoGenerateDispatch: boolean;
  autoGenerateQuotation: boolean;
  autoGenerateInvoice: boolean;
  autoUpdateFinanceLedger: boolean;
  autoUpdateClientHistory: boolean;
  autoSendNotifications: boolean;
}

export interface InventoryConfig {
  codeType: "QR" | "BARCODE" | "SKU" | "ASSET_CODE";
  requireCode: boolean;
  maxUploadSizeMB: number;
  allowMultipleImages: boolean;
}

export interface ThemeConfig {
  activeTheme: "light" | "dark" | "corporate" | "blue" | "gold" | "minimal" | "custom";
  primaryColor: string;
  secondaryColor: string;
  accentColor: string;
  sidebarColor: string;
  headerColor: string;
  footerColor: string;
  buttonColor: string;
  cardColor: string;
  fontFamily: string;
  borderRadius: string;
  shadows: "none" | "soft" | "bold";
  iconStyle: "outline" | "filled";
}

export interface DashboardWidgetConfig {
  id: string;
  title: string;
  enabled: boolean;
  order: number;
  size: "full" | "large" | "medium" | "small";
  type?: string;
}

export interface SystemSettings {
  whiteLabel: WhiteLabelConfig;
  customCategories: string[];
  citiesList: string[];
  paymentMethodsList: string[];
  rolePermissions: Record<string, Record<string, boolean>>;
  developerPassword?: string;
  sidebarModules?: { id: string; name: string; enabled: boolean; order: number; icon: string }[];
  fieldLabels?: Record<string, string>;
  dynamicForms?: Record<string, DynamicFormField[]>;
  pdfTemplate?: PdfTemplateConfig;
  bookingWorkflow?: BookingWorkflowConfig;
  inventoryConfig?: InventoryConfig;
  themeConfig?: ThemeConfig;
  dashboardWidgets?: DashboardWidgetConfig[];
  textOverrides?: Record<string, string>;
}


