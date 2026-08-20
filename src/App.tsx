import React, { useState, useEffect } from "react";
import { 
  Layers, 
  Users, 
  Calendar, 
  DollarSign, 
  Truck, 
  Sparkles, 
  BellRing, 
  Sliders, 
  Clock, 
  LogOut,
  UserCheck,
  CheckCircle,
  Menu,
  X,
  Lock,
  ChevronRight,
  Cloud,
  FileText,
  HelpCircle
} from "lucide-react";
import { AnimatePresence, motion } from "motion/react";

import { 
  Role, 
  Client, 
  Lead, 
  Quotation, 
  Booking, 
  EventOperations, 
  InventoryItem, 
  Vendor, 
  VendorTransaction, 
  StaffMember, 
  FinancialTransaction, 
  AlertNotification 
} from "./types";

// Import modules
import DashboardHome from "./modules/DashboardHome";
import CrmModule from "./modules/CrmModule";
import BookingsModule from "./modules/BookingsModule";
import InventoryModule from "./modules/InventoryModule";
import DispatchModule from "./modules/DispatchModule";
import VendorModule from "./modules/VendorModule";
import StaffModule from "./modules/StaffModule";
import FinanceModule from "./modules/FinanceModule";
import CredentialsModule from "./modules/CredentialsModule";
import DeploymentModule from "./modules/DeploymentModule";
import DeveloperModule from "./modules/DeveloperModule";
import HelpModule from "./modules/HelpModule";

// Components
import HappeningsLogo from "./components/HappeningsLogo";
import LoginScreen from "./components/LoginScreen";
import ErrorBoundary from "./components/ErrorBoundary";

export default function App() {
  const [currentUser, setCurrentUser] = useState({ id: "u-1", name: "Abu Bakar", email: "abbasiy539@gmail.com", role: "DEVELOPER" as Role });
  const [isAuthenticated, setIsAuthenticated] = useState(true);
  const [currentTab, setCurrentTabState] = useState(() => {
    return localStorage.getItem("happenings_active_tab") || "dashboard";
  });

  const setCurrentTab = (tab: string) => {
    localStorage.setItem("happenings_active_tab", tab);
    setCurrentTabState(tab);
  };

  const [mobileSidebarOpen, setMobileSidebarOpen] = useState(false);
  const [alertsDropdownOpen, setAlertsDropdownOpen] = useState(false);
  const [profileDropdownOpen, setProfileDropdownOpen] = useState(false);

  // States mirroring DB
  const [systemSettings, setSystemSettings] = useState<any>({
    appName: "Happenings ERP",
    companyName: "Happenings Events Co. (Pvt) Ltd.",
    logoUrl: "",
    welcomeMessage: "Welcome Admin & Operations Team",
    footerText: "Developed by Atmos Soft Sols Development Team",
    supportEmail: "support@happenings.pk",
    supportPhone: "+92 300 1234567",
    currency: "PKR",
    quotationPrefix: "HP-QT-",
    bookingPrefix: "HP-2026-",
    invoicePrefix: "HP-INV-",
    eventCategories: ["Mehndi", "Barat", "Walima", "Engagement", "Birthday", "Aqeeqah", "Dua-e-Khair", "Corporate", "Conference", "Exhibition", "Others"],
    citiesList: ["Lahore", "Karachi", "Islamabad", "Rawalpindi", "Faisalabad", "Multan", "Peshawar", "Quetta", "Sialkot", "Gujranwala"],
    paymentMethods: ["Cash", "Bank Transfer", "EasyPaisa", "JazzCash", "Online Transfer", "Cheque"]
  });

  const [clients, setClients] = useState<Client[]>([]);
  const [leads, setLeads] = useState<Lead[]>([]);
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [events, setEvents] = useState<EventOperations[]>([]);
  const [quotations, setQuotations] = useState<Quotation[]>([]);
  const [inventory, setInventory] = useState<InventoryItem[]>([]);
  const [vendors, setVendors] = useState<Vendor[]>([]);
  const [vendorTransactions, setVendorTransactions] = useState<VendorTransaction[]>([]);
  const [staff, setStaff] = useState<StaffMember[]>([]);
  const [financialTransactions, setFinancialTransactions] = useState<FinancialTransaction[]>([]);
  const [notifications, setNotifications] = useState<AlertNotification[]>([]);
  const [loading, setLoading] = useState(true);

  // Custom visual Toast overlay states
  const [toasts, setToasts] = useState<Array<{ id: string; msg: string; type: "success" | "info" | "error" }>>([]);

  const triggerToast = (msg: string, type: "success" | "info" | "error" = "success") => {
    const id = Date.now().toString();
    setToasts((prev) => [...prev, { id, msg, type }]);
    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 4000);
  };

  // Sync / Fetch initial states from Backend
  const fetchAllData = async () => {
    try {
      setLoading(true);
      const fetchJson = async (url: string) => {
        const res = await fetch(url);
        if (!res.ok) throw new Error(`HTTP error ${res.status} on ${url}`);
        return res.json();
      };

      const [
        resSettings,
        resClients,
        resLeads,
        resBookings,
        resEvents,
        resQuotations,
        resInventory,
        resVendors,
        resVendorTxs,
        resStaff,
        resFinance,
        resNotifications
      ] = await Promise.all([
        fetchJson("/api/settings").catch(() => null),
        fetchJson("/api/clients"),
        fetchJson("/api/leads"),
        fetchJson("/api/bookings"),
        fetchJson("/api/events"),
        fetchJson("/api/quotations"),
        fetchJson("/api/inventory"),
        fetchJson("/api/vendors"),
        fetchJson("/api/vendors/transactions"),
        fetchJson("/api/staff"),
        fetchJson("/api/finance"),
        fetchJson("/api/notifications")
      ]);

      if (resSettings && typeof resSettings === "object") setSystemSettings(resSettings);
      if (Array.isArray(resClients)) setClients(resClients);
      if (Array.isArray(resLeads)) setLeads(resLeads);
      if (Array.isArray(resBookings)) setBookings(resBookings);
      if (Array.isArray(resEvents)) setEvents(resEvents);
      if (Array.isArray(resQuotations)) setQuotations(resQuotations);
      if (Array.isArray(resInventory)) setInventory(resInventory);
      if (Array.isArray(resVendors)) setVendors(resVendors);
      if (Array.isArray(resVendorTxs)) setVendorTransactions(resVendorTxs);
      if (Array.isArray(resStaff)) setStaff(resStaff);
      if (resFinance && Array.isArray(resFinance.transactions)) setFinancialTransactions(resFinance.transactions);
      if (Array.isArray(resNotifications)) setNotifications(resNotifications);

    } catch (err) {
      console.error("Full-stack data fetch error, running with client fallback:", err);
      triggerToast("Dev Server syncing is loading. Nominal client cache active.", "info");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchAllData();
  }, []);

  const handleUpdateSettings = async (newSettings: any) => {
    try {
      const res = await fetch("/api/settings", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(newSettings)
      });
      const updated = await res.json();
      setSystemSettings(updated);
    } catch {
      triggerToast("Failed to persist settings.", "error");
    }
  };

  // API Write Actions proxies to reflect database modifications real-time
  const handleAddClient = async (clientData: any) => {
    try {
      const res = await fetch("/api/clients", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(clientData)
      });
      const newClient = await res.json();
      setClients((prev) => [...prev, newClient]);
      triggerToast(`Client profile "${newClient.name}" created!`);
    } catch {
      triggerToast("Client server write failed.", "error");
    }
  };

  const handleUpdateClient = async (id: string, updatedData: any) => {
    try {
      const res = await fetch(`/api/clients/${id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(updatedData)
      });
      const updated = await res.json();
      setClients((prev) => prev.map((c) => (c.id === id ? updated : c)));
      triggerToast("Client record modified successfully.");
    } catch {
      triggerToast("Client update failed.", "error");
    }
  };

  const handleDeleteClient = async (id: string) => {
    try {
      await fetch(`/api/clients/${id}`, { method: "DELETE" });
      setClients((prev) => prev.filter((c) => c.id !== id));
      triggerToast("Client profile purged.");
    } catch {
      triggerToast("Client deletion failed.", "error");
    }
  };

  const handleAddLead = async (leadData: any) => {
    try {
      const res = await fetch("/api/leads", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(leadData)
      });
      const newLead = await res.json();
      setLeads((prev) => [...prev, newLead]);
      triggerToast("Lead Inquiry filed in sales pipeline.");
    } catch {
      triggerToast("Lead creation failed.", "error");
    }
  };

  const handleUpdateLead = async (id: string, updatedData: any) => {
    try {
      const res = await fetch(`/api/leads/${id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(updatedData)
      });
      const updated = await res.json();
      setLeads((prev) => prev.map((l) => (l.id === id ? updated : l)));
      triggerToast(`Lead status upgraded to ${updated.status}.`);
    } catch {
      triggerToast("Lead update failed.", "error");
    }
  };

  const handlePromoteLeadToBooking = async (leadId: string, clientName: string) => {
    // Elevate lead straight to an Inquiry job booking!
    const lead = leads.find((l) => l.id === leadId);
    if (!lead) return;

    try {
      // 1. Create a Booking draft
      const resBooking = await fetch("/api/bookings", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          clientId: lead.clientId,
          eventName: `${clientName} Sourced Event Project`,
          eventDate: new Date(Date.now() + 86400000 * 30).toISOString().split('T')[0], // 30 days from now
          venue: "To Be Selected",
          guestCount: 100,
          budget: 12000,
          status: "INQUIRY"
        })
      });
      const newBooking = await resBooking.json();

      // 2. Mark lead as Won
      await handleUpdateLead(leadId, { status: "WON" });

      // Reload all
      fetchAllData();
      triggerToast("Pipeline Won! Job Booking created successfully.");
      setCurrentTab("bookings");
    } catch {
      triggerToast("Failed to promote lead.", "error");
    }
  };

  const handleAddBooking = async (bookingData: any) => {
    try {
      const res = await fetch("/api/bookings", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(bookingData)
      });
      const newBooking = await res.json();
      setBookings((prev) => [...prev, newBooking]);
      await fetchAllData();
      triggerToast(`Booking inquiry "${newBooking.eventName}" created & synced!`);
    } catch {
      triggerToast("Booking creation failed.", "error");
    }
  };

  const handleUpdateBooking = async (id: string, bookingData: any) => {
    try {
      const res = await fetch(`/api/bookings/${id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(bookingData)
      });
      const updated = await res.json();
      setBookings((prev) => prev.map((b) => (b.id === id ? updated : b)));
      await fetchAllData();
      triggerToast(`Booking "${updated.eventName || 'Project'}" updated & synced!`);
    } catch {
      triggerToast("Booking update failed.", "error");
    }
  };

  const handleUpdateBookingStatus = async (id: string, statusPayload: any) => {
    try {
      const bodyPayload = typeof statusPayload === "object" ? statusPayload : { status: statusPayload };
      const res = await fetch(`/api/bookings/${id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(bodyPayload)
      });
      const updated = await res.json();
      
      // Full sync because status shifts trigger multiple cascading items (reservations, financials, dispatch, quotations)
      await fetchAllData();
      triggerToast(`Booking synced!`);
    } catch {
      triggerToast("Status modification failed.", "error");
    }
  };

  const handleAddQuotation = async (quotationData: any) => {
    try {
      const res = await fetch("/api/quotations", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(quotationData)
      });
      const newQuote = await res.json();
      setQuotations((prev) => [...prev, newQuote]);
      triggerToast("Custom Quotation issued & mailed.");
    } catch {
      triggerToast("Quotation creation failed.", "error");
    }
  };

  const handleUpdateEvent = async (id: string, updatedData: any) => {
    try {
      const res = await fetch(`/api/events/${id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(updatedData)
      });
      const updated = await res.json();
      setEvents((prev) => prev.map((e) => (e.id === id ? updated : e)));
      triggerToast("Operations timeline sheet saved.");
    } catch {
      triggerToast("Event modifications update failed.", "error");
    }
  };

  const handleAddInventory = async (itemData: any) => {
    try {
      const res = await fetch("/api/inventory", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(itemData)
      });
      const newItem = await res.json();
      setInventory((prev) => [...prev, newItem]);
      triggerToast(`Item "${newItem.name}" added to Warehouse ledger.`);
    } catch {
      triggerToast("Failed to add resource.", "error");
    }
  };

  const handleUpdateInventory = async (id: string, updatedData: any) => {
    try {
      const res = await fetch(`/api/inventory/${id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(updatedData)
      });
      const updated = await res.json();
      setInventory((prev) => prev.map((i) => (i.id === id ? updated : i)));
      triggerToast("Inventory records recalculated.");
    } catch {
      triggerToast("Failed to update inventory record.", "error");
    }
  };

  const handleDeleteInventory = async (id: string) => {
    try {
      await fetch(`/api/inventory/${id}`, { method: "DELETE" });
      setInventory((prev) => prev.filter((i) => i.id !== id));
      triggerToast("Resource deleted from warehouse.");
    } catch {
      triggerToast("Deletion failed.", "error");
    }
  };

  const handleAddVendor = async (vendorData: any) => {
    try {
      const res = await fetch("/api/vendors", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(vendorData)
      });
      const newVendor = await res.json();
    } catch {
      triggerToast("Supplier creation failed.", "error");
    }
  };

  const handleUpdateVendor = async (id: string, updatedData: any) => {
    try {
      const res = await fetch(`/api/vendors/${id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(updatedData)
      });
      const updated = await res.json();
      setVendors((prev) => prev.map((v) => (v.id === id ? updated : v)));
      triggerToast(`Supplier "${updated.company || updated.name}" record updated.`);
    } catch {
      triggerToast("Supplier update failed.", "error");
    }
  };

  const handleAddVendorTransaction = async (txData: any) => {
    try {
      const res = await fetch("/api/vendors/transactions", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(txData)
      });
      const newTx = await res.json();
      setVendorTransactions((prev) => [...prev, newTx]);
      
      // Pull ledger again to update financial metrics
      await fetchAllData();
      triggerToast("Supplier Purchase Order paid. Ledger entry posted.");
    } catch {
      triggerToast("Failed to record PO.", "error");
    }
  };

  const handleAddStaff = async (staffData: any) => {
    try {
      const res = await fetch("/api/staff", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(staffData)
      });
      const newStaff = await res.json();
      setStaff((prev) => [...prev, newStaff]);
      triggerToast(`Operator "${newStaff.name}" rostered!`);
    } catch {
      triggerToast("Failed to onboard personnel.", "error");
    }
  };

  const handleUpdateStaff = async (id: string, updatedData: any) => {
    try {
      const res = await fetch(`/api/staff/${id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(updatedData)
      });
      const updated = await res.json();
      setStaff((prev) => prev.map((s) => (s.id === id ? updated : s)));
      triggerToast("Personnel records modified.");
    } catch {
      triggerToast("Failed to modify employee record.", "error");
    }
  };

  const handleDeleteBooking = async (id: string) => {
    try {
      await fetch(`/api/bookings/${id}`, { method: "DELETE" });
      setBookings((prev) => prev.filter((b) => b.id !== id));
      setEvents((prev) => prev.filter((e) => e.bookingId !== id));
      triggerToast("Booking record deleted.");
    } catch {
      triggerToast("Booking deletion failed.", "error");
    }
  };

  const handleDeleteVendor = async (id: string) => {
    try {
      await fetch(`/api/vendors/${id}`, { method: "DELETE" });
      setVendors((prev) => prev.filter((v) => v.id !== id));
      triggerToast("Vendor record deleted.");
    } catch {
      triggerToast("Vendor deletion failed.", "error");
    }
  };

  const handleDeleteStaff = async (id: string) => {
    try {
      await fetch(`/api/staff/${id}`, { method: "DELETE" });
      setStaff((prev) => prev.filter((s) => s.id !== id));
      triggerToast("Staff record deleted.");
    } catch {
      triggerToast("Staff deletion failed.", "error");
    }
  };

  const handleDeleteFinancialTransaction = async (id: string) => {
    try {
      await fetch(`/api/finance/transaction/${id}`, { method: "DELETE" });
      setFinancialTransactions((prev) => prev.filter((t) => t.id !== id));
      triggerToast("Transaction deleted from ledger.");
    } catch {
      triggerToast("Transaction deletion failed.", "error");
    }
  };

  const handleAddFinancialTransaction = async (txData: any) => {
    try {
      const res = await fetch("/api/finance/transaction", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(txData)
      });
      const newTx = await res.json();
      setFinancialTransactions((prev) => [...prev, newTx]);
      triggerToast("General ledger post complete.");
    } catch {
      triggerToast("Ledger posting failed.", "error");
    }
  };

  const handleReadAllNotifications = async () => {
    try {
      await fetch("/api/notifications/read-all", { method: "PUT" });
      setNotifications((prev) => prev.map((n) => ({ ...n, read: true })));
    } catch {
      console.error("Failed to mark notifications read.");
    }
  };

  // Switch Current User Roles to test RBAC (Role-Based Access Control)
  const handleRoleChange = (role: Role) => {
    let name = "Abu Bakar";
    let email = "abbasiy539@gmail.com";

    if (role === "ACCOUNTANT") {
      name = "Elena Rostova";
      email = "elena@happenings.co";
    } else if (role === "EVENT_MANAGER") {
      name = "David Miller";
      email = "david@happenings.co";
    } else if (role === "INVENTORY_MANAGER") {
      name = "Marcus Chen";
      email = "marcus@happenings.co";
    }

    setCurrentUser({ id: `u-${Date.now()}`, name, email, role });
    triggerToast(`Role shifted: ${role}.`, "info");
    
    if (role === "INVENTORY_MANAGER") {
      setCurrentTab("inventory");
    } else if (role === "ACCOUNTANT") {
      setCurrentTab("finance");
    } else {
      setCurrentTab("dashboard");
    }
  };

  // Nav Links based on Roles authorization map
  const isAuthorized = (tab: string): boolean => {
    const role = currentUser.role;
    if (role === "DEVELOPER" || role === "ADMIN" || role === "SUPER_ADMIN") return true;
    
    switch (tab) {
      case "dashboard":
        return ["EVENT_MANAGER", "ACCOUNTANT", "INVENTORY_MANAGER", "STAFF"].includes(role);
      case "crm":
        return ["EVENT_MANAGER"].includes(role);
      case "bookings":
        return ["EVENT_MANAGER", "ACCOUNTANT"].includes(role);
      case "inventory":
        return ["INVENTORY_MANAGER"].includes(role);
      case "dispatch":
        return ["INVENTORY_MANAGER", "EVENT_MANAGER", "STAFF"].includes(role);
      case "vendors":
        return ["EVENT_MANAGER"].includes(role);
      case "staff":
        return ["EVENT_MANAGER"].includes(role);
      case "finance":
        return ["ACCOUNTANT"].includes(role);
      case "credentials":
        return false;
      case "developer":
        return false;
      case "deployment":
        return ["EVENT_MANAGER", "ACCOUNTANT", "INVENTORY_MANAGER"].includes(role);
      case "help":
        return true;
      default:
        return false;
    }
  };

  const defaultTabsMap: Record<string, { label: string; icon: any }> = {
    dashboard: { label: "Dashboard", icon: Sliders },
    crm: { label: "CRM Directory", icon: Users },
    bookings: { label: "Sales & Bookings", icon: Calendar },
    quotations: { label: "Quotations Sent", icon: FileText },
    inventory: { label: "Warehouse Stock", icon: Layers },
    dispatch: { label: "Dispatch", icon: FileText },
    vendors: { label: "Sourced Suppliers", icon: Truck },
    staff: { label: "Human Resources", icon: Users },
    finance: { label: "Financial Ledger", icon: DollarSign },
    credentials: { label: "Access Credentials", icon: UserCheck },
    developer: { label: "System Developer", icon: Sliders },
    deployment: { label: "Cloud Deployment", icon: Cloud },
    help: { label: "Operations Manual", icon: HelpCircle },
  };

  const navTabsList = systemSettings?.sidebarModules 
    ? systemSettings.sidebarModules
        .filter((m: any) => m.enabled !== false && m.id !== "events")
        .map((m: any) => ({
          id: m.id,
          label: m.name || defaultTabsMap[m.id]?.label || m.id,
          icon: defaultTabsMap[m.id]?.icon || Sliders
        }))
    : [
        { id: "dashboard", label: "Dashboard", icon: Sliders },
        { id: "crm", label: "CRM Directory", icon: Users },
        { id: "bookings", label: "Sales & Bookings", icon: Calendar },
        { id: "quotations", label: "Quotations Sent", icon: FileText },
        { id: "inventory", label: "Warehouse Stock", icon: Layers },
        { id: "dispatch", label: "Dispatch", icon: FileText },
        { id: "vendors", label: "Sourced Suppliers", icon: Truck },
        { id: "staff", label: "Human Resources", icon: Users },
        { id: "finance", label: "Financial Ledger", icon: DollarSign },
        { id: "credentials", label: "Access Credentials", icon: UserCheck },
        { id: "developer", label: "System Developer", icon: Sliders },
        { id: "deployment", label: "Cloud Deployment", icon: Cloud },
        { id: "help", label: "Operations Manual", icon: HelpCircle },
      ];

  if (!isAuthenticated) {
    return (
      <div className="min-h-screen bg-[#FAF8F5] text-[#2D1F13] flex font-sans select-none antialiased">
        {/* Toast notifications rendering absolute */}
        <div className="fixed top-5 right-5 z-50 space-y-2.5 max-w-sm pointer-events-none">
          <AnimatePresence>
            {toasts.map((t) => (
              <motion.div
                key={t.id}
                initial={{ opacity: 0, y: -20, scale: 0.95 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, scale: 0.9, transition: { duration: 0.15 } }}
                className="p-4 rounded-xl border border-[#EFEBE4] bg-white flex items-center gap-3 shadow-2xl pointer-events-auto"
              >
                <CheckCircle className={`w-4 h-4 flex-shrink-0 ${
                  t.type === "success" 
                    ? "text-emerald-600" 
                    : t.type === "error"
                    ? "text-rose-600"
                    : "text-[#DF9B28]"
                }`} />
                <span className="text-xs font-semibold text-[#2D1F13]">{t.msg}</span>
              </motion.div>
            ))}
          </AnimatePresence>
        </div>

        <LoginScreen 
          systemSettings={systemSettings}
          onLoginSuccess={(user) => {
            setCurrentUser(user);
            setIsAuthenticated(true);
            
            // Auto switch tabs based on user's role
            if (user.role === "INVENTORY_MANAGER") {
              setCurrentTab("inventory");
            } else if (user.role === "ACCOUNTANT") {
              setCurrentTab("finance");
            } else {
              setCurrentTab("dashboard");
            }
          }}
          onTriggerToast={triggerToast}
        />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#FAF8F5] text-[#2D1F13] flex font-sans select-none antialiased">
      
      {/* Toast notifications rendering absolute */}
      <div className="fixed top-5 right-5 z-50 space-y-2.5 max-w-sm pointer-events-none">
        <AnimatePresence>
          {toasts.map((t) => (
            <motion.div
              key={t.id}
              initial={{ opacity: 0, y: -20, scale: 0.95 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, scale: 0.9, transition: { duration: 0.15 } }}
              className="p-4 rounded-xl border border-[#EFEBE4] bg-white flex items-center gap-3 shadow-2xl pointer-events-auto"
            >
              <CheckCircle className={`w-4 h-4 flex-shrink-0 ${
                t.type === "success" 
                  ? "text-emerald-600" 
                  : t.type === "error"
                  ? "text-rose-600"
                  : "text-[#DF9B28]"
              }`} />
              <span className="text-xs font-semibold text-[#2D1F13]">{t.msg}</span>
            </motion.div>
          ))}
        </AnimatePresence>
      </div>

      {/* SIDEBAR NAVIGATION - Locked desktop, Drawer mobile */}
      <aside className={`no-print fixed inset-y-0 left-0 z-40 w-64 bg-[#251408] border-r border-[#3E230D] p-5 flex flex-col justify-between transition-transform duration-300 md:translate-x-0 overflow-y-auto max-h-screen ${
        mobileSidebarOpen ? "translate-x-0" : "-translate-x-full"
      }`}>
        <div className="space-y-6">
          {/* Logo brand */}
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2.5">
              {systemSettings?.logoUrl ? (
                <img src={systemSettings.logoUrl} alt="Logo" className="w-8 h-8 object-contain" />
              ) : (
                <HappeningsLogo size={36} />
              )}
              <div>
                <h2 className="text-xs font-display font-extrabold text-[#EFEBE4] leading-tight truncate max-w-[130px]">
                  {systemSettings?.appName || "Happenings ERP"}
                </h2>
                <span className="text-[9px] font-mono text-[#DF9B28] font-bold uppercase tracking-wider">Enterprise ERP</span>
              </div>
            </div>
            <button className="md:hidden text-gray-400 hover:text-white cursor-pointer" onClick={() => setMobileSidebarOpen(false)}>
              <X className="w-5 h-5" />
            </button>
          </div>

          {/* Navigation links with RBAC checks */}
          <nav className="space-y-1">
            {navTabsList.map((tab) => {
              const isAuth = isAuthorized(tab.id);
              const isActive = currentTab === tab.id;
              const Icon = tab.icon;

              return (
                <button
                  key={tab.id}
                  disabled={!isAuth}
                  onClick={() => {
                    setCurrentTab(tab.id);
                    setMobileSidebarOpen(false);
                  }}
                  className={`w-full flex items-center justify-between px-3.5 py-2.5 rounded-xl text-xs transition-all cursor-pointer ${
                    !isAuth
                      ? "opacity-25 cursor-not-allowed text-gray-500"
                      : isActive
                      ? "bg-[#DF9B28] font-bold text-[#251408] shadow"
                      : "text-[#EFEBE4]/70 hover:text-white hover:bg-white/5"
                  }`}
                >
                  <div className="flex items-center gap-2.5">
                    <Icon className={`w-4 h-4 ${isActive ? "text-[#251408]" : "text-[#DF9B28]/80"}`} />
                    <span>{tab.label}</span>
                  </div>
                  {!isAuth && <Lock className="w-3 h-3 text-[#DF9B28]/50" />}
                </button>
              );
            })}
          </nav>
        </div>

        {/* Roles testing switcher in bottom of sidebar */}
        <div className="border-t border-[#3E230D] pt-4 space-y-3 mt-6">
          <button
            onClick={() => {
              setIsAuthenticated(false);
              triggerToast("Console locked. Operator authentication required.", "info");
            }}
            className="w-full flex items-center justify-center gap-2 px-3 py-2 bg-rose-950/40 hover:bg-rose-950/80 border border-rose-800/30 text-rose-200 text-xs font-bold rounded-xl cursor-pointer transition-colors"
          >
            <LogOut className="w-4 h-4 text-rose-400" />
            <span>Lock Console (Logout)</span>
          </button>

          <div className="flex items-center gap-1.5 text-[10px] text-[#DF9B28] font-mono font-bold uppercase tracking-wider">
            <Sliders className="w-3 h-3" />
            <span>Simulate Role</span>
          </div>

          <select
            value={currentUser.role}
            onChange={(e) => handleRoleChange(e.target.value as Role)}
            className="w-full px-3 py-2 rounded-xl bg-[#190C03] border border-[#3E230D] text-[11px] font-bold text-[#DF9B28] focus:outline-none focus:border-[#DF9B28]/80 cursor-pointer"
          >
            <option value="DEVELOPER">Developer (Abu Bakar)</option>
            <option value="ADMIN">Abu Bakar (Admin)</option>
            <option value="EVENT_MANAGER">David (Event Manager)</option>
            <option value="ACCOUNTANT">Elena (Accountant)</option>
            <option value="INVENTORY_MANAGER">Marcus (Inventory Mgr)</option>
            <option value="STAFF">Staff (On Ground)</option>
          </select>
        </div>
      </aside>

      {/* MAIN CONTAINER CONTENT SECTION */}
      <div className="flex-1 flex flex-col md:pl-64 min-w-0">
        
        {/* TOP NAVBAR */}
        <header className="no-print sticky top-0 z-30 h-16 bg-white/95 backdrop-blur-md border-b border-[#EFEBE4] px-6 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <button 
              onClick={() => setMobileSidebarOpen(true)}
              className="md:hidden p-2 text-gray-500 hover:text-[#2D1F13] bg-[#FAF8F5] border border-[#EFEBE4] rounded-xl cursor-pointer"
            >
              <Menu className="w-4 h-4" />
            </button>
            <div>
              <span className="text-[10px] font-mono text-gray-400 uppercase tracking-widest hidden sm:inline-block font-bold">Ground Control</span>
              <h2 className="text-xs font-display font-bold text-[#2D1F13] sm:mt-0.5 capitalize">
                {systemSettings?.appName || "Happenings ERP"} &bull; <span className="text-[#DF9B28]">{currentUser.role.replace("_", " ")}</span> Panel
              </h2>
            </div>
          </div>

          {/* Right widgets: Alerts Bell & Current Profile */}
          <div className="flex items-center gap-4 relative">
            
            {/* Alerts Bell and Dropdown */}
            {currentUser.role !== "CLIENT" && (
              <div className="relative">
                <button
                  onClick={() => setAlertsDropdownOpen(!alertsDropdownOpen)}
                  className="p-2.5 rounded-xl bg-[#FAF8F5] border border-[#EFEBE4] hover:border-[#DF9B28]/40 hover:text-[#2D1F13] text-gray-500 relative cursor-pointer"
                >
                  <BellRing className="w-4 h-4" />
                  {notifications.filter(n => !n.read).length > 0 && (
                    <span className="absolute top-1.5 right-1.5 w-2.5 h-2.5 rounded-full bg-rose-600 border border-white" />
                  )}
                </button>

                {/* Notifications Dropdown Popup */}
                {alertsDropdownOpen && (
                  <div className="absolute right-0 mt-3 w-80 rounded-2xl bg-white border border-[#EFEBE4] p-4 space-y-3 shadow-xl z-50 text-[#2D1F13]">
                    <div className="flex justify-between items-center border-b border-[#EFEBE4] pb-2">
                      <span className="text-xs font-bold">Pending Alerts</span>
                      <button
                        onClick={() => {
                          handleReadAllNotifications();
                          setAlertsDropdownOpen(false);
                          triggerToast("All alerts marked read.");
                        }}
                        className="text-[10px] text-[#DF9B28] hover:text-amber-800 font-bold"
                      >
                        Mark all read
                      </button>
                    </div>

                    <div className="space-y-2.5 max-h-64 overflow-y-auto pr-1">
                      {notifications.map((n) => (
                        <div key={n.id} className={`p-2 rounded-xl text-xs font-semibold ${n.read ? "text-gray-400" : "text-[#2D1F13] bg-[#FAF8F5]"}`}>
                          <p className="leading-snug">{n.message}</p>
                          <span className="text-[9px] text-gray-400 font-mono mt-1 block">{n.date.split('T')[0]}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            )}

            {/* Profile widget */}
            <div className="relative">
              <button
                onClick={() => setProfileDropdownOpen(!profileDropdownOpen)}
                className="flex items-center gap-3 p-1 rounded-xl hover:bg-[#FAF8F5] transition-colors cursor-pointer border border-transparent hover:border-[#EFEBE4]"
              >
                <div className="text-right hidden sm:block">
                  <p className="text-xs font-bold text-[#2D1F13]">{currentUser.name}</p>
                  <p className="text-[10px] font-mono text-gray-500 truncate max-w-[120px]">{currentUser.email}</p>
                </div>
                <div className="w-9 h-9 rounded-xl bg-[#211308] flex items-center justify-center text-[#DF9B28] text-xs font-extrabold font-mono shadow-sm hover:scale-105 transition-transform">
                  {currentUser.name.split(" ").map(w => w[0]).join("")}
                </div>
              </button>

              {/* Profile Actions Dropdown Menu */}
              {profileDropdownOpen && (
                <div className="absolute right-0 mt-2 w-64 rounded-2xl bg-white border border-[#EFEBE4] p-4 space-y-3 shadow-xl z-50 text-[#2D1F13]">
                  <div className="border-b border-[#EFEBE4] pb-3 flex items-center gap-3">
                    <div className="w-10 h-10 rounded-xl bg-[#211308] flex items-center justify-center text-[#DF9B28] font-bold text-sm font-mono">
                      {currentUser.name.split(" ").map(w => w[0]).join("")}
                    </div>
                    <div className="min-w-0 flex-1">
                      <p className="text-xs font-bold truncate">{currentUser.name}</p>
                      <p className="text-[10px] text-gray-500 font-mono truncate">{currentUser.email}</p>
                      <span className="inline-block mt-1 px-2 py-0.5 text-[9px] font-bold uppercase bg-amber-50 text-[#DF9B28] border border-amber-200 rounded">
                        {currentUser.role.replace("_", " ")}
                      </span>
                    </div>
                  </div>

                  <div className="space-y-1">
                    <button
                      onClick={() => {
                        setCurrentTab("developer");
                        setProfileDropdownOpen(false);
                      }}
                      className="w-full flex items-center gap-2.5 px-3 py-2 text-xs font-bold text-[#2D1F13] hover:bg-[#FAF8F5] rounded-xl transition-colors text-left cursor-pointer"
                    >
                      <Sliders className="w-4 h-4 text-[#DF9B28]" />
                      <span>Edit Settings (Developer)</span>
                    </button>

                    <button
                      onClick={() => {
                        setCurrentTab("credentials");
                        setProfileDropdownOpen(false);
                      }}
                      className="w-full flex items-center gap-2.5 px-3 py-2 text-xs font-bold text-[#2D1F13] hover:bg-[#FAF8F5] rounded-xl transition-colors text-left cursor-pointer"
                    >
                      <UserCheck className="w-4 h-4 text-emerald-600" />
                      <span>Access Credentials</span>
                    </button>

                    <button
                      onClick={() => {
                        setIsAuthenticated(false);
                        setProfileDropdownOpen(false);
                        triggerToast("Console locked. Operator logged out.", "info");
                      }}
                      className="w-full flex items-center gap-2.5 px-3 py-2 text-xs font-bold text-rose-600 hover:bg-rose-50 rounded-xl transition-colors text-left cursor-pointer"
                    >
                      <LogOut className="w-4 h-4 text-rose-600" />
                      <span>Lock Console (Logout)</span>
                    </button>
                  </div>
                </div>
              )}
            </div>
          </div>
        </header>

        {/* WORKSPACE CENTRAL WORKSPACE PAGE VIEWS */}
        <main className="flex-1 p-6 md:p-8 max-w-7xl w-full mx-auto pb-24 overflow-y-auto">
          {loading ? (
            /* LOADING SHADOW SKELETONS */
            <div className="space-y-6 animate-pulse">
              <div className="h-40 rounded-2xl bg-white border border-[#EFEBE4]" />
              <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                <div className="h-24 rounded-2xl bg-white border border-[#EFEBE4]" />
                <div className="h-24 rounded-2xl bg-white border border-[#EFEBE4]" />
                <div className="h-24 rounded-2xl bg-white border border-[#EFEBE4]" />
                <div className="h-24 rounded-2xl bg-white border border-[#EFEBE4]" />
              </div>
              <div className="h-64 rounded-2xl bg-white border border-[#EFEBE4]" />
            </div>
          ) : (
            <ErrorBoundary>
              <div>
                {currentTab === "dashboard" && (
                  <DashboardHome
                    bookings={bookings}
                    events={events}
                    inventory={inventory}
                    transactions={financialTransactions}
                    staffCount={staff.length}
                    notifications={notifications}
                    onNavigate={(tab) => setCurrentTab(tab)}
                    onUpdateBookingStatus={handleUpdateBookingStatus}
                  />
                )}

                {currentTab === "crm" && (
                  <CrmModule
                    clients={clients}
                    leads={leads}
                    onAddClient={handleAddClient}
                    onUpdateClient={handleUpdateClient}
                    onDeleteClient={handleDeleteClient}
                    onAddLead={handleAddLead}
                    onUpdateLead={handleUpdateLead}
                    onPromoteLeadToBooking={handlePromoteLeadToBooking}
                  />
                )}

                {(currentTab === "bookings" || currentTab === "quotations") && (
                  <BookingsModule
                    initialActiveTab={currentTab === "quotations" ? "quotations" : "bookings"}
                    bookings={bookings}
                    quotations={quotations}
                    clients={clients}
                    inventory={inventory}
                    staff={staff}
                    onAddBooking={handleAddBooking}
                    onUpdateBooking={handleUpdateBooking}
                    onUpdateBookingStatus={handleUpdateBookingStatus}
                    onDeleteBooking={handleDeleteBooking}
                    onAddQuotation={handleAddQuotation}
                    onTriggerToast={triggerToast}
                  />
                )}

                  {currentTab === "inventory" && (
                    <InventoryModule
                      inventory={inventory}
                      onAddItem={handleAddInventory}
                      onUpdateItem={handleUpdateInventory}
                      onDeleteItem={handleDeleteInventory}
                    />
                  )}

                  {currentTab === "dispatch" && (
                    <DispatchModule
                      bookings={bookings}
                      inventory={inventory}
                      onUpdateBookingStatus={handleUpdateBookingStatus}
                      onDeleteBooking={handleDeleteBooking}
                      onTriggerToast={triggerToast}
                    />
                  )}

                  {currentTab === "vendors" && (
                    <VendorModule
                      vendors={vendors}
                      transactions={vendorTransactions}
                      onAddVendor={handleAddVendor}
                      onUpdateVendor={handleUpdateVendor}
                      onDeleteVendor={handleDeleteVendor}
                      onAddTransaction={handleAddVendorTransaction}
                    />
                  )}

                  {currentTab === "staff" && (
                    <StaffModule
                      staff={staff}
                      onAddStaff={handleAddStaff}
                      onUpdateStaff={handleUpdateStaff}
                      onDeleteStaff={handleDeleteStaff}
                    />
                  )}

                  {currentTab === "finance" && (
                    <FinanceModule
                      transactions={financialTransactions}
                      bookings={bookings}
                      onAddTransaction={handleAddFinancialTransaction}
                      onDeleteTransaction={handleDeleteFinancialTransaction}
                    />
                  )}

                  {currentTab === "credentials" && (
                    <CredentialsModule
                      onTriggerToast={triggerToast}
                    />
                  )}

                  {currentTab === "developer" && (
                    <DeveloperModule
                      currentUserRole={currentUser.role}
                      systemSettings={systemSettings}
                      onUpdateSettings={handleUpdateSettings}
                      onTriggerToast={triggerToast}
                    />
                  )}

                  {currentTab === "deployment" && (
                    <DeploymentModule />
                  )}

                  {currentTab === "help" && (
                    <HelpModule />
                  )}
                </div>
            </ErrorBoundary>
          )}

          {/* GLOBAL EDITABLE DEVELOPER FOOTER */}
          <footer className="mt-12 pt-6 border-t border-[#EFEBE4] flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-gray-500">
            <div className="flex items-center gap-2">
              <span className="font-semibold text-[#2D1F13]">{systemSettings?.appName || "Happenings ERP"}</span>
              <span className="text-gray-300">&bull;</span>
              <span>v1.0 Enterprise</span>
            </div>
            <p className="font-medium text-amber-950/80">
              {systemSettings?.footerText || "Developed by Atmos Soft Sols Development Team"}
            </p>
          </footer>
        </main>
      </div>
    </div>
  );
}
