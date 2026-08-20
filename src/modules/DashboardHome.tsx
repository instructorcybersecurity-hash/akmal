import React, { useState } from "react";
import { 
  Calendar as CalendarIcon, 
  ChevronLeft, 
  ChevronRight, 
  AlertTriangle, 
  Clock, 
  Users, 
  X,
  Plus,
  Sparkles,
  CalendarCheck,
  CheckCircle2,
  PhoneCall,
  Truck,
  FileText,
  DollarSign
} from "lucide-react";
import { Booking, EventOperations, InventoryItem, FinancialTransaction } from "../types";

interface DashboardProps {
  bookings: Booking[];
  events: EventOperations[];
  inventory: InventoryItem[];
  transactions: FinancialTransaction[];
  staffCount: number;
  notifications: any[];
  onNavigate: (tab: string) => void;
  onUpdateBookingStatus?: (id: string, updates: any) => void;
}

export default function DashboardHome({
  bookings,
  events,
  inventory,
  transactions,
  staffCount,
  notifications,
  onNavigate,
  onUpdateBookingStatus = () => {},
}: DashboardProps) {
  const [currentMonth, setCurrentMonth] = useState(new Date());
  const [selectedDateDetails, setSelectedDateDetails] = useState<{
    dateStr: string;
    dayBookings: Booking[];
  } | null>(null);

  // Date helper calculations
  const todayStr = new Date().toISOString().split("T")[0];
  const tomorrowDateObj = new Date(Date.now() + 86400000);
  const tomorrowStr = tomorrowDateObj.toISOString().split("T")[0];

  // REAL OPERATIONAL ALERTS CALCULATION

  // 1. Tomorrow's Vendor Confirmation Pending
  const tomorrowVendorBookings = bookings.filter(b => {
    if (b.eventDate !== tomorrowStr && b.eventDate !== todayStr) return false;
    if (b.status !== "CONFIRMED") return false;
    const hasExternalItems = (b.reservedItems || []).some(i => i.source === "External Vendor");
    return hasExternalItems && !b.vendorConfirmed;
  });

  // 2. Dispatch Pending Alert
  const pendingDispatchBookings = bookings.filter(b => b.status === "CONFIRMED" && b.dispatchStatus !== "COMPLETED");

  // 3. Quotation Pending Alert
  const pendingQuotationBookings = bookings.filter(b => b.status === "INQUIRY");

  // 4. Low Stock Shortages Alert
  const lowStockItems = inventory.filter(i => (i.availableQuantity ?? (i.stockQuantity - (i.reservedQuantity || 0))) < 5);

  // 5. Pending Payments Alert
  const pendingPaymentBookings = bookings.filter(b => (b.remainingBalance || 0) > 0);

  // Helper handler for Vendor Confirmation "Yes" button
  const handleConfirmVendorForEvent = (bookingId: string) => {
    onUpdateBookingStatus(bookingId, { vendorConfirmed: true, vendorConfirmedAt: new Date().toISOString() });
    alert("Vendor confirmation marked as CONFIRMED for tomorrow's event!");
  };

  // Calendar Grid Generation logic
  const year = currentMonth.getFullYear();
  const month = currentMonth.getMonth();

  const firstDayOfMonth = new Date(year, month, 1);
  const lastDayOfMonth = new Date(year, month + 1, 0);

  const startDayOfWeek = firstDayOfMonth.getDay(); // 0 = Sun
  const totalDaysInMonth = lastDayOfMonth.getDate();

  const prevMonthDays = [];
  for (let i = 0; i < startDayOfWeek; i++) {
    prevMonthDays.push(null);
  }

  const daysArray = [];
  for (let i = 1; i <= totalDaysInMonth; i++) {
    daysArray.push(i);
  }

  const monthNames = [
    "January", "February", "March", "April", "May", "June",
    "July", "August", "September", "October", "November", "December"
  ];

  const handleMonthPrev = () => {
    setCurrentMonth(new Date(year, month - 1, 1));
  };

  const handleMonthNext = () => {
    setCurrentMonth(new Date(year, month + 1, 1));
  };

  const handleTodayClick = () => {
    setCurrentMonth(new Date());
  };

  const getDateStr = (dayNum: number) => {
    const m = (month + 1).toString().padStart(2, "0");
    const d = dayNum.toString().padStart(2, "0");
    return `${year}-${m}-${d}`;
  };

  const handleDateClick = (dayNum: number) => {
    const dateStr = getDateStr(dayNum);
    const dayBookings = bookings.filter((b) => b.eventDate === dateStr);

    setSelectedDateDetails({
      dateStr,
      dayBookings
    });
  };

  return (
    <div className="space-y-6 text-[#2D1F13]">
      {/* Header */}
      <div className="relative p-6 rounded-2xl bg-linear-to-r from-[#1A0E06] via-[#28170B] to-[#1A0E06] text-[#FAF8F5] shadow-xl border border-[#DF9B28]/25 flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <h1 className="text-2xl font-display font-bold text-white tracking-tight flex items-center gap-2">
            Happenings <span className="text-[#DF9B28]">Events Operations ERP</span>
          </h1>
          <p className="text-xs text-[#DF9B28]/80 font-medium mt-0.5">Automated Event Management • Single Source of Truth • Real-Time Inventory & Dispatch</p>
        </div>

        <div className="flex items-center gap-3">
          <button
            onClick={() => onNavigate("bookings")}
            className="px-4 py-2 rounded-xl bg-[#DF9B28] hover:bg-[#c88820] text-[#211308] font-bold text-xs flex items-center gap-2 shadow-md transition-all cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            New Booking Form
          </button>
        </div>
      </div>

      {/* AUTOMATED VENDOR REMINDER ALERT BANNER (FOR TOMORROW'S EVENT) */}
      {tomorrowVendorBookings.length > 0 && (
        <div className="p-4 rounded-2xl bg-rose-50 border-2 border-rose-400 shadow-md flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
          <div className="flex items-start gap-3">
            <div className="p-2.5 rounded-xl bg-rose-600 text-white flex-shrink-0 animate-pulse">
              <PhoneCall className="w-5 h-5" />
            </div>
            <div>
              <span className="text-[10px] font-mono font-extrabold text-rose-800 bg-rose-100 px-2 py-0.5 rounded border border-rose-300 uppercase">
                CRITICAL VENDOR REMINDER FOR TOMORROW
              </span>
              <h3 className="text-sm font-bold text-rose-950 mt-0.5">
                Tomorrow's Event — External Vendor Confirmation Required!
              </h3>
              <p className="text-xs text-rose-800 font-medium">
                Event: <strong>{tomorrowVendorBookings[0].eventName}</strong> ({tomorrowVendorBookings[0].eventDate}) at {tomorrowVendorBookings[0].venue}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-3 w-full sm:w-auto justify-end">
            <span className="text-xs font-bold text-rose-900">Is Vendor Confirmed?</span>
            <button
              onClick={() => handleConfirmVendorForEvent(tomorrowVendorBookings[0].id)}
              className="px-5 py-2.5 bg-emerald-700 hover:bg-emerald-800 text-white text-xs font-extrabold rounded-xl shadow-md transition-all cursor-pointer flex items-center gap-1.5"
            >
              <CheckCircle2 className="w-4 h-4" />
              <span>YES — CONFIRM VENDOR</span>
            </button>
          </div>
        </div>
      )}

      {/* REAL ACTIONABLE OPERATIONAL ALERTS GRID */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-4">
        {/* Pending Dispatch Sheet */}
        <div 
          onClick={() => onNavigate("dispatch")}
          className={`p-4 rounded-2xl border shadow-xs transition-all cursor-pointer group ${
            pendingDispatchBookings.length > 0
              ? "bg-amber-50/80 border-amber-300 hover:shadow-md"
              : "bg-white border-[#EFEBE4]"
          }`}
        >
          <div className="flex items-center justify-between text-gray-500">
            <span className="text-[10px] font-mono uppercase tracking-wider font-semibold text-amber-900">Dispatch Pending</span>
            <div className="p-1.5 rounded-lg bg-amber-100 text-amber-800">
              <Truck className="w-3.5 h-3.5" />
            </div>
          </div>
          <h3 className="text-2xl font-extrabold font-display text-amber-950 mt-2">{pendingDispatchBookings.length}</h3>
          <p className="text-[9px] text-amber-800 font-medium mt-1">Pending Event Inventory Sheets</p>
        </div>

        {/* Vendor Confirmation Required */}
        <div 
          onClick={() => onNavigate("dispatch")}
          className={`p-4 rounded-2xl border shadow-xs transition-all cursor-pointer group ${
            tomorrowVendorBookings.length > 0
              ? "bg-rose-50 border-rose-300 hover:shadow-md"
              : "bg-white border-[#EFEBE4]"
          }`}
        >
          <div className="flex items-center justify-between text-gray-500">
            <span className="text-[10px] font-mono uppercase tracking-wider font-semibold text-rose-900">Vendor Unconfirmed</span>
            <div className="p-1.5 rounded-lg bg-rose-100 text-rose-700">
              <AlertTriangle className="w-3.5 h-3.5" />
            </div>
          </div>
          <h3 className="text-2xl font-extrabold font-display text-rose-950 mt-2">{tomorrowVendorBookings.length}</h3>
          <p className="text-[9px] text-rose-800 font-medium mt-1">Tomorrow's Vendor Reminders</p>
        </div>

        {/* Quotation Pending */}
        <div 
          onClick={() => onNavigate("bookings")}
          className="p-4 rounded-2xl bg-white border border-[#EFEBE4] shadow-xs hover:shadow-md hover:border-[#DF9B28] transition-all cursor-pointer group"
        >
          <div className="flex items-center justify-between text-gray-500">
            <span className="text-[10px] font-mono uppercase tracking-wider font-semibold text-gray-400">Quotes Pending</span>
            <div className="p-1.5 rounded-lg bg-amber-50 text-amber-600">
              <FileText className="w-3.5 h-3.5" />
            </div>
          </div>
          <h3 className="text-2xl font-extrabold font-display text-[#2D1F13] mt-2">{pendingQuotationBookings.length}</h3>
          <p className="text-[9px] text-gray-400 font-medium mt-1">Inquiry Status Bookings</p>
        </div>

        {/* Stock Shortage Alert */}
        <div 
          onClick={() => onNavigate("inventory")}
          className={`p-4 rounded-2xl border shadow-xs transition-all cursor-pointer group ${
            lowStockItems.length > 0
              ? "bg-purple-50/80 border-purple-200 hover:shadow-md"
              : "bg-white border-[#EFEBE4]"
          }`}
        >
          <div className="flex items-center justify-between text-gray-500">
            <span className="text-[10px] font-mono uppercase tracking-wider font-semibold text-purple-900">Stock Shortages</span>
            <div className="p-1.5 rounded-lg bg-purple-100 text-purple-700">
              <Sparkles className="w-3.5 h-3.5" />
            </div>
          </div>
          <h3 className="text-2xl font-extrabold font-display text-purple-950 mt-2">{lowStockItems.length}</h3>
          <p className="text-[9px] text-purple-800 font-medium mt-1">Items Below 5 Available</p>
        </div>

        {/* Real Pending Payments */}
        <div 
          onClick={() => onNavigate("financials")}
          className="p-4 rounded-2xl bg-white border border-[#EFEBE4] shadow-xs hover:shadow-md hover:border-emerald-300 transition-all cursor-pointer group"
        >
          <div className="flex items-center justify-between text-gray-500">
            <span className="text-[10px] font-mono uppercase tracking-wider font-semibold text-gray-400">Pending Balances</span>
            <div className="p-1.5 rounded-lg bg-emerald-50 text-emerald-600">
              <DollarSign className="w-3.5 h-3.5" />
            </div>
          </div>
          <h3 className="text-2xl font-extrabold font-display text-emerald-950 mt-2">{pendingPaymentBookings.length}</h3>
          <p className="text-[9px] text-emerald-800 font-medium mt-1">Uncollected Client Dues</p>
        </div>
      </div>

      {/* Main Interactive Calendar & Side Panel */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Main Central Calendar View */}
        <div className="lg:col-span-2 space-y-6">
          <div className="p-6 rounded-2xl bg-white border border-[#EFEBE4] shadow-xs">
            {/* Calendar Header Controls */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-5 pb-4 border-b border-gray-100">
              <div className="flex items-center gap-3">
                <h2 className="text-xl font-display font-extrabold text-[#2D1F13]">
                  {monthNames[month]} {year}
                </h2>
                <button
                  onClick={handleTodayClick}
                  className="px-3 py-1 rounded-lg bg-[#FAF8F5] border border-[#EFEBE4] hover:bg-amber-50 hover:text-amber-900 text-gray-700 text-xs font-bold transition-all cursor-pointer"
                >
                  Today
                </button>
              </div>

              <div className="flex items-center gap-2">
                <button
                  onClick={handleMonthPrev}
                  className="p-2 rounded-xl border border-gray-200 hover:bg-gray-50 text-gray-600 transition-all cursor-pointer active:scale-95"
                >
                  <ChevronLeft className="w-4 h-4" />
                </button>
                <button
                  onClick={handleMonthNext}
                  className="p-2 rounded-xl border border-gray-200 hover:bg-gray-50 text-gray-600 transition-all cursor-pointer active:scale-95"
                >
                  <ChevronRight className="w-4 h-4" />
                </button>
              </div>
            </div>

            {/* Calendar Legend: Red, Amber, Green */}
            <div className="flex flex-wrap items-center gap-4 text-xs font-medium pb-4 mb-2">
              <div className="flex items-center gap-1.5">
                <span className="w-2.5 h-2.5 rounded-full bg-rose-600 inline-block ring-2 ring-rose-100" />
                <span className="text-rose-900 font-bold text-[11px]">Red: Vendor Not Confirmed</span>
              </div>
              <div className="flex items-center gap-1.5">
                <span className="w-2.5 h-2.5 rounded-full bg-amber-500 inline-block ring-2 ring-amber-100" />
                <span className="text-amber-900 font-bold text-[11px]">Amber: Action / Dispatch Pending</span>
              </div>
              <div className="flex items-center gap-1.5">
                <span className="w-2.5 h-2.5 rounded-full bg-emerald-600 inline-block ring-2 ring-emerald-100" />
                <span className="text-emerald-900 font-bold text-[11px]">Green: Fully Ready & Confirmed</span>
              </div>
            </div>

            {/* Weekday Labels */}
            <div className="grid grid-cols-7 gap-1 text-center font-mono text-[11px] font-bold text-gray-400 py-2.5 bg-[#FAF8F5] rounded-xl border border-[#EFEBE4]/60 mb-2">
              <div>SUN</div>
              <div>MON</div>
              <div>TUE</div>
              <div>WED</div>
              <div>THU</div>
              <div>FRI</div>
              <div>SAT</div>
            </div>

            {/* Calendar Days Grid */}
            <div className="grid grid-cols-7 gap-2">
              {prevMonthDays.map((_, idx) => (
                <div key={`empty-${idx}`} className="h-20 sm:h-24 rounded-xl bg-gray-50/40 border border-gray-100/50 opacity-30" />
              ))}

              {daysArray.map((dayNum) => {
                const dateStr = getDateStr(dayNum);
                const dayBookings = bookings.filter((b) => b.eventDate === dateStr && b.status === "CONFIRMED");
                const isToday = dateStr === todayStr;

                let cellBg = "bg-white hover:bg-emerald-50/30 border-gray-200/80";
                let badgeClass = "bg-gray-100 text-gray-700 border-gray-200";
                let statusLabel = "Available";
                let dotColor = "bg-emerald-500";

                if (dayBookings.length > 0) {
                  const b = dayBookings[0];
                  const hasExternalItems = (b.reservedItems || []).some(i => i.source === "External Vendor");
                  const isVendorUnconfirmed = hasExternalItems && !b.vendorConfirmed;
                  const isDispatchPending = b.dispatchStatus !== "COMPLETED";

                  if (isVendorUnconfirmed) {
                    cellBg = "bg-rose-50/80 hover:bg-rose-100/90 border-rose-300 shadow-xs";
                    badgeClass = "bg-rose-100 text-rose-950 border-rose-300 font-extrabold";
                    statusLabel = `Vendor Unconfirmed!`;
                    dotColor = "bg-rose-600";
                  } else if (isDispatchPending) {
                    cellBg = "bg-amber-50/80 hover:bg-amber-100/90 border-amber-300 shadow-xs";
                    badgeClass = "bg-amber-100 text-amber-950 border-amber-300 font-extrabold";
                    statusLabel = `Dispatch Pending`;
                    dotColor = "bg-amber-600";
                  } else {
                    cellBg = "bg-emerald-50/70 hover:bg-emerald-100/80 border-emerald-300 shadow-xs";
                    badgeClass = "bg-emerald-100 text-emerald-950 border-emerald-300 font-extrabold";
                    statusLabel = `✓ Ready & Confirmed`;
                    dotColor = "bg-emerald-600";
                  }
                }

                return (
                  <div
                    key={dateStr}
                    onClick={() => handleDateClick(dayNum)}
                    className={`h-20 sm:h-24 p-2 rounded-xl border transition-all cursor-pointer flex flex-col justify-between relative group ${cellBg} ${
                      isToday ? "ring-2 ring-[#DF9B28] ring-offset-1 border-[#DF9B28] shadow-sm" : ""
                    }`}
                  >
                    <div className="flex justify-between items-center">
                      <span className={`text-xs font-bold font-mono ${isToday ? "text-[#DF9B28] text-sm" : "text-gray-700"}`}>
                        {dayNum}
                      </span>
                      {isToday && (
                        <span className="text-[8px] font-mono bg-[#211308] text-[#DF9B28] font-bold px-1.5 py-0.5 rounded-md uppercase border border-[#DF9B28]/30">
                          Today
                        </span>
                      )}
                    </div>

                    {dayBookings.length > 0 ? (
                      <div className="space-y-1">
                        <div className={`flex items-center gap-1 px-1.5 py-0.5 rounded-md border text-[9px] ${badgeClass}`}>
                          <span className={`w-1.5 h-1.5 rounded-full flex-shrink-0 ${dotColor}`} />
                          <span className="truncate leading-tight font-extrabold">
                            {statusLabel}
                          </span>
                        </div>
                        <p className="text-[9px] text-[#2D1F13] font-bold truncate hidden sm:block px-0.5">
                          {dayBookings[0].eventName}
                        </p>
                      </div>
                    ) : (
                      <div className="flex items-center gap-1.5 opacity-70 text-[10px] text-emerald-700 px-1 py-0.5">
                        <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 flex-shrink-0" />
                        <span className="hidden sm:inline font-medium">Available</span>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        </div>

        {/* Right Sidebar Widgets */}
        <div className="space-y-6">
          {/* Active Operational Alerts Summary Box */}
          <div className="p-5 rounded-2xl bg-white border border-[#EFEBE4] shadow-sm space-y-3">
            <h4 className="text-sm font-display font-bold text-[#2D1F13] flex items-center gap-2">
              <AlertTriangle className="w-4 h-4 text-[#DF9B28]" />
              Real Operational Dashboard Alerts
            </h4>

            <div className="space-y-2 text-xs">
              {pendingDispatchBookings.length > 0 && (
                <div 
                  onClick={() => onNavigate("dispatch")}
                  className="p-3 rounded-xl bg-amber-50 border border-amber-200 text-amber-900 flex items-center justify-between cursor-pointer hover:bg-amber-100 transition-colors"
                >
                  <span className="font-semibold">📦 {pendingDispatchBookings.length} Dispatch Sheets Pending</span>
                  <span className="text-[10px] font-bold underline text-amber-800">Inspect &rarr;</span>
                </div>
              )}

              {tomorrowVendorBookings.length > 0 && (
                <div 
                  onClick={() => onNavigate("dispatch")}
                  className="p-3 rounded-xl bg-rose-50 border border-rose-200 text-rose-900 flex items-center justify-between cursor-pointer hover:bg-rose-100 transition-colors"
                >
                  <span className="font-semibold">📞 Vendor Confirmation Required</span>
                  <span className="text-[10px] font-bold underline text-rose-800">Confirm &rarr;</span>
                </div>
              )}

              {lowStockItems.length > 0 && (
                <div 
                  onClick={() => onNavigate("inventory")}
                  className="p-3 rounded-xl bg-purple-50 border border-purple-200 text-purple-900 flex items-center justify-between cursor-pointer hover:bg-purple-100 transition-colors"
                >
                  <span className="font-semibold">⚠️ {lowStockItems.length} Warehouse Stock Shortages</span>
                  <span className="text-[10px] font-bold underline text-purple-800">Refill &rarr;</span>
                </div>
              )}

              {pendingDispatchBookings.length === 0 && tomorrowVendorBookings.length === 0 && lowStockItems.length === 0 && (
                <div className="p-4 rounded-xl bg-emerald-50 text-emerald-900 text-xs font-semibold text-center border border-emerald-200">
                  ✓ All Event Operations & Vendor Requirements Clear
                </div>
              )}
            </div>
          </div>

          {/* Staff On Duty Capacity */}
          <div 
            onClick={() => onNavigate("staff")}
            className="p-6 rounded-2xl bg-white border border-[#EFEBE4] hover:border-[#DF9B28]/60 shadow-sm text-xs cursor-pointer transition-all group"
          >
            <div className="flex justify-between items-center mb-3">
              <h4 className="text-base font-display font-bold text-[#2D1F13] flex items-center gap-2">
                <Users className="w-4 h-4 text-emerald-600" />
                Staff On Duty
              </h4>
              <span className="text-[10px] font-bold text-[#DF9B28] group-hover:underline">View Roster &rarr;</span>
            </div>
            <div className="bg-[#FAF8F5] p-3 rounded-xl border border-[#EFEBE4] flex justify-between items-center">
              <div>
                <p className="text-gray-500 font-medium">Rostered Personnel</p>
                <p className="text-lg font-bold font-display text-[#2D1F13] mt-0.5">{staffCount} Active Technicians</p>
              </div>
              <div className="text-right">
                <p className="text-emerald-600 font-mono font-bold">● 100% Active</p>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Date Details Modal Drawer */}
      {selectedDateDetails && (
        <div className="fixed inset-0 bg-[#211308]/80 backdrop-blur-xs z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-lg w-full p-6 shadow-2xl border border-gray-100 space-y-4 max-h-[90vh] overflow-y-auto">
            <div className="flex justify-between items-center border-b border-gray-100 pb-3">
              <div>
                <span className="text-[10px] font-mono text-[#DF9B28] font-bold uppercase tracking-wider">
                  Confirmed Event Details
                </span>
                <h3 className="text-lg font-display font-extrabold text-[#2D1F13]">
                  Date: {selectedDateDetails.dateStr}
                </h3>
              </div>
              <button
                onClick={() => setSelectedDateDetails(null)}
                className="p-1.5 text-gray-400 hover:text-gray-700 rounded-full hover:bg-gray-100 transition-all cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {selectedDateDetails.dayBookings.length === 0 ? (
              <div className="p-8 text-center text-xs text-gray-400 bg-gray-50 rounded-2xl">
                No confirmed events scheduled for this date.
              </div>
            ) : (
              <div className="space-y-4">
                {selectedDateDetails.dayBookings.map((b) => (
                  <div key={b.id} className="p-4 rounded-2xl bg-[#FAF8F5] border border-[#EFEBE4] space-y-2 text-xs">
                    <div className="flex justify-between items-start">
                      <h4 className="font-bold text-sm text-[#2D1F13]">{b.eventName}</h4>
                      <span className="px-2 py-0.5 rounded text-[10px] font-mono font-bold bg-amber-100 text-amber-800">
                        {b.status}
                      </span>
                    </div>

                    <div className="grid grid-cols-2 gap-2 text-gray-600 pt-1">
                      <p>Category: <strong className="text-gray-800">{b.eventCategory || "Event"}</strong></p>
                      <p>Venue: <strong className="text-gray-800">{b.venue}</strong></p>
                      <p>Client: <strong className="text-gray-800">{b.clientName || "Client"}</strong></p>
                      <p>Dispatch: <strong className="text-emerald-700">{b.dispatchStatus || "PENDING"}</strong></p>
                    </div>
                  </div>
                ))}
              </div>
            )}

            <div className="pt-2 flex justify-end gap-2">
              <button
                onClick={() => {
                  setSelectedDateDetails(null);
                  onNavigate("bookings");
                }}
                className="px-4 py-2 rounded-xl bg-[#211308] hover:bg-[#DF9B28] text-white hover:text-[#211308] text-xs font-bold transition-all cursor-pointer"
              >
                Manage Bookings
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
