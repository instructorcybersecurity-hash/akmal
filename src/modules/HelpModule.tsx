import React, { useState } from "react";
import { 
  BookOpen, 
  HelpCircle, 
  Calendar, 
  Layers, 
  FileText, 
  Truck, 
  DollarSign, 
  ShieldCheck, 
  Search, 
  ChevronRight,
  CheckCircle2,
  AlertCircle
} from "lucide-react";

export default function HelpModule() {
  const [searchTerm, setSearchTerm] = useState("");
  const [activeSection, setActiveSection] = useState("overview");

  const sections = [
    { id: "overview", label: "System Overview", icon: BookOpen },
    { id: "bookings", label: "Booking Workflow", icon: Calendar },
    { id: "warehouse", label: "Warehouse & Inventory", icon: Layers },
    { id: "dispatch", label: "Automated Job Dispatch", icon: FileText },
    { id: "suppliers", label: "Sourced Vendor Network", icon: Truck },
    { id: "finance", label: "Financial Engine & Invoices", icon: DollarSign },
    { id: "security", label: "Security & RBAC Controls", icon: ShieldCheck },
  ];

  return (
    <div className="space-y-8 animate-fadeIn">
      {/* Header banner */}
      <div className="p-8 rounded-3xl bg-gradient-to-br from-[#211308] via-[#2D1F13] to-[#3E230D] text-white shadow-xl relative overflow-hidden">
        <div className="absolute top-0 right-0 w-96 h-96 bg-[#DF9B28]/10 rounded-full blur-3xl -z-0 pointer-events-none" />
        <div className="relative z-10 max-w-2xl space-y-3">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#DF9B28]/20 border border-[#DF9B28]/40 text-[#DF9B28] text-xs font-mono font-bold uppercase tracking-wider">
            <HelpCircle className="w-3.5 h-3.5" />
            <span>Operations Manual & System Specs</span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-display font-extrabold tracking-tight">
            Happenings.co User Guide & Documentation
          </h1>
          <p className="text-xs sm:text-sm text-[#EFEBE4]/80 leading-relaxed font-medium">
            Complete step-by-step operating procedures for event planners, warehouse managers, accountants, and dispatch operators in Karachi, Pakistan.
          </p>

          {/* Search bar */}
          <div className="pt-2 relative max-w-md">
            <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
            <input
              type="text"
              placeholder="Search guide (e.g., how to dispatch, quotation PDF, low stock)..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-white/10 border border-white/20 text-xs text-white placeholder-gray-400 focus:outline-none focus:border-[#DF9B28]"
            />
          </div>
        </div>
      </div>

      {/* Grid container */}
      <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
        
        {/* Left Navigation Sidebar */}
        <div className="space-y-1.5 bg-white p-4 rounded-2xl border border-[#EFEBE4] shadow-sm self-start">
          <h3 className="text-xs font-mono text-gray-400 uppercase font-bold px-3 mb-2">Manual Index</h3>
          {sections.map((s) => {
            const Icon = s.icon;
            const isActive = activeSection === s.id;
            return (
              <button
                key={s.id}
                onClick={() => setActiveSection(s.id)}
                className={`w-full flex items-center justify-between px-3.5 py-2.5 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                  isActive
                    ? "bg-[#DF9B28] text-[#251408] shadow-md"
                    : "text-[#2D1F13] hover:bg-[#FAF8F5] text-gray-600"
                }`}
              >
                <div className="flex items-center gap-2.5">
                  <Icon className={`w-4 h-4 ${isActive ? "text-[#251408]" : "text-[#DF9B28]"}`} />
                  <span>{s.label}</span>
                </div>
                <ChevronRight className={`w-3.5 h-3.5 opacity-50 ${isActive ? "text-[#251408]" : ""}`} />
              </button>
            );
          })}
        </div>

        {/* Right Content Area */}
        <div className="lg:col-span-3 bg-white p-8 rounded-3xl border border-[#EFEBE4] shadow-sm space-y-6">
          {activeSection === "overview" && (
            <div className="space-y-6">
              <div className="border-b border-[#EFEBE4] pb-4">
                <h2 className="text-lg font-display font-extrabold text-[#2D1F13]">System Overview & Architecture</h2>
                <p className="text-xs text-gray-500 mt-1">Enterprise Event Resource Planning for Happenings.co</p>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="p-4 rounded-2xl bg-[#FAF8F5] border border-[#EFEBE4] space-y-2">
                  <h4 className="text-xs font-bold text-[#2D1F13] flex items-center gap-2">
                    <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                    <span>Real-Time PKR Financial Engine</span>
                  </h4>
                  <p className="text-xs text-gray-600 leading-relaxed">
                    Calculates Subtotals, Discounts, Advance Payments, and Net Totals in PKR without unrequested tax surcharges.
                  </p>
                </div>

                <div className="p-4 rounded-2xl bg-[#FAF8F5] border border-[#EFEBE4] space-y-2">
                  <h4 className="text-xs font-bold text-[#2D1F13] flex items-center gap-2">
                    <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                    <span>Direct Image File Uploads</span>
                  </h4>
                  <p className="text-xs text-gray-600 leading-relaxed">
                    All forms support direct file uploads (PNG, JPG, WebP up to 100MB) with instant image preview thumbnails.
                  </p>
                </div>
              </div>
            </div>
          )}

          {activeSection === "bookings" && (
            <div className="space-y-6">
              <div className="border-b border-[#EFEBE4] pb-4">
                <h2 className="text-lg font-display font-extrabold text-[#2D1F13]">Booking Engine & Quotations</h2>
                <p className="text-xs text-gray-500 mt-1">Creating event projects, adding items, and computing pricing.</p>
              </div>

              <div className="space-y-3 text-xs text-gray-600 leading-relaxed">
                <p><strong>Step 1:</strong> Navigate to <strong>Sales & Bookings</strong> and click <strong>Create Booking</strong>.</p>
                <p><strong>Step 2:</strong> Fill in client information, choose venue, and set event date.</p>
                <p><strong>Step 3:</strong> Select warehouse inventory items and sourced vendor services. Financial subtotal is auto-calculated in PKR.</p>
                <p><strong>Step 4:</strong> Upload design reference files directly using the Drag-and-Drop file uploader.</p>
              </div>
            </div>
          )}

          {activeSection === "warehouse" && (
            <div className="space-y-6">
              <div className="border-b border-[#EFEBE4] pb-4">
                <h2 className="text-lg font-display font-extrabold text-[#2D1F13]">Warehouse & Inventory Lifecycle</h2>
                <p className="text-xs text-gray-500 mt-1">Stock reservation, asset tracking, and loss/damage ledger.</p>
              </div>

              <div className="p-4 rounded-2xl bg-[#FAF8F5] border border-[#EFEBE4] space-y-2">
                <h4 className="text-xs font-bold text-[#2D1F13]">Automatic Deductions & Returns</h4>
                <p className="text-xs text-gray-600">
                  When a dispatch order is marked DISPATCHED, inventory available quantity decreases automatically. When marked RETURNED, stock is replenished.
                </p>
              </div>
            </div>
          )}

          {activeSection === "dispatch" && (
            <div className="space-y-6">
              <div className="border-b border-[#EFEBE4] pb-4">
                <h2 className="text-lg font-display font-extrabold text-[#2D1F13]">Automated Job Dispatch</h2>
                <p className="text-xs text-gray-500 mt-1">Generating printable dispatch sheets and warehouse picking lists.</p>
              </div>
              <p className="text-xs text-gray-600">
                Dispatch orders are generated automatically upon booking confirmation (`CONFIRMED`). On-ground staff can track items packed, loaded, and returned.
              </p>
            </div>
          )}

          {activeSection === "suppliers" && (
            <div className="space-y-6">
              <div className="border-b border-[#EFEBE4] pb-4">
                <h2 className="text-lg font-display font-extrabold text-[#2D1F13]">Sourced Vendor Network</h2>
                <p className="text-xs text-gray-500 mt-1">Directory of external suppliers across Karachi, Pakistan.</p>
              </div>
              <p className="text-xs text-gray-600">
                Register suppliers, assign service categories (AV, Catering, Lighting, Fabrications), upload vendor rate cards directly as files, and track PO payments.
              </p>
            </div>
          )}

          {activeSection === "finance" && (
            <div className="space-y-6">
              <div className="border-b border-[#EFEBE4] pb-4">
                <h2 className="text-lg font-display font-extrabold text-[#2D1F13]">Financial Engine & Branded Documents</h2>
                <p className="text-xs text-gray-500 mt-1">PKR Revenue Reporting & Computer-Generated Document Studio.</p>
              </div>
              <div className="p-4 rounded-2xl bg-[#FAF8F5] border border-[#EFEBE4] space-y-2">
                <h4 className="text-xs font-bold text-[#2D1F13]">Mandatory Legal Footer on Invoices</h4>
                <p className="text-xs text-gray-600 font-mono">
                  *"This is a computer-generated document requiring no signature."*
                </p>
                <p className="text-xs text-gray-500">
                  Every quotation and invoice generated by Happenings.co includes an official tracking ID (e.g., `INV-2026-8812`) and this mandatory disclaimer.
                </p>
              </div>
            </div>
          )}

          {activeSection === "security" && (
            <div className="space-y-6">
              <div className="border-b border-[#EFEBE4] pb-4">
                <h2 className="text-lg font-display font-extrabold text-[#2D1F13]">Security & RBAC Role Permissions</h2>
                <p className="text-xs text-gray-500 mt-1">Role-Based Access Control and audit trails.</p>
              </div>
              <p className="text-xs text-gray-600">
                Supported roles include `DEVELOPER`, `SUPER_ADMIN`, `ADMIN`, `EVENT_MANAGER`, `ACCOUNTANT`, `INVENTORY_MANAGER`, `STAFF`, and `CLIENT`. Switch roles anytime via the sidebar simulator.
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
