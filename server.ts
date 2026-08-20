import express, { Request, Response } from "express";
import path from "path";
import fs from "fs";
import { createServer as createViteServer } from "vite";

const app = express();
const PORT = 3000;
const DB_FILE = path.join(process.cwd(), "data", "db.json");

// Middleware
app.use(express.json());

// Ensure Database file exists and has seed data
const categoriesList = ["Furniture", "AV Equipment", "Lighting", "Catering", "Decor"];

function getInitialData() {
  const defaultDeveloperPassword = process.env.DEVELOPER_PASSWORD || "Abbasi@53900";

  const systemSettings = {
    appName: "Happenings ERP",
    companyName: "Happenings Events Co. (Pvt) Ltd.",
    logoUrl: "",
    welcomeMessage: "Welcome Admin & Operations Team",
    footerText: "Developed by Atmos Soft Sols Development Team",
    supportEmail: "support@happenings.pk",
    supportPhone: "+92 300 1234567",
    currency: "PKR",
    taxPercentage: 0,
    quotationPrefix: "HP-QT-",
    bookingPrefix: "HP-2026-",
    invoicePrefix: "HP-INV-",
    developerPassword: defaultDeveloperPassword,
    sidebarModules: [
      { id: "dashboard", name: "Dashboard", enabled: true, order: 1, icon: "Sliders" },
      { id: "crm", name: "CRM Directory", enabled: true, order: 2, icon: "Users" },
      { id: "bookings", name: "Sales & Bookings", enabled: true, order: 3, icon: "Calendar" },
      { id: "events", name: "Live Operations", enabled: true, order: 4, icon: "Clock" },
      { id: "inventory", name: "Warehouse Stock", enabled: true, order: 5, icon: "Layers" },
      { id: "dispatch", name: "Dispatch", enabled: true, order: 6, icon: "FileText" },
      { id: "vendors", name: "Sourced Suppliers", enabled: true, order: 7, icon: "Truck" },
      { id: "staff", name: "Human Resources", enabled: true, order: 8, icon: "Users" },
      { id: "finance", name: "Financial Ledger", enabled: true, order: 9, icon: "DollarSign" },
      { id: "credentials", name: "Access Credentials", enabled: true, order: 10, icon: "UserCheck" },
      { id: "developer", name: "System Developer", enabled: true, order: 11, icon: "Sliders" },
      { id: "deployment", name: "Cloud Deployment", enabled: true, order: 12, icon: "Cloud" }
    ],
    fieldLabels: {
      clientName: "Client Full Name",
      clientPhone: "WhatsApp / Contact Phone",
      venue: "Event Venue / Hall Location",
      eventCategory: "Event Category / Occasion",
      setupDate: "Setup Date & Time",
      pickupDate: "Pickup / Teardown Time"
    },
    dynamicForms: {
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
    },
    pdfTemplate: {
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
    },
    bookingWorkflow: {
      autoUpdateCRM: true,
      autoReserveInventory: true,
      autoUpdateStock: true,
      autoGenerateDispatch: true,
      autoGenerateQuotation: true,
      autoGenerateInvoice: true,
      autoUpdateFinanceLedger: true,
      autoUpdateClientHistory: true,
      autoSendNotifications: true
    },
    inventoryConfig: {
      codeType: "SKU",
      requireCode: false,
      maxUploadSizeMB: 20,
      allowMultipleImages: true
    },
    themeConfig: {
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
    },
    dashboardWidgets: [
      { id: "metrics", title: "Executive Metrics", enabled: true, order: 1, size: "full" },
      { id: "calendar", title: "Live Operations Calendar", enabled: true, order: 2, size: "large" },
      { id: "upcoming", title: "Upcoming Events Grid", enabled: true, order: 3, size: "medium" },
      { id: "dispatch", title: "Pending Dispatch Queue", enabled: true, order: 4, size: "medium" },
      { id: "finance", title: "Financial Overview & Ledger", enabled: true, order: 5, size: "medium" },
      { id: "tasks", title: "Daily Operational Tasks", enabled: true, order: 6, size: "small" },
      { id: "announcements", title: "Company Announcements", enabled: true, order: 7, size: "small" },
      { id: "inventory_alerts", title: "Inventory Low Stock Alerts", enabled: true, order: 8, size: "medium" },
      { id: "quick_links", title: "Quick Actions & Shortcuts", enabled: true, order: 9, size: "small" }
    ],
    textOverrides: {},
    eventCategories: [
      "Mehndi", "Barat", "Walima", "Engagement", "Birthday", "Aqeeqah", "Dua-e-Khair", "Corporate", "Conference", "Exhibition", "Others"
    ],
    citiesList: [
      "Lahore", "Karachi", "Islamabad", "Rawalpindi", "Faisalabad", "Multan", "Peshawar", "Quetta", "Sialkot", "Gujranwala"
    ],
    paymentMethods: [
      "Cash", "Bank Transfer", "EasyPaisa", "JazzCash", "Online Transfer", "Cheque"
    ]
  };

  const users = [
    { id: "u-0", name: "Abu Bakar", email: "abbasiy539@gmail.com", password: defaultDeveloperPassword, role: "DEVELOPER", phone: "+92 300 0000000", status: "ACTIVE", profileImage: "https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150", recoveryQuestion: "What is the secret developer code?", recoveryAnswer: "Abbasi53900", recoveryKey: "DEV-KEY-9999" },
    { id: "u-1", name: "Abu Bakar", email: "abbasiy539@gmail.com", password: "password123", role: "ADMIN", phone: "+92 300 1234567", status: "ACTIVE", profileImage: "https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150", recoveryQuestion: "What is your primary school?", recoveryAnswer: "Central School", recoveryKey: "HAPP-SEC-554199" },
    { id: "u-2", name: "David Miller", email: "david@happenings.co", password: "password123", role: "EVENT_MANAGER", phone: "555-0101", status: "ACTIVE", profileImage: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=150", recoveryQuestion: "What was the brand of your first car?", recoveryAnswer: "Honda", recoveryKey: "HAPP-SEC-721499" },
    { id: "u-3", name: "Elena Rostova", email: "elena@happenings.co", password: "password123", role: "ACCOUNTANT", phone: "555-0102", status: "ACTIVE", profileImage: "https://images.unsplash.com/photo-1438761681033-6461ffad8d80?w=150", recoveryQuestion: "What is your mother's maiden name?", recoveryAnswer: "Rostov", recoveryKey: "HAPP-SEC-123456" },
    { id: "u-4", name: "Marcus Chen", email: "marcus@happenings.co", password: "password123", role: "INVENTORY_MANAGER", phone: "555-0103", status: "ACTIVE", profileImage: "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=150", recoveryQuestion: "What city were you born in?", recoveryAnswer: "Singapore", recoveryKey: "HAPP-SEC-987654" }
  ];

  const clients: any[] = [
    { id: "c-101", name: "Usman Chaudhry", email: "usman.chaudhry@gmail.com", phone: "+92 300 8271625", company: "Chaudhry Enterprises", address: "DHA Phase 6, Karachi", totalEvents: 2, createdAt: new Date().toISOString() },
    { id: "c-102", name: "Fatima Khan", email: "fatima.khan@outlook.com", phone: "+92 321 9876543", company: "Khan & Sons", address: "PECHS Block 6, Karachi", totalEvents: 1, createdAt: new Date().toISOString() }
  ];

  const leads: any[] = [
    { id: "ld-201", clientName: "Ayesha Siddiqui", phone: "+92 333 4567890", email: "ayesha.s@gmail.com", eventType: "Wedding Reception (Valima)", targetDate: "2026-11-15", budget: 2500000, status: "QUALIFIED", notes: "Prefers Rose Gold floral theme & stage lighting." },
    { id: "ld-202", clientName: "Zubair Qureshi", phone: "+92 301 2233445", email: "zubair@qureshigroup.pk", eventType: "Corporate Annual Gala", targetDate: "2026-12-05", budget: 4000000, status: "NEW", notes: "Requires 4K LED Screen and sound system setup." }
  ];

  const inventoryItems: any[] = [
    { id: "inv-301", name: "Royal Crystal Chandelier Setup", category: "Lighting", totalQuantity: 10, availableQuantity: 8, rentalRate: 45000, status: "AVAILABLE", imageUrl: "https://images.unsplash.com/photo-1543943394-4ed5a8363146?w=600" },
    { id: "inv-302", name: "Maharani Velvet Stage Sofa (Gold Trim)", category: "Furniture", totalQuantity: 6, availableQuantity: 5, rentalRate: 65000, status: "AVAILABLE", imageUrl: "https://images.unsplash.com/photo-1555041469-a586c61ea9bc?w=600" },
    { id: "inv-303", name: "P1.9 Ultra HD LED Video Wall (16x10 ft)", category: "AV Equipment", totalQuantity: 4, availableQuantity: 3, rentalRate: 180000, status: "AVAILABLE", imageUrl: "https://images.unsplash.com/photo-1516450360452-9312f5e86fc7?w=600" }
  ];

  const bookings: any[] = [
    { id: "bk-1001", clientName: "Usman Chaudhry", eventName: "Chaudhry & Malik Grand Wedding Gala", eventDate: "2026-09-20", venueName: "Marriott Marquee, Karachi", budget: 3500000, advancePaid: 1500000, status: "CONFIRMED", logisticsStatus: "PREPARING", createdAt: new Date().toISOString() }
  ];

  const events: any[] = [
    { id: "ev-501", title: "Chaudhry & Malik Grand Wedding Gala", date: "2026-09-20", clientName: "Usman Chaudhry", venue: "Marriott Marquee, Karachi", status: "PRE_PRODUCTION", checklist: [{ task: "Stage Setup Verification", completed: true }, { task: "AV & Sound Soundcheck", completed: false }] }
  ];

  const quotations: any[] = [
    { id: "q-601", quotationNumber: "QUO-2026-101", clientName: "Fatima Khan", eventTitle: "Khan Family Barat Celebration", totalAmount: 1850000, validUntil: "2026-08-30", status: "SENT", createdAt: new Date().toISOString() }
  ];

  const vendors: any[] = [
    { id: "v-701", name: "Karachi Floral Arts", category: "Floral Decor", contactPerson: "Tariq Mahmood", phone: "+92 300 1112233", balance: 120000 },
    { id: "v-702", name: "Royal Sound & Stage Lights", category: "Audio Visual", contactPerson: "Kamran Malik", phone: "+92 321 4445566", balance: 85000 }
  ];

  const vendorTransactions: any[] = [
    { id: "vt-1", vendorId: "v-701", amount: 120000, date: "2026-08-05", type: "PAYMENT", description: "Advance for stage floral arrangements" }
  ];

  const staff: any[] = [
    { id: "st-1", name: "Abu Bakar", phone: "+92 300 1234567", role: "Developer & Lead Engineer", joiningDate: "2024-01-15", salary: 250000, performanceRating: 5.0 },
    { id: "st-2", name: "Bilal Ahmed", phone: "+92 333 9876543", role: "Lead Stage Manager", joiningDate: "2024-06-01", salary: 95000, performanceRating: 4.8 }
  ];

  const financialTransactions: any[] = [
    { id: "tx-801", txnNumber: "TXN-901", date: "2026-08-01", type: "INCOME", category: "Client Advance", amount: 1500000, description: "Advance payment for Chaudhry Wedding Gala", refNumber: "Bank Deposit Ref #99281" },
    { id: "tx-802", txnNumber: "TXN-902", date: "2026-08-05", type: "EXPENSE", category: "Floral Procurement", amount: 120000, description: "Advance payment to Karachi Floral Arts", refNumber: "Cheque #401928" }
  ];

  const notifications: any[] = [
    { id: "n-1", title: "New Booking Created", message: "Chaudhry & Malik Grand Wedding Gala has been locked in system.", time: "10 mins ago", read: false }
  ];

  return {
    systemSettings,
    users,
    clients,
    leads,
    inventoryItems,
    bookings,
    events,
    quotations,
    vendors,
    vendorTransactions,
    staff,
    financialTransactions,
    notifications
  };
}

// Database helper functions
function loadDB() {
  try {
    if (!fs.existsSync(DB_FILE)) {
      const dir = path.dirname(DB_FILE);
      if (!fs.existsSync(dir)) {
        fs.mkdirSync(dir, { recursive: true });
      }
      const data = getInitialData();
      fs.writeFileSync(DB_FILE, JSON.stringify(data, null, 2));
      return data;
    }
    const raw = fs.readFileSync(DB_FILE, "utf-8");
    const parsed = JSON.parse(raw);
    
    // Auto-migrate old schema users with security challenge values
    let migrated = false;
    if (parsed && parsed.users && Array.isArray(parsed.users)) {
      parsed.users = parsed.users.map((u: any, idx: number) => {
        if (!u.recoveryQuestion) {
          const defaults = [
            { q: "What is your primary school?", a: "Central School", k: "HAPP-SEC-554199" },
            { q: "What was the brand of your first car?", a: "Honda", k: "HAPP-SEC-721499" },
            { q: "What is your mother's maiden name?", a: "Rostov", k: "HAPP-SEC-123456" },
            { q: "What city were you born in?", a: "Singapore", k: "HAPP-SEC-987654" },
            { q: "What is the name of your first pet?", a: "Buddy", k: "HAPP-SEC-555555" }
          ];
          const choice = defaults[idx % defaults.length];
          u.recoveryQuestion = choice.q;
          u.recoveryAnswer = choice.a;
          u.recoveryKey = choice.k;
          migrated = true;
        }
        return u;
      });
      if (migrated) {
        saveDB(parsed);
      }
    }
    return parsed;
  } catch (error) {
    console.error("Error reading database file, returning default data:", error);
    return getInitialData();
  }
}

function saveDB(data: any) {
  try {
    const dir = path.dirname(DB_FILE);
    if (!fs.existsSync(dir)) {
      fs.mkdirSync(dir, { recursive: true });
    }
    fs.writeFileSync(DB_FILE, JSON.stringify(data, null, 2));
  } catch (error) {
    console.error("Error writing database file:", error);
  }
}

// REST API Endpoints

// System Settings API
app.get("/api/settings", (req: Request, res: Response) => {
  const db = loadDB();
  const defaults = getInitialData().systemSettings;
  const current = db.systemSettings || {};
  res.json({ ...defaults, ...current });
});

app.put("/api/settings", (req: Request, res: Response) => {
  const db = loadDB();
  db.systemSettings = { ...(db.systemSettings || {}), ...req.body };
  saveDB(db);
  res.json(db.systemSettings);
});

// User Credentials Directory & Operations
app.get("/api/users", (req: Request, res: Response) => {
  const db = loadDB();
  // Safe mapping to omit sensitive raw passwords for clients if necessary, 
  // but let admin retrieve for full internal ERP management.
  res.json(db.users);
});

app.put("/api/users/:id/credentials", (req: Request, res: Response) => {
  const { id } = req.params;
  const { name, email, phone, role, password, recoveryQuestion, recoveryAnswer, recoveryKey } = req.body;
  const db = loadDB();
  const index = db.users.findIndex((u: any) => u.id === id);
  if (index === -1) return res.status(404).json({ error: "Operator not found" });

  if (name) db.users[index].name = name;
  if (email) db.users[index].email = email;
  if (phone !== undefined) db.users[index].phone = phone;
  if (role) db.users[index].role = role;
  if (password) db.users[index].password = password;
  if (recoveryQuestion) db.users[index].recoveryQuestion = recoveryQuestion;
  if (recoveryAnswer) db.users[index].recoveryAnswer = recoveryAnswer;
  if (recoveryKey) db.users[index].recoveryKey = recoveryKey;

  saveDB(db);
  res.json(db.users[index]);
});

app.delete("/api/users/:id", (req: Request, res: Response) => {
  const { id } = req.params;
  const db = loadDB();
  db.users = db.users.filter((u: any) => u.id !== id);
  saveDB(db);
  res.json({ success: true });
});

// Password recovery wizard endpoints
app.post("/api/auth/forgot", (req: Request, res: Response) => {
  const { email } = req.body;
  const db = loadDB();
  const user = db.users.find((u: any) => u.email?.toLowerCase() === email?.toLowerCase());
  
  if (!user) {
    return res.status(404).json({ error: "No operator account found matching this email address." });
  }

  res.json({
    id: user.id,
    recoveryQuestion: user.recoveryQuestion || "What is your primary school?"
  });
});

app.post("/api/auth/verify-recovery", (req: Request, res: Response) => {
  const { email, answer, recoveryKey } = req.body;
  const db = loadDB();
  const user = db.users.find((u: any) => u.email?.toLowerCase() === email?.toLowerCase());

  if (!user) {
    return res.status(404).json({ error: "No operator found." });
  }

  const answerMatches = answer && user.recoveryAnswer && user.recoveryAnswer.toLowerCase().trim() === answer.toLowerCase().trim();
  const keyMatches = recoveryKey && user.recoveryKey && user.recoveryKey.trim() === recoveryKey.trim();

  if (answerMatches || keyMatches) {
    return res.json({ success: true, userId: user.id });
  }

  res.status(400).json({ error: "Security question answer or emergency bypass key is incorrect." });
});

app.post("/api/auth/reset-password", (req: Request, res: Response) => {
  const { userId, newPassword } = req.body;
  const db = loadDB();
  const index = db.users.findIndex((u: any) => u.id === userId);

  if (index === -1) {
    return res.status(404).json({ error: "No operator found for password reset." });
  }

  db.users[index].password = newPassword;
  saveDB(db);
  res.json({ success: true });
});

// Authentication API
app.post("/api/auth/login", (req: Request, res: Response) => {
  const { email, password } = req.body;
  const db = loadDB();
  const user = db.users.find((u: any) => u.email === email && u.password === password);

  if (!user) {
    return res.status(401).json({ error: "Invalid email or password" });
  }

  // Simulate token creation
  res.json({
    token: `mock-jwt-token-for-${user.id}-${user.role}`,
    user: {
      id: user.id,
      name: user.name,
      email: user.email,
      role: user.role,
      phone: user.phone,
      profileImage: user.profileImage,
      status: user.status
    }
  });
});

app.post("/api/auth/register", (req: Request, res: Response) => {
  const { name, email, password, phone, role } = req.body;
  const db = loadDB();

  if (db.users.some((u: any) => u.email === email)) {
    return res.status(400).json({ error: "Email already exists" });
  }

  const newUser = {
    id: `u-${Date.now()}`,
    name,
    email,
    password,
    phone: phone || "",
    role: role || "STAFF",
    profileImage: "https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=150",
    status: "ACTIVE"
  };

  db.users.push(newUser);
  saveDB(db);

  res.status(201).json({
    token: `mock-jwt-token-for-${newUser.id}-${newUser.role}`,
    user: {
      id: newUser.id,
      name: newUser.name,
      email: newUser.email,
      role: newUser.role,
      phone: newUser.phone,
      profileImage: newUser.profileImage,
      status: newUser.status
    }
  });
});

// Clients API
app.get("/api/clients", (req: Request, res: Response) => {
  const db = loadDB();
  res.json(db.clients);
});

app.post("/api/clients", (req: Request, res: Response) => {
  const db = loadDB();
  const newClient = {
    id: `c-${Date.now()}`,
    ...req.body,
    totalEvents: 0,
    createdAt: new Date().toISOString()
  };
  db.clients.push(newClient);
  saveDB(db);
  res.status(201).json(newClient);
});

app.put("/api/clients/:id", (req: Request, res: Response) => {
  const { id } = req.params;
  const db = loadDB();
  const index = db.clients.findIndex((c: any) => c.id === id);
  if (index === -1) return res.status(404).json({ error: "Client not found" });

  db.clients[index] = { ...db.clients[index], ...req.body };
  saveDB(db);
  res.json(db.clients[index]);
});

app.delete("/api/clients/:id", (req: Request, res: Response) => {
  const { id } = req.params;
  const db = loadDB();
  db.clients = db.clients.filter((c: any) => c.id !== id);
  saveDB(db);
  res.json({ success: true });
});

// Leads CRM API
app.get("/api/leads", (req: Request, res: Response) => {
  const db = loadDB();
  res.json(db.leads);
});

app.post("/api/leads", (req: Request, res: Response) => {
  const db = loadDB();
  const newLead = {
    id: `l-${Date.now()}`,
    ...req.body,
    createdAt: new Date().toISOString()
  };
  db.leads.push(newLead);
  saveDB(db);
  res.status(201).json(newLead);
});

app.put("/api/leads/:id", (req: Request, res: Response) => {
  const { id } = req.params;
  const db = loadDB();
  const index = db.leads.findIndex((l: any) => l.id === id);
  if (index === -1) return res.status(404).json({ error: "Lead not found" });

  db.leads[index] = { ...db.leads[index], ...req.body };
  saveDB(db);
  res.json(db.leads[index]);
});

app.delete("/api/leads/:id", (req: Request, res: Response) => {
  const { id } = req.params;
  const db = loadDB();
  db.leads = db.leads.filter((l: any) => l.id !== id);
  saveDB(db);
  res.json({ success: true });
});

// Quotations API
app.get("/api/quotations", (req: Request, res: Response) => {
  const db = loadDB();
  res.json(db.quotations);
});

app.post("/api/quotations", (req: Request, res: Response) => {
  const db = loadDB();
  const newQuotation = {
    id: `q-${Date.now()}`,
    ...req.body,
    createdAt: new Date().toISOString()
  };
  db.quotations.push(newQuotation);
  saveDB(db);
  res.status(201).json(newQuotation);
});

app.put("/api/quotations/:id", (req: Request, res: Response) => {
  const { id } = req.params;
  const db = loadDB();
  const index = db.quotations.findIndex((q: any) => q.id === id);
  if (index === -1) return res.status(404).json({ error: "Quotation not found" });

  db.quotations[index] = { ...db.quotations[index], ...req.body };
  saveDB(db);
  res.json(db.quotations[index]);
});

// WhatsApp API Abstraction Endpoint (PDF file dispatch)
app.post("/api/whatsapp/send-pdf", (req: Request, res: Response) => {
  const { recipientPhone, documentType, documentTitle, documentId, pdfDataUrl, message } = req.body;
  
  if (!recipientPhone) {
    return res.status(400).json({ error: "Recipient WhatsApp phone number is required." });
  }

  // Simulated backend Cloud API dispatch (to be configured with WhatsApp Business API token)
  const timestamp = new Date().toISOString();
  console.log(`[WHATSAPP PDF DISPATCH] Sent ${documentType} "${documentTitle}" (#${documentId}) to ${recipientPhone} at ${timestamp}`);

  res.json({
    success: true,
    message: `PDF Document "${documentTitle}" successfully dispatched via WhatsApp to ${recipientPhone}.`,
    details: {
      recipient: recipientPhone,
      documentType,
      documentTitle,
      documentId,
      dispatchedAt: timestamp,
      status: "SENT"
    }
  });
});

// Bookings API
app.get("/api/bookings", (req: Request, res: Response) => {
  const db = loadDB();
  res.json(db.bookings);
});

app.post("/api/bookings", (req: Request, res: Response) => {
  const db = loadDB();
  const newBooking = {
    id: `b-${Date.now()}`,
    ...req.body,
    dispatchStatus: req.body.dispatchStatus || "PENDING",
    createdAt: new Date().toISOString()
  };
  db.bookings.push(newBooking);
  saveDB(db);
  res.status(201).json(newBooking);
});

app.put("/api/bookings/:id", (req: Request, res: Response) => {
  const { id } = req.params;
  const { status, dispatchStatus } = req.body;
  const db = loadDB();
  const index = db.bookings.findIndex((b: any) => b.id === id);
  if (index === -1) return res.status(404).json({ error: "Booking not found" });

  const oldStatus = db.bookings[index].status;
  const oldDispatchStatus = db.bookings[index].dispatchStatus;

  db.bookings[index] = { ...db.bookings[index], ...req.body };
  const booking = db.bookings[index];

  // BUSINESS LOGIC: AUTOMATIC QUOTATION GENERATION ON "QUOTATION_SENT"
  if (status === "QUOTATION_SENT" && oldStatus !== "QUOTATION_SENT") {
    const quoteExists = db.quotations.some((q: any) => q.bookingId === id);
    if (!quoteExists) {
      const reserved = booking.reservedItems || [];
      const quoteItems = reserved.length > 0
        ? reserved.map((ri: any) => ({
            description: ri.name,
            quantity: ri.quantity || 1,
            rate: ri.unitPrice || 0,
            total: (ri.quantity || 1) * (ri.unitPrice || 0)
          }))
        : [{ description: booking.eventName || "Event Setup & Execution Scope", quantity: 1, rate: booking.budget || 500000, total: booking.budget || 500000 }];

      const totalAmt = quoteItems.reduce((acc: number, item: any) => acc + (item.total || 0), 0) || (booking.budget || 500000);

      const newQuotation = {
        id: `q-${Date.now()}`,
        bookingId: id,
        quotationNumber: `HP-QT-${Date.now().toString().slice(-4)}`,
        clientId: booking.clientId || "",
        clientName: booking.clientName || "Client",
        eventTitle: booking.eventName || "Event Proposal",
        totalAmount: totalAmt,
        finalAmount: totalAmt,
        discount: 0,
        validUntil: new Date(Date.now() + 15 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
        status: "SENT",
        items: quoteItems,
        createdAt: new Date().toISOString()
      };
      db.quotations.push(newQuotation);
    }
  }

  // BUSINESS LOGIC: AUTOMATIC INVENTORY RESERVATION ON "CONFIRMED"
  if (status === "CONFIRMED" && oldStatus !== "CONFIRMED") {
    booking.dispatchStatus = "PENDING";

    // 1. Increment Client totalEvents
    const cliIndex = db.clients.findIndex((c: any) => c.id === booking.clientId);
    if (cliIndex !== -1) {
      db.clients[cliIndex].totalEvents = (db.clients[cliIndex].totalEvents || 0) + 1;
    }

    // 2. Reserve actual items requested in booking
    const itemsToReserve = booking.reservedItems || [];
    itemsToReserve.forEach((ri: any) => {
      if (!ri.source || ri.source === "Warehouse") {
        const invIndex = db.inventoryItems.findIndex((i: any) => i.id === ri.itemId || i.name.toLowerCase() === ri.name.toLowerCase());
        if (invIndex !== -1) {
          const qtyToReserve = ri.quantity || 1;
          db.inventoryItems[invIndex].availableQuantity = Math.max(0, (db.inventoryItems[invIndex].availableQuantity || 0) - qtyToReserve);
          db.inventoryItems[invIndex].reservedQuantity = (db.inventoryItems[invIndex].reservedQuantity || 0) + qtyToReserve;
        }
      }
    });

    // 3. Create Notification
    db.notifications.push({
      id: `n-${Date.now()}`,
      type: "UPCOMING_EVENT",
      message: `Booking "${booking.eventName}" is now CONFIRMED! Warehouse inventory reserved & Dispatch Sheet generated.`,
      date: new Date().toISOString(),
      read: false
    });

    // 4. Create Financial Record (Advance Income)
    const advanceAmount = (booking.advancePaid && booking.advancePaid > 0) ? booking.advancePaid : (booking.budget || 100000) * 0.4;
    db.financialTransactions.push({
      id: `ft-${Date.now()}`,
      type: "INCOME",
      category: "Client Payment (Advance)",
      amount: advanceAmount,
      date: new Date().toISOString(),
      referenceId: id,
      description: `Advance Payment for ${booking.eventName}`,
      status: "COMPLETED"
    });
  }

  // BUSINESS LOGIC: MARK DISPATCH AS COMPLETED
  if (dispatchStatus === "COMPLETED" && oldDispatchStatus !== "COMPLETED") {
    booking.dispatchStatus = "COMPLETED";
    booking.dispatchCompletedAt = new Date().toISOString();

    db.notifications.push({
      id: `n-${Date.now()}`,
      type: "UPCOMING_EVENT",
      message: `Dispatch completed for event "${booking.eventName}". Staff on ground verified.`,
      date: new Date().toISOString(),
      read: false
    });
  }

  // BUSINESS LOGIC: RETURN STOCK AFTER EVENT "COMPLETED"
  if (status === "COMPLETED" && oldStatus !== "COMPLETED") {
    booking.dispatchStatus = "COMPLETED";
    booking.dispatchCompletedAt = booking.dispatchCompletedAt || new Date().toISOString();

    // Release items back to available pool
    const itemsToRelease = booking.reservedItems || [];
    itemsToRelease.forEach((ri: any) => {
      if (!ri.source || ri.source === "Warehouse") {
        const invIndex = db.inventoryItems.findIndex((i: any) => i.id === ri.itemId || i.name.toLowerCase() === ri.name.toLowerCase());
        if (invIndex !== -1) {
          const qtyToRelease = ri.quantity || 1;
          db.inventoryItems[invIndex].reservedQuantity = Math.max(0, (db.inventoryItems[invIndex].reservedQuantity || 0) - qtyToRelease);
          db.inventoryItems[invIndex].availableQuantity = (db.inventoryItems[invIndex].availableQuantity || 0) + qtyToRelease;
        }
      }
    });

    // Create Notification
    db.notifications.push({
      id: `n-${Date.now()}`,
      type: "UPCOMING_EVENT",
      message: `Event "${booking.eventName}" completed! Inventory stock returned to warehouse.`,
      date: new Date().toISOString(),
      read: false
    });

    // Create Final Balance Income Record
    const remaining = (booking.remainingBalance !== undefined && booking.remainingBalance > 0)
      ? booking.remainingBalance 
      : (booking.budget || 100000) * 0.6;
    
    if (remaining > 0) {
      db.financialTransactions.push({
        id: `ft-${Date.now()}`,
        type: "INCOME",
        category: "Client Payment (Final)",
        amount: remaining,
        date: new Date().toISOString(),
        referenceId: id,
        description: `Final Remaining Balance Payment for ${booking.eventName}`,
        status: "COMPLETED"
      });
    }
  }

  saveDB(db);
  res.json(db.bookings[index]);
});

app.delete("/api/bookings/:id", (req: Request, res: Response) => {
  const { id } = req.params;
  const db = loadDB();
  db.bookings = db.bookings.filter((b: any) => b.id !== id);
  db.events = db.events.filter((e: any) => e.bookingId !== id);
  saveDB(db);
  res.json({ success: true });
});

// Events Operations API
app.get("/api/events", (req: Request, res: Response) => {
  const db = loadDB();
  res.json(db.events);
});

app.put("/api/events/:id", (req: Request, res: Response) => {
  const { id } = req.params;
  const db = loadDB();
  const index = db.events.findIndex((e: any) => e.id === id);
  if (index === -1) return res.status(404).json({ error: "Event not found" });

  db.events[index] = { ...db.events[index], ...req.body };
  saveDB(db);
  res.json(db.events[index]);
});

// Inventory API
app.get("/api/inventory", (req: Request, res: Response) => {
  const db = loadDB();
  res.json(db.inventoryItems);
});

app.post("/api/inventory", (req: Request, res: Response) => {
  const db = loadDB();
  const newItem = {
    id: `inv-${Date.now()}`,
    ...req.body,
    reservedQuantity: 0,
    availableQuantity: req.body.stockQuantity || 0
  };
  db.inventoryItems.push(newItem);
  saveDB(db);
  res.status(201).json(newItem);
});

app.put("/api/inventory/:id", (req: Request, res: Response) => {
  const { id } = req.params;
  const db = loadDB();
  const index = db.inventoryItems.findIndex((i: any) => i.id === id);
  if (index === -1) return res.status(404).json({ error: "Item not found" });

  db.inventoryItems[index] = { ...db.inventoryItems[index], ...req.body };
  saveDB(db);
  res.json(db.inventoryItems[index]);
});

app.delete("/api/inventory/:id", (req: Request, res: Response) => {
  const { id } = req.params;
  const db = loadDB();
  db.inventoryItems = db.inventoryItems.filter((i: any) => i.id !== id);
  saveDB(db);
  res.json({ success: true });
});

// Vendors CRM/API
app.get("/api/vendors", (req: Request, res: Response) => {
  const db = loadDB();
  res.json(db.vendors);
});

app.post("/api/vendors", (req: Request, res: Response) => {
  const db = loadDB();
  const newVendor = {
    id: `v-${Date.now()}`,
    ...req.body
  };
  db.vendors.push(newVendor);
  saveDB(db);
  res.status(201).json(newVendor);
});

app.put("/api/vendors/:id", (req: Request, res: Response) => {
  const { id } = req.params;
  const db = loadDB();
  const index = db.vendors.findIndex((v: any) => v.id === id);
  if (index === -1) return res.status(404).json({ error: "Vendor not found" });

  db.vendors[index] = { ...db.vendors[index], ...req.body };
  saveDB(db);
  res.json(db.vendors[index]);
});

app.delete("/api/vendors/:id", (req: Request, res: Response) => {
  const { id } = req.params;
  const db = loadDB();
  db.vendors = db.vendors.filter((v: any) => v.id !== id);
  saveDB(db);
  res.json({ success: true });
});

app.get("/api/vendors/transactions", (req: Request, res: Response) => {
  const db = loadDB();
  res.json(db.vendorTransactions);
});

app.post("/api/vendors/transactions", (req: Request, res: Response) => {
  const db = loadDB();
  const newTx = {
    id: `vt-${Date.now()}`,
    ...req.body,
    date: new Date().toISOString()
  };
  db.vendorTransactions.push(newTx);

  // Add to main financial transactions ledger
  db.financialTransactions.push({
    id: `ft-${Date.now()}`,
    type: "EXPENSE",
    category: "Vendor Payment",
    amount: parseFloat(req.body.amount),
    date: new Date().toISOString(),
    referenceId: req.body.vendorId,
    description: `Paid vendor: ${req.body.type || "Event Rental"}`,
    status: req.body.status
  });

  saveDB(db);
  res.status(201).json(newTx);
});

// Staff Management API
app.get("/api/staff", (req: Request, res: Response) => {
  const db = loadDB();
  res.json(db.staff);
});

app.post("/api/staff", (req: Request, res: Response) => {
  const db = loadDB();
  const newStaff = {
    id: `st-${Date.now()}`,
    ...req.body,
    joiningDate: new Date().toISOString().split('T')[0],
    performanceRating: 5.0
  };
  db.staff.push(newStaff);
  saveDB(db);
  res.status(201).json(newStaff);
});

app.put("/api/staff/:id", (req: Request, res: Response) => {
  const { id } = req.params;
  const db = loadDB();
  const index = db.staff.findIndex((s: any) => s.id === id);
  if (index === -1) return res.status(444).json({ error: "Staff not found" });

  db.staff[index] = { ...db.staff[index], ...req.body };
  saveDB(db);
  res.json(db.staff[index]);
});

// Finance Module API
app.get("/api/finance", (req: Request, res: Response) => {
  const db = loadDB();
  res.json({
    transactions: db.financialTransactions,
    summary: {
      totalIncome: db.financialTransactions.filter((t: any) => t.type === "INCOME").reduce((acc: number, t: any) => acc + t.amount, 0),
      totalExpense: db.financialTransactions.filter((t: any) => t.type === "EXPENSE").reduce((acc: number, t: any) => acc + t.amount, 0),
      pendingPayments: db.bookings.filter((b: any) => b.status === "CONFIRMED").reduce((acc: number, b: any) => acc + b.budget * 0.6, 0)
    }
  });
});

app.post("/api/finance/transaction", (req: Request, res: Response) => {
  const db = loadDB();
  const newTx = {
    id: `ft-${Date.now()}`,
    ...req.body,
    date: new Date().toISOString()
  };
  db.financialTransactions.push(newTx);
  saveDB(db);
  res.status(201).json(newTx);
});

app.delete("/api/events/:id", (req: Request, res: Response) => {
  const { id } = req.params;
  const db = loadDB();
  db.events = db.events.filter((e: any) => e.id !== id);
  saveDB(db);
  res.json({ success: true });
});

app.delete("/api/vendors/:id", (req: Request, res: Response) => {
  const { id } = req.params;
  const db = loadDB();
  db.vendors = db.vendors.filter((v: any) => v.id !== id);
  saveDB(db);
  res.json({ success: true });
});

app.delete("/api/staff/:id", (req: Request, res: Response) => {
  const { id } = req.params;
  const db = loadDB();
  db.staff = db.staff.filter((s: any) => s.id !== id);
  saveDB(db);
  res.json({ success: true });
});

app.delete("/api/finance/transaction/:id", (req: Request, res: Response) => {
  const { id } = req.params;
  const db = loadDB();
  db.financialTransactions = db.financialTransactions.filter((t: any) => t.id !== id);
  saveDB(db);
  res.json({ success: true });
});

app.delete("/api/quotations/:id", (req: Request, res: Response) => {
  const { id } = req.params;
  const db = loadDB();
  db.quotations = db.quotations.filter((q: any) => q.id !== id);
  saveDB(db);
  res.json({ success: true });
});

// Notifications
app.get("/api/notifications", (req: Request, res: Response) => {
  const db = loadDB();
  res.json(db.notifications);
});

app.put("/api/notifications/read-all", (req: Request, res: Response) => {
  const db = loadDB();
  db.notifications = db.notifications.map((n: any) => ({ ...n, read: true }));
  saveDB(db);
  res.json({ success: true });
});

// Rule-Based AI Suggestions
app.post("/api/ai/suggestions", (req: Request, res: Response) => {
  const { type, guestCount, budget } = req.body;
  
  if (type === "WEDDING") {
    res.json({
      theme: "Ethereal Botanical Gardens / Rose Gold Elegance",
      estimatedStaffRequired: Math.max(3, Math.ceil((guestCount || 100) / 40)),
      checklist: [
        "Construct central stage backdrop with fresh white orchids and hydrangeas",
        "Deploy 5-Tier Champagne Fountain in banquet center",
        "Setup ambient up-lighting around dining tables (rose gold shade)",
        "Equip double vocal wireless microphones for vows & MC",
        "Assign 1 chief event coordinator & 3 catering staff runners"
      ],
      suggestedItems: [
        { name: "Tiffany Gold Accent Chairs", qty: guestCount || 100 },
        { name: "Boho Floral Archway Frame", qty: 1 },
        { name: "Premium Sound System Package", qty: 1 },
        { name: "RGBW LED Outdoor Up-Light", qty: 16 }
      ]
    });
  } else if (type === "CORPORATE") {
    res.json({
      theme: "Modern Sleek Cyber-Grid / Minimalist Steel Slate",
      estimatedStaffRequired: Math.max(2, Math.ceil((guestCount || 100) / 60)),
      checklist: [
        "Check high-gain wireless presenter remotes and lapels",
        "Calibrate high-contrast digital projection mapping arrays",
        "Arrange ergonomic linear modern conference seating rows",
        "Organize badge pick-up kiosks & custom step-and-repeat branding walls",
        "Prepare backup projection HDMI rigs & network routers"
      ],
      suggestedItems: [
        { name: "Shure QLXD Wireless Vocal Mic", qty: 4 },
        { name: "RGBW LED Outdoor Up-Light", qty: 12 },
        { name: "Tiffany Gold Accent Chairs", qty: Math.min(100, guestCount || 50) } // For VIP row
      ]
    });
  } else {
    res.json({
      theme: "Celebration Gala Cocktail Spark",
      estimatedStaffRequired: Math.max(2, Math.ceil((guestCount || 80) / 50)),
      checklist: [
        "Setup central dance floor perimeter lights",
        "Arrange floating floral table arrangements",
        "Check audio DJ monitors and bass subwoofers",
        "Set up high-top bar cocktail tables"
      ],
      suggestedItems: [
        { name: "Tiffany Gold Accent Chairs", qty: Math.ceil((guestCount || 80) * 0.4) },
        { name: "RGBW LED Outdoor Up-Light", qty: 8 },
        { name: "Premium 5-Tier Champagne Fountain", qty: 1 }
      ]
    });
  }
});


// Dev vs Production Routing
async function startServer() {
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Happenings Co ERP Server running on port ${PORT}`);
  });
}

startServer();
