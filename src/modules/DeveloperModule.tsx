import React, { useState } from "react";
import { 
  Sliders, 
  ShieldCheck, 
  Building, 
  Database, 
  FileCode, 
  Users, 
  Check, 
  Save, 
  Download, 
  RefreshCw, 
  FileText, 
  Globe, 
  Lock, 
  Plus, 
  Trash2, 
  Settings,
  AlertCircle,
  ArrowUp,
  ArrowDown,
  Eye,
  EyeOff,
  Move,
  Key,
  Palette,
  LayoutGrid,
  Workflow,
  FileSpreadsheet,
  Edit3,
  Image,
  QrCode,
  Type,
  Monitor,
  Layers,
  Truck,
  CheckSquare,
  Zap,
  Copy
} from "lucide-react";
import { WhiteLabelConfig, AuditLog, Role, DynamicFormField, PdfTemplateConfig, BookingWorkflowConfig, InventoryConfig, ThemeConfig, DashboardWidgetConfig } from "../types";

interface DeveloperModuleProps {
  currentUserRole: Role;
  systemSettings: any;
  onUpdateSettings: (newSettings: any) => Promise<void>;
  onTriggerToast: (msg: string, type?: "success" | "info" | "error") => void;
}

export default function DeveloperModule({
  currentUserRole,
  systemSettings,
  onUpdateSettings,
  onTriggerToast
}: DeveloperModuleProps) {
  const [activeSubTab, setActiveSubTab] = useState<
    | "whitelabel" 
    | "modules" 
    | "formbuilder" 
    | "automation" 
    | "pdf" 
    | "dashboardbuilder" 
    | "themes" 
    | "inventoryconfig" 
    | "textoverrides" 
    | "security" 
    | "rbac" 
    | "dropdowns" 
    | "audit" 
    | "backup"
  >("whitelabel");


  // Local editing copy of settings
  const [branding, setBranding] = useState({
    appName: systemSettings?.appName || "Happenings ERP",
    companyName: systemSettings?.companyName || "Happenings Events Co. (Pvt) Ltd.",
    logoUrl: systemSettings?.logoUrl || "",
    welcomeMessage: systemSettings?.welcomeMessage || "Welcome Admin & Operations Team",
    footerText: systemSettings?.footerText || "Developed by Atmos Soft Sols Development Team",
    supportEmail: systemSettings?.supportEmail || "support@happenings.pk",
    supportPhone: systemSettings?.supportPhone || "+92 300 1234567",
    currency: systemSettings?.currency || "PKR",
    taxPercentage: systemSettings?.taxPercentage ?? 16,
    quotationPrefix: systemSettings?.quotationPrefix || "HP-QT-",
    bookingPrefix: systemSettings?.bookingPrefix || "HP-2026-",
    invoicePrefix: systemSettings?.invoicePrefix || "HP-INV-"
  });

  // Developer password & security
  const [devPassword, setDevPassword] = useState(systemSettings?.developerPassword || "Abbasi@53900");
  const [showDevPassword, setShowDevPassword] = useState(false);

  // Sidebar modules order & custom titles
  const defaultSidebarModules = [
    { id: "dashboard", name: "Dashboard", enabled: true, order: 1, icon: "Sliders" },
    { id: "crm", name: "CRM Directory", enabled: true, order: 2, icon: "Users" },
    { id: "bookings", name: "Sales & Bookings", enabled: true, order: 3, icon: "Calendar" },
    { id: "events", name: "Live Operations", enabled: true, order: 4, icon: "Clock" },
    { id: "inventory", name: "Warehouse Stock", enabled: true, order: 5, icon: "Layers" },
    { id: "dispatch", name: "Warehouse Dispatch", enabled: true, order: 6, icon: "Truck" },
    { id: "vendors", name: "Sourced Suppliers", enabled: true, order: 7, icon: "Truck" },
    { id: "staff", name: "Human Resources", enabled: true, order: 8, icon: "Users" },
    { id: "finance", name: "Financial Ledger", enabled: true, order: 9, icon: "DollarSign" },
    { id: "credentials", name: "Access Credentials", enabled: true, order: 10, icon: "UserCheck" },
    { id: "developer", name: "System Developer", enabled: true, order: 11, icon: "Sliders" },
    { id: "deployment", name: "Cloud Deployment", enabled: true, order: 12, icon: "Cloud" }
  ];

  const [modulesList, setModulesList] = useState<any[]>(
    systemSettings?.sidebarModules || defaultSidebarModules
  );

  // Field labels customization
  const [fieldLabels, setFieldLabels] = useState(
    systemSettings?.fieldLabels || {
      clientName: "Client Full Name",
      clientPhone: "WhatsApp / Contact Phone",
      venue: "Event Venue / Hall Location",
      eventCategory: "Event Category / Occasion",
      setupDate: "Setup Date & Time",
      pickupDate: "Pickup / Teardown Time"
    }
  );

  // Dynamic Form Builder state
  const [activeFormTarget, setActiveFormTarget] = useState<"bookings" | "suppliers" | "crm" | "inventory" | "finance">("bookings");
  const [dynamicForms, setDynamicForms] = useState<Record<string, DynamicFormField[]>>(
    systemSettings?.dynamicForms || {
      bookings: [
        { id: "f-1", name: "fatherName", label: "Father Name / Guardian", type: "text", required: false, section: "Client Info", placeholder: "e.g. Muhammad Aslam" },
        { id: "f-2", name: "cnic", label: "Client CNIC / ID Card Number", type: "text", required: false, section: "Client Info", placeholder: "35201-XXXXXXX-X", validationRule: "cnic" },
        { id: "f-3", name: "themePreference", label: "Theme & Styling Preference", type: "dropdown", required: false, section: "Event Details", options: ["Royal Gold", "Floral Pink", "Minimalist White", "Vintage Velvet", "Custom Theme"] },
        { id: "f-4", name: "specialInstructions", label: "Special Client Notes / Demands", type: "textarea", required: false, section: "Event Details", placeholder: "Write specific requirements..." }
      ],
      suppliers: [
        { id: "fs-1", name: "ntnNumber", label: "NTN / Tax Registration No", type: "text", required: false, section: "Business Details" },
        { id: "fs-2", name: "bankName", label: "Bank & Account Title", type: "text", required: false, section: "Payment Info" },
        { id: "fs-3", name: "bankIban", label: "IBAN Account Number", type: "text", required: false, section: "Payment Info" }
      ],
      crm: [
        { id: "fc-1", name: "leadRating", label: "Client Lead Grade", type: "dropdown", required: false, options: ["VIP / High Value", "Standard", "Government / Corporate", "Follow-up Needed"] },
        { id: "fc-2", name: "preferredContactMethod", label: "Preferred Contact Channel", type: "radio", required: false, options: ["WhatsApp", "Phone Call", "Email"] }
      ],
      inventory: [
        { id: "fi-1", name: "warehouseRack", label: "Warehouse Rack / Aisle Location", type: "text", required: false, placeholder: "e.g. Rack B-12" },
        { id: "fi-2", name: "conditionNotes", label: "Item Condition / Inspection Notes", type: "textarea", required: false }
      ],
      finance: [
        { id: "ff-1", name: "taxDeduction", label: "Withholding Tax Amount", type: "currency", required: false },
        { id: "ff-2", name: "paymentReceiptUrl", label: "Payment Proof / Deposit Receipt", type: "file", required: false }
      ]
    }
  );

  // New field input form inside Form Builder
  const [newFieldLabel, setNewFieldLabel] = useState("");
  const [newFieldType, setNewFieldType] = useState<DynamicFormField["type"]>("text");
  const [newFieldRequired, setNewFieldRequired] = useState(false);
  const [newFieldOptions, setNewFieldOptions] = useState("");
  const [newFieldSection, setNewFieldSection] = useState("General");
  const [newFieldPlaceholder, setNewFieldPlaceholder] = useState("");

  // Workflow Automation state
  const [bookingWorkflow, setBookingWorkflow] = useState<BookingWorkflowConfig>(
    systemSettings?.bookingWorkflow || {
      autoUpdateCRM: true,
      autoReserveInventory: true,
      autoUpdateStock: true,
      autoGenerateDispatch: true,
      autoGenerateQuotation: true,
      autoGenerateInvoice: true,
      autoUpdateFinanceLedger: true,
      autoUpdateClientHistory: true,
      autoSendNotifications: true
    }
  );

  // PDF Template Builder state
  const [pdfTemplate, setPdfTemplate] = useState<PdfTemplateConfig>(
    systemSettings?.pdfTemplate || {
      companyName: "Happenings Events Co. (Pvt) Ltd.",
      logoUrl: "",
      headerText: "OFFICIAL EVENT MANAGEMENT CONTRACT & SPECIFICATIONS",
      footerText: "Thank you for choosing Happenings. Powered by Atmos Soft Sols.",
      watermarkText: "HAPPENINGS OFFICIAL",
      showStamp: true,
      termsAndConditions: "1. 50% advance payment required upon booking confirmation.\n2. Balance must be cleared 48 hours prior to setup.\n3. Any damaged inventory will be billed at actual replacement cost.",
      notes: "For emergency on-ground dispatch support, call +92 300 1234567.",
      showSignatureBlock: true,
      showQRCode: true,
      showBarcode: true,
      primaryColor: "#211308",
      fontFamily: "Helvetica, Arial, sans-serif",
      tableStyle: "modern",
      margins: "normal",
      sectionsToHide: []
    }
  );

  // Inventory Config state
  const [inventoryConfig, setInventoryConfig] = useState<InventoryConfig>(
    systemSettings?.inventoryConfig || {
      codeType: "SKU",
      requireCode: false,
      maxUploadSizeMB: 20,
      allowMultipleImages: true
    }
  );

  // Theme Config state
  const [themeConfig, setThemeConfig] = useState<ThemeConfig>(
    systemSettings?.themeConfig || {
      activeTheme: "light",
      primaryColor: "#DF9B28",
      secondaryColor: "#211308",
      accentColor: "#E59E30",
      sidebarColor: "#190C03",
      headerColor: "#211308",
      footerColor: "#190C03",
      buttonColor: "#211308",
      cardColor: "#FFFFFF",
      fontFamily: "Inter, sans-serif",
      borderRadius: "0.75rem",
      shadows: "soft",
      iconStyle: "outline"
    }
  );

  // Dashboard Builder state
  const [dashboardWidgets, setDashboardWidgets] = useState<DashboardWidgetConfig[]>(
    systemSettings?.dashboardWidgets || [
      { id: "metrics", title: "Executive Metrics", enabled: true, order: 1, size: "full" },
      { id: "calendar", title: "Live Operations Calendar", enabled: true, order: 2, size: "large" },
      { id: "upcoming", title: "Upcoming Events Grid", enabled: true, order: 3, size: "medium" },
      { id: "dispatch", title: "Pending Dispatch Queue", enabled: true, order: 4, size: "medium" },
      { id: "finance", title: "Financial Overview & Ledger", enabled: true, order: 5, size: "medium" },
      { id: "tasks", title: "Daily Operational Tasks", enabled: true, order: 6, size: "small" },
      { id: "announcements", title: "Company Announcements", enabled: true, order: 7, size: "small" },
      { id: "inventory_alerts", title: "Inventory Low Stock Alerts", enabled: true, order: 8, size: "medium" },
      { id: "quick_links", title: "Quick Actions & Shortcuts", enabled: true, order: 9, size: "small" }
    ]
  );
  const [newWidgetTitle, setNewWidgetTitle] = useState("");

  // Text Overrides dictionary state
  const [textOverrides, setTextOverrides] = useState<Record<string, string>>(
    systemSettings?.textOverrides || {
      "Happenings ERP": "Happenings ERP",
      "Warehouse Dispatch": "Dispatch",
      "Event Dashboard": "Operations Dashboard",
      "Conflict Monitoring": "Event Alerts",
      "Live Operations Grid": "Live Events"
    }
  );
  const [newOverrideKey, setNewOverrideKey] = useState("");
  const [newOverrideVal, setNewOverrideVal] = useState("");

  // Categories list state
  const [eventCategories, setEventCategories] = useState<string[]>(
    systemSettings?.eventCategories || ["Mehndi", "Barat", "Walima", "Engagement", "Birthday", "Aqeeqah", "Dua-e-Khair", "Corporate", "Conference", "Exhibition", "Others"]
  );

  // Helper Save Routine that bundles ALL settings
  const saveAllSettings = async (overrides: Record<string, any> = {}, successMsg?: string) => {
    const payload = {
      ...branding,
      developerPassword: devPassword,
      sidebarModules: modulesList,
      fieldLabels,
      eventCategories,
      citiesList,
      paymentMethods,
      dynamicForms,
      bookingWorkflow,
      pdfTemplate,
      inventoryConfig,
      themeConfig,
      dashboardWidgets,
      textOverrides,
      ...overrides
    };
    await onUpdateSettings(payload);
    onTriggerToast(successMsg || "Developer configuration updated globally!", "success");
  };

  const [newCategoryInput, setNewCategoryInput] = useState("");

  const [citiesList, setCitiesList] = useState<string[]>(
    systemSettings?.citiesList || [
      "Lahore", "Karachi", "Islamabad", "Rawalpindi", "Faisalabad", "Multan", "Peshawar", "Quetta", "Sialkot", "Gujranwala"
    ]
  );
  const [newCityInput, setNewCityInput] = useState("");

  const [paymentMethods, setPaymentMethods] = useState<string[]>(
    systemSettings?.paymentMethods || [
      "Cash", "Bank Transfer", "EasyPaisa", "JazzCash", "Online Transfer", "Cheque"
    ]
  );
  const [newPaymentInput, setNewPaymentInput] = useState("");

  const handleSaveBranding = async (e: React.FormEvent) => {
    e.preventDefault();
    await onUpdateSettings({
      ...branding,
      developerPassword: devPassword,
      sidebarModules: modulesList,
      fieldLabels,
      eventCategories,
      citiesList,
      paymentMethods
    });
    onTriggerToast("White Label, Logo & System Branding saved globally!", "success");
  };

  const handleSaveDevPassword = async () => {
    if (!devPassword.trim()) {
      onTriggerToast("Developer password cannot be empty.", "error");
      return;
    }
    await onUpdateSettings({
      ...branding,
      developerPassword: devPassword,
      sidebarModules: modulesList,
      fieldLabels,
      eventCategories,
      citiesList,
      paymentMethods
    });
    onTriggerToast("Developer Password updated successfully!", "success");
  };

  const handleSaveModules = async () => {
    await onUpdateSettings({
      ...branding,
      developerPassword: devPassword,
      sidebarModules: modulesList,
      fieldLabels,
      eventCategories,
      citiesList,
      paymentMethods
    });
    onTriggerToast("Sidebar Modules reordered & renamed live!", "success");
  };

  const moveModuleUp = (index: number) => {
    if (index === 0) return;
    const updated = [...modulesList];
    const temp = updated[index - 1];
    updated[index - 1] = updated[index];
    updated[index] = temp;
    // update order sequence
    updated.forEach((m, idx) => m.order = idx + 1);
    setModulesList(updated);
  };

  const moveModuleDown = (index: number) => {
    if (index === modulesList.length - 1) return;
    const updated = [...modulesList];
    const temp = updated[index + 1];
    updated[index + 1] = updated[index];
    updated[index] = temp;
    // update order sequence
    updated.forEach((m, idx) => m.order = idx + 1);
    setModulesList(updated);
  };

  const toggleModuleEnabled = (id: string) => {
    setModulesList(prev => prev.map(m => m.id === id ? { ...m, enabled: !m.enabled } : m));
  };

  const updateModuleName = (id: string, newName: string) => {
    setModulesList(prev => prev.map(m => m.id === id ? { ...m, name: newName } : m));
  };

  const handleAddCategory = async () => {
    if (!newCategoryInput.trim()) return;
    if (eventCategories.includes(newCategoryInput.trim())) return;
    const updated = [...eventCategories, newCategoryInput.trim()];
    setEventCategories(updated);
    setNewCategoryInput("");
    await onUpdateSettings({ ...branding, eventCategories: updated, citiesList, paymentMethods });
    onTriggerToast("New event category added & saved.");
  };

  const handleRemoveCategory = async (cat: string) => {
    const updated = eventCategories.filter(c => c !== cat);
    setEventCategories(updated);
    await onUpdateSettings({ ...branding, eventCategories: updated, citiesList, paymentMethods });
  };

  const handleAddCity = async () => {
    if (!newCityInput.trim()) return;
    if (citiesList.includes(newCityInput.trim())) return;
    const updated = [...citiesList, newCityInput.trim()];
    setCitiesList(updated);
    setNewCityInput("");
    await onUpdateSettings({ ...branding, eventCategories, citiesList: updated, paymentMethods });
    onTriggerToast("New operational city added & saved.");
  };

  const handleRemoveCity = async (city: string) => {
    const updated = citiesList.filter(c => c !== city);
    setCitiesList(updated);
    await onUpdateSettings({ ...branding, eventCategories, citiesList: updated, paymentMethods });
  };

  // Audit logs state
  const [auditLogs] = useState<AuditLog[]>([
    { id: "log-1", timestamp: new Date(Date.now() - 1000 * 60 * 15).toLocaleString("en-PK"), user: "Sarah Jenkins", role: "ADMIN", action: "BOOKING_CONFIRMED", module: "Bookings", details: "Confirmed Booking HP-2026-0001 (Alba Baraat Gala). Auto-reserved stock.", ipAddress: "110.39.42.18" },
    { id: "log-2", timestamp: new Date(Date.now() - 1000 * 60 * 45).toLocaleString("en-PK"), user: "Elena Rostova", role: "ACCOUNTANT", action: "PAYMENT_RECORDED", module: "Finance", details: "Recorded Advance Payment Rs. 500,000 via Bank Transfer", ipAddress: "110.39.42.19" },
    { id: "log-3", timestamp: new Date(Date.now() - 1000 * 60 * 120).toLocaleString("en-PK"), user: "Marcus Chen", role: "INVENTORY_MANAGER", action: "INVENTORY_UPDATED", module: "Warehouse", details: "Added 50 new Tiffany Chairs to main warehouse stock", ipAddress: "110.39.42.20" },
    { id: "log-4", timestamp: new Date(Date.now() - 1000 * 60 * 240).toLocaleString("en-PK"), user: "David Miller", role: "EVENT_MANAGER", action: "DISPATCH_GENERATED", module: "Dispatch", details: "Issued Dispatch Sheet for Sunset Villa Gardens setup", ipAddress: "110.39.42.21" }
  ]);

  // Role Based Permission Matrix State
  const rolesList: Role[] = ["DEVELOPER", "ADMIN", "EVENT_MANAGER", "ACCOUNTANT", "INVENTORY_MANAGER", "DISPATCH", "STAFF", "CLIENT"];
  const rbacModulesList = ["Dashboard", "Bookings", "Calendar & Operations", "CRM", "Inventory", "Dispatch", "Finance", "Developer Settings"];

  const [permissionMatrix, setPermissionMatrix] = useState<Record<string, Record<string, boolean>>>({
    DEVELOPER: { Dashboard: true, Bookings: true, "Calendar & Operations": true, CRM: true, Inventory: true, Dispatch: true, Finance: true, "Developer Settings": true },
    ADMIN: { Dashboard: true, Bookings: true, "Calendar & Operations": true, CRM: true, Inventory: true, Dispatch: true, Finance: true, "Developer Settings": true },
    EVENT_MANAGER: { Dashboard: true, Bookings: true, "Calendar & Operations": true, CRM: true, Inventory: true, Dispatch: true, Finance: false, "Developer Settings": false },
    ACCOUNTANT: { Dashboard: true, Bookings: true, "Calendar & Operations": false, CRM: true, Inventory: false, Dispatch: false, Finance: true, "Developer Settings": false },
    INVENTORY_MANAGER: { Dashboard: true, Bookings: false, "Calendar & Operations": true, CRM: false, Inventory: true, Dispatch: true, Finance: false, "Developer Settings": false },
    DISPATCH: { Dashboard: true, Bookings: false, "Calendar & Operations": true, CRM: false, Inventory: true, Dispatch: true, Finance: false, "Developer Settings": false },
    STAFF: { Dashboard: true, Bookings: false, "Calendar & Operations": true, CRM: false, Inventory: false, Dispatch: true, Finance: false, "Developer Settings": false },
    CLIENT: { Dashboard: false, Bookings: false, "Calendar & Operations": false, CRM: false, Inventory: false, Dispatch: false, Finance: false, "Developer Settings": false }
  });

  const togglePermission = (role: Role, mod: string) => {
    setPermissionMatrix(prev => ({
      ...prev,
      [role]: {
        ...prev[role],
        [mod]: !prev[role]?.[mod]
      }
    }));
  };

  const handleExportDatabase = () => {
    const dataStr = "data:text/json;charset=utf-8," + encodeURIComponent(JSON.stringify(branding, null, 2));
    const downloadAnchor = document.createElement('a');
    downloadAnchor.setAttribute("href", dataStr);
    downloadAnchor.setAttribute("download", `happenings_erp_backup_${Date.now()}.json`);
    document.body.appendChild(downloadAnchor);
    downloadAnchor.click();
    downloadAnchor.remove();
    onTriggerToast("System database backup JSON file generated!");
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-display font-bold text-[#2D1F13] tracking-tight flex items-center gap-2">
            <Sliders className="w-6 h-6 text-[#DF9B28]" />
            Developer Panel & Enterprise Settings
          </h2>
          <p className="text-xs text-gray-500">Configure white labeling, dynamic dropdowns, RBAC security matrix & Hostinger deployment parameters</p>
        </div>

        <div className="flex bg-[#211308]/5 p-1 rounded-xl border border-[#EFEBE4] text-xs font-semibold overflow-x-auto gap-1">
          <button
            onClick={() => setActiveSubTab("whitelabel")}
            className={`px-3 py-1.5 rounded-lg transition-all cursor-pointer whitespace-nowrap ${
              activeSubTab === "whitelabel" ? "bg-[#211308] text-white shadow-sm" : "text-gray-600 hover:text-[#2D1F13]"
            }`}
          >
            White Label
          </button>
          <button
            onClick={() => setActiveSubTab("modules")}
            className={`px-3 py-1.5 rounded-lg transition-all cursor-pointer whitespace-nowrap ${
              activeSubTab === "modules" ? "bg-[#211308] text-white shadow-sm" : "text-gray-600 hover:text-[#2D1F13]"
            }`}
          >
            Sidebar & Modules
          </button>
          <button
            onClick={() => setActiveSubTab("formbuilder")}
            className={`px-3 py-1.5 rounded-lg transition-all cursor-pointer whitespace-nowrap ${
              activeSubTab === "formbuilder" ? "bg-[#211308] text-white shadow-sm" : "text-gray-600 hover:text-[#2D1F13]"
            }`}
          >
            Form Builder
          </button>
          <button
            onClick={() => setActiveSubTab("automation")}
            className={`px-3 py-1.5 rounded-lg transition-all cursor-pointer whitespace-nowrap ${
              activeSubTab === "automation" ? "bg-[#211308] text-white shadow-sm" : "text-gray-600 hover:text-[#2D1F13]"
            }`}
          >
            Workflow Automations
          </button>
          <button
            onClick={() => setActiveSubTab("pdf")}
            className={`px-3 py-1.5 rounded-lg transition-all cursor-pointer whitespace-nowrap ${
              activeSubTab === "pdf" ? "bg-[#211308] text-white shadow-sm" : "text-gray-600 hover:text-[#2D1F13]"
            }`}
          >
            PDF Builder
          </button>
          <button
            onClick={() => setActiveSubTab("dashboardbuilder")}
            className={`px-3 py-1.5 rounded-lg transition-all cursor-pointer whitespace-nowrap ${
              activeSubTab === "dashboardbuilder" ? "bg-[#211308] text-white shadow-sm" : "text-gray-600 hover:text-[#2D1F13]"
            }`}
          >
            Dashboard Builder
          </button>
          <button
            onClick={() => setActiveSubTab("themes")}
            className={`px-3 py-1.5 rounded-lg transition-all cursor-pointer whitespace-nowrap ${
              activeSubTab === "themes" ? "bg-[#211308] text-white shadow-sm" : "text-gray-600 hover:text-[#2D1F13]"
            }`}
          >
            Themes & Branding
          </button>
          <button
            onClick={() => setActiveSubTab("inventoryconfig")}
            className={`px-3 py-1.5 rounded-lg transition-all cursor-pointer whitespace-nowrap ${
              activeSubTab === "inventoryconfig" ? "bg-[#211308] text-white shadow-sm" : "text-gray-600 hover:text-[#2D1F13]"
            }`}
          >
            Inventory Settings
          </button>
          <button
            onClick={() => setActiveSubTab("textoverrides")}
            className={`px-3 py-1.5 rounded-lg transition-all cursor-pointer whitespace-nowrap ${
              activeSubTab === "textoverrides" ? "bg-[#211308] text-white shadow-sm" : "text-gray-600 hover:text-[#2D1F13]"
            }`}
          >
            Text Renaming
          </button>
          <button
            onClick={() => setActiveSubTab("security")}
            className={`px-3 py-1.5 rounded-lg transition-all cursor-pointer whitespace-nowrap ${
              activeSubTab === "security" ? "bg-[#211308] text-white shadow-sm" : "text-gray-600 hover:text-[#2D1F13]"
            }`}
          >
            Dev Password
          </button>
          <button
            onClick={() => setActiveSubTab("rbac")}
            className={`px-3 py-1.5 rounded-lg transition-all cursor-pointer whitespace-nowrap ${
              activeSubTab === "rbac" ? "bg-[#211308] text-white shadow-sm" : "text-gray-600 hover:text-[#2D1F13]"
            }`}
          >
            RBAC Permissions
          </button>
          <button
            onClick={() => setActiveSubTab("dropdowns")}
            className={`px-3 py-1.5 rounded-lg transition-all cursor-pointer whitespace-nowrap ${
              activeSubTab === "dropdowns" ? "bg-[#211308] text-white shadow-sm" : "text-gray-600 hover:text-[#2D1F13]"
            }`}
          >
            Dropdown Lists
          </button>
          <button
            onClick={() => setActiveSubTab("audit")}
            className={`px-3 py-1.5 rounded-lg transition-all cursor-pointer whitespace-nowrap ${
              activeSubTab === "audit" ? "bg-[#211308] text-white shadow-sm" : "text-gray-600 hover:text-[#2D1F13]"
            }`}
          >
            Audit Trail
          </button>
          <button
            onClick={() => setActiveSubTab("backup")}
            className={`px-3 py-1.5 rounded-lg transition-all cursor-pointer whitespace-nowrap ${
              activeSubTab === "backup" ? "bg-[#211308] text-white shadow-sm" : "text-gray-600 hover:text-[#2D1F13]"
            }`}
          >
            Backup & Hostinger
          </button>
        </div>

      </div>

      {/* Sub-tab 1: White Label & Enterprise Branding */}
      {activeSubTab === "whitelabel" && (
        <form onSubmit={handleSaveBranding} className="bg-white rounded-2xl p-6 border border-[#EFEBE4] shadow-xs space-y-6">
          <div className="border-b border-[#EFEBE4] pb-4">
            <h3 className="text-base font-semibold text-[#2D1F13] flex items-center gap-2">
              <Building className="w-5 h-5 text-[#DF9B28]" />
              Company Identity & System Branding
            </h3>
            <p className="text-xs text-gray-500">All changes instantly update across quotes, invoices, header titles, and footer legal notices.</p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-medium text-gray-700 mb-1">Application Display Name</label>
              <input
                type="text"
                value={branding.appName}
                onChange={e => setBranding({ ...branding, appName: e.target.value })}
                className="w-full text-xs p-2.5 rounded-xl border border-gray-200 focus:outline-none focus:ring-2 focus:ring-[#DF9B28]"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-gray-700 mb-1">Company Registered Name</label>
              <input
                type="text"
                value={branding.companyName}
                onChange={e => setBranding({ ...branding, companyName: e.target.value })}
                className="w-full text-xs p-2.5 rounded-xl border border-gray-200 focus:outline-none focus:ring-2 focus:ring-[#DF9B28]"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-gray-700 mb-1">Custom Brand Logo Image URL</label>
              <input
                type="text"
                placeholder="https://example.com/logo.png (Leave blank for default gold emblem)"
                value={branding.logoUrl}
                onChange={e => setBranding({ ...branding, logoUrl: e.target.value })}
                className="w-full text-xs p-2.5 rounded-xl border border-gray-200 focus:outline-none focus:ring-2 focus:ring-[#DF9B28]"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-gray-700 mb-1">Login Screen Welcome Subtitle</label>
              <input
                type="text"
                value={branding.welcomeMessage}
                onChange={e => setBranding({ ...branding, welcomeMessage: e.target.value })}
                className="w-full text-xs p-2.5 rounded-xl border border-gray-200 focus:outline-none focus:ring-2 focus:ring-[#DF9B28]"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-gray-700 mb-1">Footer Developer Legal Notice</label>
              <input
                type="text"
                value={branding.footerText}
                onChange={e => setBranding({ ...branding, footerText: e.target.value })}
                className="w-full text-xs p-2.5 rounded-xl border border-gray-200 focus:outline-none focus:ring-2 focus:ring-[#DF9B28]"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-gray-700 mb-1">Support Email Address</label>
              <input
                type="email"
                value={branding.supportEmail}
                onChange={e => setBranding({ ...branding, supportEmail: e.target.value })}
                className="w-full text-xs p-2.5 rounded-xl border border-gray-200 focus:outline-none focus:ring-2 focus:ring-[#DF9B28]"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-gray-700 mb-1">Support Helpline Phone Number</label>
              <input
                type="text"
                value={branding.supportPhone}
                onChange={e => setBranding({ ...branding, supportPhone: e.target.value })}
                className="w-full text-xs p-2.5 rounded-xl border border-gray-200 focus:outline-none focus:ring-2 focus:ring-[#DF9B28]"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-gray-700 mb-1">System Base Currency</label>
              <select
                value={branding.currency}
                onChange={e => setBranding({ ...branding, currency: e.target.value })}
                className="w-full text-xs p-2.5 rounded-xl border border-gray-200 focus:outline-none focus:ring-2 focus:ring-[#DF9B28]"
              >
                <option value="PKR">PKR (Pakistani Rupee - Default)</option>
                <option value="USD">USD (US Dollar)</option>
                <option value="AED">AED (UAE Dirham)</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-medium text-gray-700 mb-1">Booking Number Prefix</label>
              <input
                type="text"
                value={branding.bookingPrefix}
                onChange={e => setBranding({ ...branding, bookingPrefix: e.target.value })}
                className="w-full text-xs p-2.5 rounded-xl border border-gray-200 focus:outline-none focus:ring-2 focus:ring-[#DF9B28]"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-gray-700 mb-1">Quotation Prefix</label>
              <input
                type="text"
                value={branding.quotationPrefix}
                onChange={e => setBranding({ ...branding, quotationPrefix: e.target.value })}
                className="w-full text-xs p-2.5 rounded-xl border border-gray-200 focus:outline-none focus:ring-2 focus:ring-[#DF9B28]"
              />
            </div>
          </div>

          <div className="pt-4 border-t border-[#EFEBE4] flex justify-end">
            <button
              type="submit"
              className="px-5 py-2.5 bg-[#211308] text-[#DF9B28] text-xs font-bold rounded-xl hover:bg-[#211308]/90 transition-all cursor-pointer flex items-center gap-2 shadow-sm"
            >
              <Save className="w-4 h-4" />
              Save Branding & System Configuration
            </button>
          </div>
        </form>
      )}

      {/* Sub-tab: Sidebar & Modules Manager (Zero to Hero Control) */}
      {activeSubTab === "modules" && (
        <div className="bg-white rounded-2xl p-6 border border-[#EFEBE4] shadow-xs space-y-6">
          <div className="border-b border-[#EFEBE4] pb-4 flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div>
              <h3 className="text-base font-semibold text-[#2D1F13] flex items-center gap-2">
                <Move className="w-5 h-5 text-[#DF9B28]" />
                Sidebar Navigation & Module Controller
              </h3>
              <p className="text-xs text-gray-500">Reorder modules up/down, edit display titles to client demands, and toggle module visibility in real time.</p>
            </div>
            <button
              onClick={handleSaveModules}
              className="px-4 py-2 bg-[#211308] text-[#DF9B28] text-xs font-bold rounded-xl hover:bg-[#211308]/90 transition-all cursor-pointer flex items-center gap-2 shadow-sm"
            >
              <Save className="w-4 h-4" />
              Save Module Sequence & Names
            </button>
          </div>

          <div className="space-y-3">
            {modulesList.map((mod, idx) => (
              <div 
                key={mod.id} 
                className={`p-3.5 rounded-xl border flex flex-col md:flex-row md:items-center justify-between gap-3 transition-all ${
                  mod.enabled ? "bg-[#FAF8F5] border-[#EFEBE4]" : "bg-gray-100 border-gray-200 opacity-60"
                }`}
              >
                <div className="flex items-center gap-3 flex-1">
                  <span className="w-6 h-6 rounded-lg bg-[#211308] text-[#DF9B28] font-mono text-xs font-bold flex items-center justify-center flex-shrink-0">
                    {idx + 1}
                  </span>
                  
                  <div className="flex-1 max-w-sm">
                    <label className="text-[10px] uppercase font-mono font-bold text-gray-400 block mb-0.5">
                      Module Title (Client Facing)
                    </label>
                    <input
                      type="text"
                      value={mod.name}
                      onChange={(e) => updateModuleName(mod.id, e.target.value)}
                      className="w-full text-xs font-semibold px-3 py-1.5 rounded-lg border border-gray-300 bg-white focus:outline-none focus:ring-2 focus:ring-[#DF9B28]"
                    />
                  </div>

                  <span className="text-[11px] font-mono text-gray-400 hidden sm:inline-block">
                    ID: <code className="text-[#2D1F13]">{mod.id}</code>
                  </span>
                </div>

                <div className="flex items-center gap-2 self-end md:self-auto">
                  <button
                    type="button"
                    disabled={idx === 0}
                    onClick={() => moveModuleUp(idx)}
                    title="Move Module Up"
                    className="p-2 rounded-lg bg-white border border-gray-200 hover:bg-gray-50 disabled:opacity-30 disabled:cursor-not-allowed cursor-pointer text-gray-700"
                  >
                    <ArrowUp className="w-4 h-4" />
                  </button>

                  <button
                    type="button"
                    disabled={idx === modulesList.length - 1}
                    onClick={() => moveModuleDown(idx)}
                    title="Move Module Down"
                    className="p-2 rounded-lg bg-white border border-gray-200 hover:bg-gray-50 disabled:opacity-30 disabled:cursor-not-allowed cursor-pointer text-gray-700"
                  >
                    <ArrowDown className="w-4 h-4" />
                  </button>

                  <button
                    type="button"
                    onClick={() => toggleModuleEnabled(mod.id)}
                    className={`px-3 py-1.5 rounded-lg text-xs font-bold cursor-pointer flex items-center gap-1.5 transition-all ${
                      mod.enabled 
                        ? "bg-emerald-100 text-emerald-800 hover:bg-emerald-200" 
                        : "bg-rose-100 text-rose-800 hover:bg-rose-200"
                    }`}
                  >
                    {mod.enabled ? (
                      <>
                        <Eye className="w-3.5 h-3.5" />
                        <span>Visible</span>
                      </>
                    ) : (
                      <>
                        <EyeOff className="w-3.5 h-3.5" />
                        <span>Hidden</span>
                      </>
                    )}
                  </button>
                </div>
              </div>
            ))}
          </div>

          {/* Form field labels customization */}
          <div className="pt-6 border-t border-[#EFEBE4] space-y-4">
            <h4 className="text-xs font-bold uppercase tracking-wider text-[#DF9B28] font-mono flex items-center gap-2">
              <Sliders className="w-4 h-4" />
              Custom Form Field Labels Override
            </h4>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-medium text-gray-700 mb-1">Client Name Field Label</label>
                <input
                  type="text"
                  value={fieldLabels.clientName}
                  onChange={(e) => setFieldLabels({ ...fieldLabels, clientName: e.target.value })}
                  className="w-full text-xs p-2.5 rounded-xl border border-gray-200 focus:outline-none focus:ring-2 focus:ring-[#DF9B28]"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-gray-700 mb-1">Contact / WhatsApp Phone Label</label>
                <input
                  type="text"
                  value={fieldLabels.clientPhone}
                  onChange={(e) => setFieldLabels({ ...fieldLabels, clientPhone: e.target.value })}
                  className="w-full text-xs p-2.5 rounded-xl border border-gray-200 focus:outline-none focus:ring-2 focus:ring-[#DF9B28]"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-gray-700 mb-1">Venue / Event Location Label</label>
                <input
                  type="text"
                  value={fieldLabels.venue}
                  onChange={(e) => setFieldLabels({ ...fieldLabels, venue: e.target.value })}
                  className="w-full text-xs p-2.5 rounded-xl border border-gray-200 focus:outline-none focus:ring-2 focus:ring-[#DF9B28]"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-gray-700 mb-1">Category / Occasion Label</label>
                <input
                  type="text"
                  value={fieldLabels.eventCategory}
                  onChange={(e) => setFieldLabels({ ...fieldLabels, eventCategory: e.target.value })}
                  className="w-full text-xs p-2.5 rounded-xl border border-gray-200 focus:outline-none focus:ring-2 focus:ring-[#DF9B28]"
                />
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Sub-tab: Dynamic Form Builder */}
      {activeSubTab === "formbuilder" && (
        <div className="bg-white rounded-2xl p-6 border border-[#EFEBE4] shadow-xs space-y-6">
          <div className="flex flex-col md:flex-row md:items-center justify-between border-b border-[#EFEBE4] pb-4 gap-4">
            <div>
              <h3 className="text-base font-semibold text-[#2D1F13] flex items-center gap-2">
                <FileSpreadsheet className="w-5 h-5 text-[#DF9B28]" />
                Dynamic Form Builder (Zero-Code Custom Fields)
              </h3>
              <p className="text-xs text-gray-500">Create, edit, reorder, or remove fields for Bookings, Suppliers, CRM, Inventory & Finance modules dynamically.</p>
            </div>
            
            <button
              onClick={() => saveAllSettings({}, "Dynamic Forms updated and saved live!")}
              className="px-4 py-2 bg-[#211308] text-[#DF9B28] text-xs font-bold rounded-xl hover:bg-[#211308]/90 cursor-pointer flex items-center gap-2 shadow-sm self-start md:self-auto"
            >
              <Save className="w-4 h-4" />
              Save All Dynamic Forms
            </button>
          </div>

          {/* Module Form Selector */}
          <div className="flex items-center gap-2 overflow-x-auto pb-2 border-b border-gray-100">
            {(["bookings", "suppliers", "crm", "inventory", "finance"] as const).map(target => (
              <button
                key={target}
                onClick={() => setActiveFormTarget(target)}
                className={`px-4 py-2 rounded-xl text-xs font-bold transition-all cursor-pointer capitalize ${
                  activeFormTarget === target 
                    ? "bg-[#211308] text-[#DF9B28] shadow-sm" 
                    : "bg-gray-100 text-gray-600 hover:bg-gray-200"
                }`}
              >
                {target === "bookings" ? "Sales & Bookings Form" : target === "suppliers" ? "Suppliers / Vendor Form" : target === "crm" ? "CRM Client Lead Form" : target === "inventory" ? "Inventory Item Form" : "Financial Ledger Form"}
              </button>
            ))}
          </div>

          {/* Add New Field Builder Form */}
          <div className="bg-[#FAF8F5] p-4 rounded-xl border border-[#EFEBE4] space-y-4">
            <h4 className="text-xs font-bold text-[#2D1F13] uppercase tracking-wider flex items-center gap-1.5">
              <Plus className="w-4 h-4 text-[#DF9B28]" />
              Add Custom Field to {activeFormTarget.toUpperCase()} Form
            </h4>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
              <div>
                <label className="block text-[11px] font-medium text-gray-700 mb-1">Field Label / Heading</label>
                <input
                  type="text"
                  placeholder="e.g. VIP Groom Contact"
                  value={newFieldLabel}
                  onChange={e => setNewFieldLabel(e.target.value)}
                  className="w-full text-xs p-2 rounded-lg border border-gray-300 bg-white"
                />
              </div>

              <div>
                <label className="block text-[11px] font-medium text-gray-700 mb-1">Field Control Type</label>
                <select
                  value={newFieldType}
                  onChange={e => setNewFieldType(e.target.value as any)}
                  className="w-full text-xs p-2 rounded-lg border border-gray-300 bg-white"
                >
                  <option value="text">Single Line Text</option>
                  <option value="textarea">Multi-line Text (Textarea)</option>
                  <option value="number">Numeric Input</option>
                  <option value="currency">Currency Amount</option>
                  <option value="phone">Phone Number</option>
                  <option value="whatsapp">WhatsApp Number</option>
                  <option value="email">Email Address</option>
                  <option value="address">Postal Address</option>
                  <option value="maps">Google Maps Location Link</option>
                  <option value="date">Date Picker</option>
                  <option value="time">Time Picker</option>
                  <option value="dropdown">Dropdown Selector</option>
                  <option value="multiselect">Multi-select Checkbox List</option>
                  <option value="checkbox">Single Checkbox (Yes/No)</option>
                  <option value="radio">Radio Buttons Option Group</option>
                  <option value="file">File Attachment</option>
                  <option value="image">Image Attachment</option>
                  <option value="pdf">PDF Document Upload</option>
                  <option value="signature">Digital Signature Box</option>
                  <option value="notes">Internal Remarks / Notes</option>
                  <option value="url">Web URL / Link</option>
                </select>
              </div>

              <div>
                <label className="block text-[11px] font-medium text-gray-700 mb-1">Form Section Grouping</label>
                <input
                  type="text"
                  placeholder="e.g. Client Info, Financials"
                  value={newFieldSection}
                  onChange={e => setNewFieldSection(e.target.value)}
                  className="w-full text-xs p-2 rounded-lg border border-gray-300 bg-white"
                />
              </div>

              {(newFieldType === "dropdown" || newFieldType === "radio" || newFieldType === "multiselect") && (
                <div className="md:col-span-2">
                  <label className="block text-[11px] font-medium text-gray-700 mb-1">Dropdown / Options (Comma Separated)</label>
                  <input
                    type="text"
                    placeholder="Option A, Option B, Option C"
                    value={newFieldOptions}
                    onChange={e => setNewFieldOptions(e.target.value)}
                    className="w-full text-xs p-2 rounded-lg border border-gray-300 bg-white"
                  />
                </div>
              )}

              <div>
                <label className="block text-[11px] font-medium text-gray-700 mb-1">Placeholder Hint</label>
                <input
                  type="text"
                  placeholder="e.g. Enter details..."
                  value={newFieldPlaceholder}
                  onChange={e => setNewFieldPlaceholder(e.target.value)}
                  className="w-full text-xs p-2 rounded-lg border border-gray-300 bg-white"
                />
              </div>

              <div className="flex items-end gap-3 pb-1">
                <label className="flex items-center gap-2 text-xs font-semibold text-gray-700 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={newFieldRequired}
                    onChange={e => setNewFieldRequired(e.target.checked)}
                    className="w-4 h-4 rounded text-[#DF9B28] focus:ring-[#DF9B28]"
                  />
                  Mark Field as Mandatory (Required)
                </label>
                <button
                  type="button"
                  onClick={() => {
                    if (!newFieldLabel.trim()) return;
                    const newField: DynamicFormField = {
                      id: `f-${Date.now()}`,
                      name: newFieldLabel.toLowerCase().replace(/[^a-z0-9]/g, "_"),
                      label: newFieldLabel.trim(),
                      type: newFieldType,
                      required: newFieldRequired,
                      section: newFieldSection.trim() || "General",
                      placeholder: newFieldPlaceholder.trim(),
                      options: (newFieldType === "dropdown" || newFieldType === "radio" || newFieldType === "multiselect")
                        ? newFieldOptions.split(",").map(s => s.trim()).filter(Boolean)
                        : undefined
                    };
                    const currentFields = dynamicForms[activeFormTarget] || [];
                    const updated = { ...dynamicForms, [activeFormTarget]: [...currentFields, newField] };
                    setDynamicForms(updated);
                    setNewFieldLabel("");
                    setNewFieldOptions("");
                    setNewFieldPlaceholder("");
                    saveAllSettings({ dynamicForms: updated }, `New custom field "${newFieldLabel}" added to ${activeFormTarget.toUpperCase()} form!`);
                  }}
                  className="px-4 py-2 bg-[#211308] text-[#DF9B28] text-xs font-bold rounded-lg hover:bg-[#211308]/90 cursor-pointer flex items-center gap-1.5 ml-auto"
                >
                  <Plus className="w-4 h-4" />
                  Add Field
                </button>
              </div>
            </div>
          </div>

          {/* Existing Fields List */}
          <div className="space-y-3">
            <h4 className="text-xs font-bold text-gray-500 uppercase tracking-wider font-mono">
              Active Fields in {activeFormTarget.toUpperCase()} Form ({(dynamicForms[activeFormTarget] || []).length})
            </h4>

            {(dynamicForms[activeFormTarget] || []).length === 0 ? (
              <p className="text-xs text-gray-400 italic">No custom dynamic fields added to this form yet.</p>
            ) : (
              <div className="space-y-2">
                {(dynamicForms[activeFormTarget] || []).map((field, idx) => (
                  <div key={field.id} className="flex items-center justify-between p-3 rounded-xl bg-white border border-gray-200 shadow-2xs hover:border-[#DF9B28]">
                    <div className="flex items-center gap-3">
                      <span className="w-6 h-6 rounded bg-[#211308] text-[#DF9B28] text-xs font-mono font-bold flex items-center justify-center">
                        {idx + 1}
                      </span>
                      <div>
                        <div className="flex items-center gap-2">
                          <span className="text-xs font-bold text-[#2D1F13]">{field.label}</span>
                          <span className="px-2 py-0.5 rounded text-[10px] font-mono bg-amber-100 text-amber-900 font-semibold uppercase">
                            {field.type}
                          </span>
                          {field.required && (
                            <span className="px-1.5 py-0.5 rounded text-[10px] font-bold bg-rose-100 text-rose-800">
                              REQUIRED
                            </span>
                          )}
                          <span className="text-[10px] text-gray-400 font-mono">[{field.section}]</span>
                        </div>
                        {field.placeholder && <p className="text-[11px] text-gray-500">Hint: {field.placeholder}</p>}
                        {field.options && field.options.length > 0 && (
                          <p className="text-[11px] text-amber-700">Options: {field.options.join(", ")}</p>
                        )}
                      </div>
                    </div>

                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => {
                          const list = [...(dynamicForms[activeFormTarget] || [])];
                          list[idx].required = !list[idx].required;
                          const updated = { ...dynamicForms, [activeFormTarget]: list };
                          setDynamicForms(updated);
                        }}
                        className={`px-2 py-1 rounded text-[11px] font-semibold cursor-pointer ${
                          field.required ? "bg-rose-100 text-rose-800" : "bg-gray-100 text-gray-600"
                        }`}
                      >
                        {field.required ? "Mandatory" : "Optional"}
                      </button>

                      <button
                        type="button"
                        onClick={() => {
                          const list = (dynamicForms[activeFormTarget] || []).filter(f => f.id !== field.id);
                          const updated = { ...dynamicForms, [activeFormTarget]: list };
                          setDynamicForms(updated);
                          saveAllSettings({ dynamicForms: updated }, `Field "${field.label}" deleted.`);
                        }}
                        className="p-1.5 text-rose-500 hover:text-rose-700 cursor-pointer"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}

      {/* Sub-tab: Booking Workflow Automations */}
      {activeSubTab === "automation" && (
        <div className="bg-white rounded-2xl p-6 border border-[#EFEBE4] shadow-xs space-y-6">
          <div className="flex flex-col md:flex-row md:items-center justify-between border-b border-[#EFEBE4] pb-4 gap-4">
            <div>
              <h3 className="text-base font-semibold text-[#2D1F13] flex items-center gap-2">
                <Workflow className="w-5 h-5 text-[#DF9B28]" />
                Booking Confirmation Automated Workflow Manager
              </h3>
              <p className="text-xs text-gray-500">Configure which system actions trigger automatically when a booking status changes to "CONFIRMED".</p>
            </div>
            
            <button
              onClick={() => saveAllSettings({}, "Booking Workflow Automations saved!")}
              className="px-4 py-2 bg-[#211308] text-[#DF9B28] text-xs font-bold rounded-xl hover:bg-[#211308]/90 cursor-pointer flex items-center gap-2 shadow-sm"
            >
              <Save className="w-4 h-4" />
              Save Automation Rules
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {[
              { key: "autoUpdateCRM", title: "1. Auto-Update CRM Client File", desc: "Increments client total events counter & updates client booking history." },
              { key: "autoReserveInventory", title: "2. Auto-Reserve Inventory Stock", desc: "Locks required item quantities in the warehouse reserve ledger." },
              { key: "autoUpdateStock", title: "3. Auto-Adjust Warehouse Stock Levels", desc: "Deducts physical availability for selected event dates." },
              { key: "autoGenerateDispatch", title: "4. Auto-Generate Dispatch Sheet", desc: "Creates a pending Warehouse Dispatch record with stock checklist." },
              { key: "autoGenerateQuotation", title: "5. Auto-Generate Quotation PDF", desc: "Builds standard PDF contract specifications for client approval." },
              { key: "autoGenerateInvoice", title: "6. Auto-Generate Invoice & Billing", desc: "Generates Tax Invoice & ledger balance record automatically." },
              { key: "autoUpdateFinanceLedger", title: "7. Auto-Update Financial Ledger", desc: "Posts advance payments into master accounting ledger as INCOME." },
              { key: "autoUpdateClientHistory", title: "8. Auto-Sync Operational Timeline", desc: "Populates live operations timeline & staff task assignments." },
              { key: "autoSendNotifications", title: "9. Auto-Dispatch Alerts & Push Notifications", desc: "Notifies event managers, dispatch team & accountants live." }
            ].map(item => (
              <div key={item.key} className="p-4 rounded-xl border border-gray-200 bg-white flex items-start justify-between gap-3 hover:border-[#DF9B28]">
                <div className="space-y-1">
                  <h4 className="text-xs font-bold text-[#2D1F13]">{item.title}</h4>
                  <p className="text-[11px] text-gray-500">{item.desc}</p>
                </div>
                <input
                  type="checkbox"
                  checked={(bookingWorkflow as any)[item.key]}
                  onChange={e => setBookingWorkflow({ ...bookingWorkflow, [item.key]: e.target.checked })}
                  className="w-5 h-5 rounded text-[#DF9B28] focus:ring-[#DF9B28] cursor-pointer mt-0.5"
                />
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Sub-tab: PDF Template Builder */}
      {activeSubTab === "pdf" && (
        <div className="bg-white rounded-2xl p-6 border border-[#EFEBE4] shadow-xs space-y-6">
          <div className="flex flex-col md:flex-row md:items-center justify-between border-b border-[#EFEBE4] pb-4 gap-4">
            <div>
              <h3 className="text-base font-semibold text-[#2D1F13] flex items-center gap-2">
                <FileText className="w-5 h-5 text-[#DF9B28]" />
                PDF Template Builder (Quotations, Invoices & Contracts)
              </h3>
              <p className="text-xs text-gray-500">Customize document headers, footers, watermarks, stamps, QR codes, signature blocks, colors & fonts.</p>
            </div>
            
            <button
              onClick={() => saveAllSettings({}, "PDF Template parameters saved!")}
              className="px-4 py-2 bg-[#211308] text-[#DF9B28] text-xs font-bold rounded-xl hover:bg-[#211308]/90 cursor-pointer flex items-center gap-2 shadow-sm"
            >
              <Save className="w-4 h-4" />
              Save PDF Design
            </button>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <div className="space-y-4">
              <div>
                <label className="block text-xs font-medium text-gray-700 mb-1">Contract Header Title</label>
                <input
                  type="text"
                  value={pdfTemplate.headerText}
                  onChange={e => setPdfTemplate({ ...pdfTemplate, headerText: e.target.value })}
                  className="w-full text-xs p-2.5 rounded-xl border border-gray-200"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-gray-700 mb-1">Contract Footer Note</label>
                <input
                  type="text"
                  value={pdfTemplate.footerText}
                  onChange={e => setPdfTemplate({ ...pdfTemplate, footerText: e.target.value })}
                  className="w-full text-xs p-2.5 rounded-xl border border-gray-200"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-gray-700 mb-1">Background Watermark Text</label>
                <input
                  type="text"
                  value={pdfTemplate.watermarkText}
                  onChange={e => setPdfTemplate({ ...pdfTemplate, watermarkText: e.target.value })}
                  className="w-full text-xs p-2.5 rounded-xl border border-gray-200 font-mono"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-gray-700 mb-1">Terms & Conditions Text</label>
                <textarea
                  rows={4}
                  value={pdfTemplate.termsAndConditions}
                  onChange={e => setPdfTemplate({ ...pdfTemplate, termsAndConditions: e.target.value })}
                  className="w-full text-xs p-2.5 rounded-xl border border-gray-200"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <label className="flex items-center gap-2 text-xs font-medium text-gray-700 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={pdfTemplate.showStamp}
                    onChange={e => setPdfTemplate({ ...pdfTemplate, showStamp: e.target.checked })}
                    className="w-4 h-4 rounded text-[#DF9B28]"
                  />
                  Show Official Stamp
                </label>

                <label className="flex items-center gap-2 text-xs font-medium text-gray-700 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={pdfTemplate.showSignatureBlock}
                    onChange={e => setPdfTemplate({ ...pdfTemplate, showSignatureBlock: e.target.checked })}
                    className="w-4 h-4 rounded text-[#DF9B28]"
                  />
                  Show Signatures Block
                </label>

                <label className="flex items-center gap-2 text-xs font-medium text-gray-700 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={pdfTemplate.showQRCode}
                    onChange={e => setPdfTemplate({ ...pdfTemplate, showQRCode: e.target.checked })}
                    className="w-4 h-4 rounded text-[#DF9B28]"
                  />
                  Show QR Verification Code
                </label>

                <label className="flex items-center gap-2 text-xs font-medium text-gray-700 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={pdfTemplate.showBarcode}
                    onChange={e => setPdfTemplate({ ...pdfTemplate, showBarcode: e.target.checked })}
                    className="w-4 h-4 rounded text-[#DF9B28]"
                  />
                  Show Contract Barcode
                </label>
              </div>
            </div>

            {/* PDF Live Sample Card */}
            <div className="bg-[#FAF8F5] p-6 rounded-2xl border border-[#EFEBE4] space-y-4">
              <h4 className="text-xs font-bold text-gray-500 uppercase tracking-wider font-mono">PDF Document Live Preview</h4>
              <div className="bg-white p-6 rounded-xl border border-gray-300 shadow-xs space-y-4 text-xs">
                <div className="border-b border-gray-200 pb-3 flex justify-between items-start">
                  <div>
                    <h2 className="font-bold text-[#211308] text-sm">{branding.companyName}</h2>
                    <p className="text-[10px] text-gray-400 font-mono">{pdfTemplate.headerText}</p>
                  </div>
                  {pdfTemplate.showStamp && (
                    <span className="px-2 py-1 border-2 border-emerald-600 text-emerald-700 font-bold text-[9px] rounded uppercase rotate-[-6deg]">
                      CONFIRMED STAMP
                    </span>
                  )}
                </div>

                <div className="p-3 bg-amber-50/40 rounded border border-amber-200 text-[11px] text-amber-900 font-mono">
                  WATERMARK PREVIEW: {pdfTemplate.watermarkText}
                </div>

                <div className="space-y-1 text-[11px]">
                  <p className="font-semibold text-gray-700">Terms & Conditions:</p>
                  <p className="text-gray-500 whitespace-pre-line text-[10px]">{pdfTemplate.termsAndConditions}</p>
                </div>

                <div className="border-t border-gray-200 pt-3 flex justify-between items-center text-[10px] text-gray-400">
                  <p>{pdfTemplate.footerText}</p>
                  {pdfTemplate.showQRCode && <span className="font-mono bg-gray-100 px-2 py-1 rounded">QR-CODE</span>}
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Sub-tab: Dashboard Builder */}
      {activeSubTab === "dashboardbuilder" && (
        <div className="bg-white rounded-2xl p-6 border border-[#EFEBE4] shadow-xs space-y-6">
          <div className="flex flex-col md:flex-row md:items-center justify-between border-b border-[#EFEBE4] pb-4 gap-4">
            <div>
              <h3 className="text-base font-semibold text-[#2D1F13] flex items-center gap-2">
                <LayoutGrid className="w-5 h-5 text-[#DF9B28]" />
                Dashboard Builder & Widget Controller
              </h3>
              <p className="text-xs text-gray-500">Reorder, enable/disable, rename, or resize executive dashboard widgets live.</p>
            </div>
            
            <button
              onClick={() => saveAllSettings({}, "Dashboard widgets updated!")}
              className="px-4 py-2 bg-[#211308] text-[#DF9B28] text-xs font-bold rounded-xl hover:bg-[#211308]/90 cursor-pointer flex items-center gap-2 shadow-sm"
            >
              <Save className="w-4 h-4" />
              Save Dashboard Layout
            </button>
          </div>

          <div className="space-y-3">
            {dashboardWidgets.map((w, idx) => (
              <div key={w.id} className="p-3 rounded-xl border border-gray-200 bg-white flex items-center justify-between gap-4">
                <div className="flex items-center gap-3 flex-1">
                  <span className="w-6 h-6 rounded bg-[#211308] text-[#DF9B28] text-xs font-mono font-bold flex items-center justify-center">
                    {idx + 1}
                  </span>
                  <input
                    type="text"
                    value={w.title}
                    onChange={e => {
                      const updated = [...dashboardWidgets];
                      updated[idx].title = e.target.value;
                      setDashboardWidgets(updated);
                    }}
                    className="text-xs font-bold text-[#2D1F13] p-1.5 rounded border border-gray-200 focus:ring-1 focus:ring-[#DF9B28] max-w-xs w-full"
                  />
                  <span className="text-[10px] font-mono text-gray-400 uppercase">Size: {w.size}</span>
                </div>

                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    disabled={idx === 0}
                    onClick={() => {
                      const updated = [...dashboardWidgets];
                      const temp = updated[idx - 1];
                      updated[idx - 1] = updated[idx];
                      updated[idx] = temp;
                      setDashboardWidgets(updated);
                    }}
                    className="p-1.5 rounded border border-gray-200 text-gray-600 hover:bg-gray-50 disabled:opacity-30"
                  >
                    <ArrowUp className="w-3.5 h-3.5" />
                  </button>

                  <button
                    type="button"
                    disabled={idx === dashboardWidgets.length - 1}
                    onClick={() => {
                      const updated = [...dashboardWidgets];
                      const temp = updated[idx + 1];
                      updated[idx + 1] = updated[idx];
                      updated[idx] = temp;
                      setDashboardWidgets(updated);
                    }}
                    className="p-1.5 rounded border border-gray-200 text-gray-600 hover:bg-gray-50 disabled:opacity-30"
                  >
                    <ArrowDown className="w-3.5 h-3.5" />
                  </button>

                  <button
                    type="button"
                    onClick={() => {
                      const updated = [...dashboardWidgets];
                      updated[idx].enabled = !updated[idx].enabled;
                      setDashboardWidgets(updated);
                    }}
                    className={`px-3 py-1 rounded text-xs font-bold cursor-pointer ${
                      w.enabled ? "bg-emerald-100 text-emerald-800" : "bg-rose-100 text-rose-800"
                    }`}
                  >
                    {w.enabled ? "Enabled" : "Disabled"}
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Sub-tab: Themes & Custom Color Palette */}
      {activeSubTab === "themes" && (
        <div className="bg-white rounded-2xl p-6 border border-[#EFEBE4] shadow-xs space-y-6">
          <div className="flex flex-col md:flex-row md:items-center justify-between border-b border-[#EFEBE4] pb-4 gap-4">
            <div>
              <h3 className="text-base font-semibold text-[#2D1F13] flex items-center gap-2">
                <Palette className="w-5 h-5 text-[#DF9B28]" />
                Theme Manager & Dynamic Color Palette Builder
              </h3>
              <p className="text-xs text-gray-500">Select preset color themes or craft custom brand colors, shadows, and border radii.</p>
            </div>
            
            <button
              onClick={() => saveAllSettings({}, "Theme and color palette saved globally!")}
              className="px-4 py-2 bg-[#211308] text-[#DF9B28] text-xs font-bold rounded-xl hover:bg-[#211308]/90 cursor-pointer flex items-center gap-2 shadow-sm"
            >
              <Save className="w-4 h-4" />
              Save Theme Config
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div>
              <label className="block text-xs font-medium text-gray-700 mb-1">Theme Preset</label>
              <select
                value={themeConfig.activeTheme}
                onChange={e => setThemeConfig({ ...themeConfig, activeTheme: e.target.value as any })}
                className="w-full text-xs p-2.5 rounded-xl border border-gray-200"
              >
                <option value="light">Warm Royal Gold & Cream (Default)</option>
                <option value="dark">Midnight Luxury Dark</option>
                <option value="corporate">Corporate Navy Blue</option>
                <option value="emerald">Emerald Forest & Gold</option>
                <option value="minimal">Minimalist Monochrome</option>
                <option value="custom">Custom Theme</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-medium text-gray-700 mb-1">Primary Accent Color (Hex)</label>
              <div className="flex gap-2">
                <input
                  type="color"
                  value={themeConfig.primaryColor}
                  onChange={e => setThemeConfig({ ...themeConfig, primaryColor: e.target.value })}
                  className="w-9 h-9 rounded cursor-pointer border-0"
                />
                <input
                  type="text"
                  value={themeConfig.primaryColor}
                  onChange={e => setThemeConfig({ ...themeConfig, primaryColor: e.target.value })}
                  className="w-full text-xs p-2 rounded-lg border border-gray-200 font-mono"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-medium text-gray-700 mb-1">Header & Dark Accent Color</label>
              <div className="flex gap-2">
                <input
                  type="color"
                  value={themeConfig.headerColor}
                  onChange={e => setThemeConfig({ ...themeConfig, headerColor: e.target.value })}
                  className="w-9 h-9 rounded cursor-pointer border-0"
                />
                <input
                  type="text"
                  value={themeConfig.headerColor}
                  onChange={e => setThemeConfig({ ...themeConfig, headerColor: e.target.value })}
                  className="w-full text-xs p-2 rounded-lg border border-gray-200 font-mono"
                />
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Sub-tab: Inventory Settings */}
      {activeSubTab === "inventoryconfig" && (
        <div className="bg-white rounded-2xl p-6 border border-[#EFEBE4] shadow-xs space-y-6">
          <div className="flex flex-col md:flex-row md:items-center justify-between border-b border-[#EFEBE4] pb-4 gap-4">
            <div>
              <h3 className="text-base font-semibold text-[#2D1F13] flex items-center gap-2">
                <Layers className="w-5 h-5 text-[#DF9B28]" />
                Warehouse Stock & Inventory Tracking Configuration
              </h3>
              <p className="text-xs text-gray-500">Configure item identification code formats (QR, Barcode, SKU), upload sizes, and photo galleries.</p>
            </div>
            
            <button
              onClick={() => saveAllSettings({}, "Inventory configuration updated!")}
              className="px-4 py-2 bg-[#211308] text-[#DF9B28] text-xs font-bold rounded-xl hover:bg-[#211308]/90 cursor-pointer flex items-center gap-2 shadow-sm"
            >
              <Save className="w-4 h-4" />
              Save Inventory Settings
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-medium text-gray-700 mb-1">Item Identification Code System</label>
              <select
                value={inventoryConfig.codeType}
                onChange={e => setInventoryConfig({ ...inventoryConfig, codeType: e.target.value as any })}
                className="w-full text-xs p-2.5 rounded-xl border border-gray-200"
              >
                <option value="SKU">Standard SKU Code (e.g. TF-CHR-001)</option>
                <option value="QR">Dynamic QR Code Generation</option>
                <option value="BARCODE">Barcode (EAN-13 / Code128)</option>
                <option value="ASSET_CODE">Fixed Asset Tag Code</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-medium text-gray-700 mb-1">Max Image Upload File Size Limit</label>
              <select
                value={inventoryConfig.maxUploadSizeMB}
                onChange={e => setInventoryConfig({ ...inventoryConfig, maxUploadSizeMB: Number(e.target.value) })}
                className="w-full text-xs p-2.5 rounded-xl border border-gray-200"
              >
                <option value={5}>5 MB per File</option>
                <option value={20}>20 MB per File (Recommended)</option>
                <option value={50}>50 MB per File</option>
                <option value={100}>100 MB per File</option>
              </select>
            </div>

            <div className="flex items-center gap-2 pt-2">
              <input
                type="checkbox"
                checked={inventoryConfig.allowMultipleImages}
                onChange={e => setInventoryConfig({ ...inventoryConfig, allowMultipleImages: e.target.checked })}
                className="w-4 h-4 rounded text-[#DF9B28]"
              />
              <span className="text-xs font-semibold text-gray-700">Allow Multiple Photo Uploads per Inventory Item</span>
            </div>
          </div>
        </div>
      )}

      {/* Sub-tab: Text Overrides Dictionary */}
      {activeSubTab === "textoverrides" && (
        <div className="bg-white rounded-2xl p-6 border border-[#EFEBE4] shadow-xs space-y-6">
          <div className="flex flex-col md:flex-row md:items-center justify-between border-b border-[#EFEBE4] pb-4 gap-4">
            <div>
              <h3 className="text-base font-semibold text-[#2D1F13] flex items-center gap-2">
                <Edit3 className="w-5 h-5 text-[#DF9B28]" />
                System Text & Label Renaming Dictionary
              </h3>
              <p className="text-xs text-gray-500">Rename any menu title, button label, table header, or UI message globally across the system.</p>
            </div>
            
            <button
              onClick={() => saveAllSettings({}, "Global text overrides saved live!")}
              className="px-4 py-2 bg-[#211308] text-[#DF9B28] text-xs font-bold rounded-xl hover:bg-[#211308]/90 cursor-pointer flex items-center gap-2 shadow-sm"
            >
              <Save className="w-4 h-4" />
              Save Text Overrides
            </button>
          </div>

          <div className="bg-[#FAF8F5] p-4 rounded-xl border border-[#EFEBE4] space-y-3">
            <h4 className="text-xs font-bold text-[#2D1F13] uppercase font-mono">Add Custom Text Mapping Override</h4>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
              <input
                type="text"
                placeholder="Original System Text (e.g. Warehouse Dispatch)"
                value={newOverrideKey}
                onChange={e => setNewOverrideKey(e.target.value)}
                className="text-xs p-2 rounded-lg border border-gray-300 bg-white"
              />
              <input
                type="text"
                placeholder="New Client Text (e.g. Dispatch & Delivery)"
                value={newOverrideVal}
                onChange={e => setNewOverrideVal(e.target.value)}
                className="text-xs p-2 rounded-lg border border-gray-300 bg-white"
              />
              <button
                type="button"
                onClick={() => {
                  if (!newOverrideKey.trim() || !newOverrideVal.trim()) return;
                  const updated = { ...textOverrides, [newOverrideKey.trim()]: newOverrideVal.trim() };
                  setTextOverrides(updated);
                  setNewOverrideKey("");
                  setNewOverrideVal("");
                  saveAllSettings({ textOverrides: updated }, `Text mapping "${newOverrideKey}" -> "${newOverrideVal}" added!`);
                }}
                className="px-4 py-2 bg-[#211308] text-[#DF9B28] text-xs font-bold rounded-lg hover:bg-[#211308]/90 cursor-pointer flex items-center gap-1.5 justify-center"
              >
                <Plus className="w-4 h-4" />
                Add Mapping
              </button>
            </div>
          </div>

          <div className="space-y-2">
            <h4 className="text-xs font-bold text-gray-500 uppercase font-mono">Active Mappings ({Object.keys(textOverrides).length})</h4>
            {Object.entries(textOverrides).map(([k, v]) => (
              <div key={k} className="flex items-center justify-between p-3 rounded-xl bg-white border border-gray-200 text-xs">
                <div className="flex items-center gap-2 font-mono">
                  <span className="text-gray-500">{k}</span>
                  <span className="text-amber-600 font-bold">➔</span>
                  <span className="text-[#2D1F13] font-bold">{v}</span>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    const copy = { ...textOverrides };
                    delete copy[k];
                    setTextOverrides(copy);
                    saveAllSettings({ textOverrides: copy }, `Mapping for "${k}" removed.`);
                  }}
                  className="text-rose-500 hover:text-rose-700 cursor-pointer"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Sub-tab: Dev Password & Security Settings */}
      {activeSubTab === "security" && (
        <div className="bg-white rounded-2xl p-6 border border-[#EFEBE4] shadow-xs space-y-6">
          <div className="border-b border-[#EFEBE4] pb-4">
            <h3 className="text-base font-semibold text-[#2D1F13] flex items-center gap-2">
              <Key className="w-5 h-5 text-[#DF9B28]" />
              Developer Security & Master Access Control
            </h3>
            <p className="text-xs text-gray-500">Configure master developer password (default: <code className="font-mono text-amber-700 font-bold">Abbasi@53900</code>) and authentication security parameters.</p>
          </div>

          <div className="space-y-4 max-w-lg">
            <div className="p-4 rounded-xl bg-amber-50/50 border border-amber-200/60 text-xs text-amber-900 flex items-start gap-3">
              <ShieldCheck className="w-5 h-5 text-[#DF9B28] flex-shrink-0 mt-0.5" />
              <div>
                <p className="font-bold">Master Developer Mode Authorization</p>
                <p className="mt-1 text-amber-800/80">
                  Developer Mode provides unrestricted root control over the entire system schema, permissions, module positioning, branding, and server configurations.
                </p>
              </div>
            </div>

            <div>
              <label className="block text-xs font-medium text-gray-700 mb-1">Master Developer Mode Password</label>
              <div className="relative">
                <input
                  type={showDevPassword ? "text" : "password"}
                  value={devPassword}
                  onChange={(e) => setDevPassword(e.target.value)}
                  className="w-full text-xs p-2.5 pr-10 rounded-xl border border-gray-200 focus:outline-none focus:ring-2 focus:ring-[#DF9B28] font-mono font-bold"
                />
                <button
                  type="button"
                  onClick={() => setShowDevPassword(!showDevPassword)}
                  className="absolute right-3 top-2.5 text-gray-400 hover:text-gray-600 cursor-pointer"
                >
                  {showDevPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
              <p className="text-[10px] text-gray-400 mt-1">
                Environment default: <code className="text-[#2D1F13] font-bold">Abbasi@53900</code>. You can change this code at any time.
              </p>
            </div>

            <button
              type="button"
              onClick={handleSaveDevPassword}
              className="px-5 py-2.5 bg-[#211308] text-[#DF9B28] text-xs font-bold rounded-xl hover:bg-[#211308]/90 transition-all cursor-pointer flex items-center gap-2 shadow-sm"
            >
              <Save className="w-4 h-4" />
              Update Master Developer Password
            </button>
          </div>
        </div>
      )}

      {/* Sub-tab 2: Role-Based Access Control Matrix */}
      {activeSubTab === "rbac" && (
        <div className="bg-white rounded-2xl p-6 border border-[#EFEBE4] shadow-xs space-y-6">
          <div className="border-b border-[#EFEBE4] pb-4">
            <h3 className="text-base font-semibold text-[#2D1F13] flex items-center gap-2">
              <ShieldCheck className="w-5 h-5 text-[#DF9B28]" />
              Role-Based Access Control (RBAC) Permission Matrix
            </h3>
            <p className="text-xs text-gray-500">Toggle module access per system role. Changes enforce strict frontend and backend route permissions.</p>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs border-collapse">
              <thead>
                <tr className="bg-[#211308] text-white">
                  <th className="p-3 font-semibold rounded-tl-xl">System Role</th>
                  {rbacModulesList.map(mod => (
                    <th key={mod} className="p-3 font-semibold text-center">{mod}</th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-[#EFEBE4]">
                {rolesList.map(role => (
                  <tr key={role} className="hover:bg-amber-50/40 transition-colors">
                    <td className="p-3 font-bold text-[#2D1F13] flex items-center gap-2">
                      <Users className="w-4 h-4 text-[#DF9B28]" />
                      {role.replace("_", " ")}
                    </td>
                    {rbacModulesList.map(mod => {
                      const isChecked = permissionMatrix[role]?.[mod] ?? false;
                      const isDeveloper = role === "DEVELOPER";
                      return (
                        <td key={mod} className="p-3 text-center">
                          <input
                            type="checkbox"
                            disabled={isDeveloper}
                            checked={isChecked}
                            onChange={() => togglePermission(role, mod)}
                            className="w-4 h-4 accent-[#DF9B28] cursor-pointer rounded"
                          />
                        </td>
                      );
                    })}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <div className="flex justify-between items-center pt-2">
            <span className="text-xs text-gray-500 flex items-center gap-1.5">
              <Lock className="w-3.5 h-3.5 text-amber-600" />
              DEVELOPER role permissions are permanently unlocked & super-authorized for system management.
            </span>
            <button
              onClick={() => onTriggerToast("Role permissions saved.")}
              className="px-5 py-2.5 bg-[#211308] text-[#DF9B28] text-xs font-bold rounded-xl hover:bg-[#211308]/90 transition-all cursor-pointer flex items-center gap-2 shadow-sm"
            >
              <Save className="w-4 h-4" />
              Update Permission Matrix
            </button>
          </div>
        </div>
      )}

      {/* Sub-tab 3: Custom Dropdowns & Categories */}
      {activeSubTab === "dropdowns" && (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {/* Event Categories */}
          <div className="bg-white rounded-2xl p-5 border border-[#EFEBE4] shadow-xs space-y-4">
            <h3 className="text-sm font-semibold text-[#2D1F13]">Pakistani Event Categories</h3>
            <div className="flex gap-2">
              <input
                type="text"
                placeholder="New category..."
                value={newCategoryInput}
                onChange={e => setNewCategoryInput(e.target.value)}
                className="flex-1 text-xs p-2 rounded-xl border border-gray-200 focus:outline-none focus:ring-2 focus:ring-[#DF9B28]"
              />
              <button
                onClick={handleAddCategory}
                className="px-3 py-2 bg-[#211308] text-white text-xs font-medium rounded-xl hover:bg-[#211308]/90 cursor-pointer"
              >
                <Plus className="w-4 h-4" />
              </button>
            </div>

            <div className="space-y-1.5 max-h-60 overflow-y-auto">
              {eventCategories.map(cat => (
                <div key={cat} className="flex items-center justify-between p-2 rounded-xl bg-[#FAF8F5] border border-gray-100 text-xs">
                  <span className="font-medium text-[#2D1F13]">{cat}</span>
                  <button onClick={() => handleRemoveCategory(cat)} className="text-rose-500 hover:text-rose-700 cursor-pointer">
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              ))}
            </div>
          </div>

          {/* Cities */}
          <div className="bg-white rounded-2xl p-5 border border-[#EFEBE4] shadow-xs space-y-4">
            <h3 className="text-sm font-semibold text-[#2D1F13]">Supported Cities / Operational Hubs</h3>
            <div className="flex gap-2">
              <input
                type="text"
                placeholder="New city..."
                value={newCityInput}
                onChange={e => setNewCityInput(e.target.value)}
                className="flex-1 text-xs p-2 rounded-xl border border-gray-200 focus:outline-none focus:ring-2 focus:ring-[#DF9B28]"
              />
              <button
                onClick={handleAddCity}
                className="px-3 py-2 bg-[#211308] text-white text-xs font-medium rounded-xl hover:bg-[#211308]/90 cursor-pointer"
              >
                <Plus className="w-4 h-4" />
              </button>
            </div>

            <div className="space-y-1.5 max-h-60 overflow-y-auto">
              {citiesList.map(city => (
                <div key={city} className="flex items-center justify-between p-2 rounded-xl bg-[#FAF8F5] border border-gray-100 text-xs">
                  <span className="font-medium text-[#2D1F13]">{city}</span>
                  <button onClick={() => handleRemoveCity(city)} className="text-rose-500 hover:text-rose-700 cursor-pointer">
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              ))}
            </div>
          </div>

          {/* Payment Methods */}
          <div className="bg-white rounded-2xl p-5 border border-[#EFEBE4] shadow-xs space-y-4">
            <h3 className="text-sm font-semibold text-[#2D1F13]">Payment Gateways & Methods</h3>
            <div className="flex gap-2">
              <input
                type="text"
                placeholder="New payment method..."
                value={newPaymentInput}
                onChange={e => setNewPaymentInput(e.target.value)}
                className="flex-1 text-xs p-2 rounded-xl border border-gray-200 focus:outline-none focus:ring-2 focus:ring-[#DF9B28]"
              />
              <button
                onClick={() => {
                  if (newPaymentInput.trim() && !paymentMethods.includes(newPaymentInput.trim())) {
                    setPaymentMethods([...paymentMethods, newPaymentInput.trim()]);
                    setNewPaymentInput("");
                    onTriggerToast("Payment method added.");
                  }
                }}
                className="px-3 py-2 bg-[#211308] text-white text-xs font-medium rounded-xl hover:bg-[#211308]/90 cursor-pointer"
              >
                <Plus className="w-4 h-4" />
              </button>
            </div>

            <div className="space-y-1.5 max-h-60 overflow-y-auto">
              {paymentMethods.map(pm => (
                <div key={pm} className="flex items-center justify-between p-2 rounded-xl bg-[#FAF8F5] border border-gray-100 text-xs">
                  <span className="font-medium text-[#2D1F13]">{pm}</span>
                  <button onClick={() => setPaymentMethods(paymentMethods.filter(p => p !== pm))} className="text-rose-500 hover:text-rose-700 cursor-pointer">
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Sub-tab 4: Audit Logs */}
      {activeSubTab === "audit" && (
        <div className="bg-white rounded-2xl p-6 border border-[#EFEBE4] shadow-xs space-y-4">
          <div className="flex items-center justify-between border-b border-[#EFEBE4] pb-4">
            <div>
              <h3 className="text-base font-semibold text-[#2D1F13] flex items-center gap-2">
                <FileText className="w-5 h-5 text-[#DF9B28]" />
                System Security & Activity Audit Trail
              </h3>
              <p className="text-xs text-gray-500">Immutable ledger logging user logins, booking changes, stock reservations & payouts.</p>
            </div>
            <button
              onClick={() => onTriggerToast("Audit logs synced.", "info")}
              className="px-3 py-1.5 text-xs bg-[#211308]/5 text-[#2D1F13] font-semibold rounded-lg hover:bg-[#211308]/10 cursor-pointer flex items-center gap-1.5"
            >
              <RefreshCw className="w-3.5 h-3.5" />
              Refresh Logs
            </button>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="bg-[#FAF8F5] text-gray-500 border-b border-[#EFEBE4]">
                  <th className="p-3">Timestamp</th>
                  <th className="p-3">Operator</th>
                  <th className="p-3">Role</th>
                  <th className="p-3">Action</th>
                  <th className="p-3">Module</th>
                  <th className="p-3">Details</th>
                  <th className="p-3 text-right">IP Address</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#EFEBE4]">
                {auditLogs.map(log => (
                  <tr key={log.id} className="hover:bg-amber-50/20">
                    <td className="p-3 text-gray-500 font-mono whitespace-nowrap">{log.timestamp}</td>
                    <td className="p-3 font-semibold text-[#2D1F13]">{log.user}</td>
                    <td className="p-3 text-gray-600"><span className="px-2 py-0.5 rounded bg-amber-100 text-amber-900 font-semibold">{log.role}</span></td>
                    <td className="p-3 font-bold text-[#DF9B28]">{log.action}</td>
                    <td className="p-3 text-gray-700">{log.module}</td>
                    <td className="p-3 text-gray-600 max-w-xs truncate">{log.details}</td>
                    <td className="p-3 text-right font-mono text-gray-400">{log.ipAddress}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Sub-tab 5: Backup & Hostinger Production Guide */}
      {activeSubTab === "backup" && (
        <div className="space-y-6">
          <div className="bg-white rounded-2xl p-6 border border-[#EFEBE4] shadow-xs space-y-4">
            <h3 className="text-base font-semibold text-[#2D1F13] flex items-center gap-2">
              <Database className="w-5 h-5 text-[#DF9B28]" />
              Database Export & Backup Controls
            </h3>
            <p className="text-xs text-gray-500">Download a full JSON snapshot of all bookings, clients, inventory, financial ledgers, and staff records.</p>
            
            <div className="flex gap-4 pt-2">
              <button
                onClick={handleExportDatabase}
                className="px-5 py-2.5 bg-[#211308] text-[#DF9B28] text-xs font-bold rounded-xl hover:bg-[#211308]/90 transition-all cursor-pointer flex items-center gap-2 shadow-sm"
              >
                <Download className="w-4 h-4" />
                Export Complete System Snapshot (JSON)
              </button>
            </div>
          </div>

          <div className="bg-white rounded-2xl p-6 border border-[#EFEBE4] shadow-xs space-y-4">
            <h3 className="text-base font-semibold text-[#2D1F13] flex items-center gap-2">
              <Globe className="w-5 h-5 text-emerald-600" />
              Hostinger / cPanel Production Deployment Guide
            </h3>
            <p className="text-xs text-gray-500">Step-by-step instructions for deploying this standalone Express + React full-stack ERP on Hostinger VPS or Node.js hosting.</p>

            <div className="space-y-3 bg-[#FAF8F5] p-4 rounded-xl border border-[#EFEBE4] text-xs font-mono text-gray-800">
              <p className="font-bold text-[#2D1F13]">1. Build Production Bundle:</p>
              <code className="block bg-gray-900 text-amber-400 p-3 rounded-lg">npm run build</code>
              <p className="text-gray-600">This creates <code className="text-[#2D1F13]">dist/index.html</code> (Vite React UI) and <code className="text-[#2D1F13]">dist/server.cjs</code> (Self-contained Node.js server).</p>

              <p className="font-bold text-[#2D1F13] pt-2">2. Upload Files to Hostinger VPS / Node App Manager:</p>
              <p className="text-gray-600">Upload <code className="text-[#2D1F13]">dist/</code>, <code className="text-[#2D1F13]">package.json</code>, and <code className="text-[#2D1F13]">data/</code> directory to your Hostinger server root.</p>

              <p className="font-bold text-[#2D1F13] pt-2">3. Set Environment Variables & Start Server:</p>
              <code className="block bg-gray-900 text-emerald-400 p-3 rounded-lg">
                NODE_ENV=production<br />
                PORT=3000<br />
                npm start
              </code>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
