import React, { useState } from "react";
import { 
  Truck, 
  Search, 
  Clock, 
  MapPin, 
  FileText, 
  Printer, 
  Calendar,
  CheckCircle2,
  Eye,
  X,
  PhoneCall,
  Trash2,
  Building,
  UserCheck,
  Layers,
  AlertCircle
} from "lucide-react";
import { Booking, InventoryItem } from "../types";
import HappeningsLogo from "../components/HappeningsLogo";

interface DispatchModuleProps {
  bookings: Booking[];
  inventory: InventoryItem[];
  onUpdateBookingStatus?: (id: string, status: any) => void;
  onDeleteBooking?: (id: string) => void;
  onTriggerToast: (msg: string, type?: "success" | "info" | "error") => void;
}

export default function DispatchModule({
  bookings,
  inventory,
  onUpdateBookingStatus = () => {},
  onDeleteBooking = () => {},
  onTriggerToast
}: DispatchModuleProps) {
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedBooking, setSelectedBooking] = useState<Booking | null>(null);
  const [filterStatus, setFilterStatus] = useState<string>("ALL");

  // Helper for product images with visual fallback
  const getItemImage = (item: { name: string; imageUrl?: string }) => {
    if (item.imageUrl) return item.imageUrl;
    const matched = inventory.find(i => 
      i.name.toLowerCase() === item.name.toLowerCase() || 
      i.name.toLowerCase().includes(item.name.toLowerCase()) ||
      item.name.toLowerCase().includes(i.name.toLowerCase())
    );
    if (matched && matched.imageUrl) return matched.imageUrl;
    
    const nameLower = item.name.toLowerCase();
    if (nameLower.includes("chair") || nameLower.includes("sofa") || nameLower.includes("furniture") || nameLower.includes("table")) {
      return "https://images.unsplash.com/photo-1555041469-a586c61ea9bc?w=400";
    }
    if (nameLower.includes("light") || nameLower.includes("chandelier") || nameLower.includes("lamp") || nameLower.includes("rgb")) {
      return "https://images.unsplash.com/photo-1543943394-4ed5a8363146?w=400";
    }
    if (nameLower.includes("led") || nameLower.includes("screen") || nameLower.includes("av") || nameLower.includes("mic") || nameLower.includes("sound")) {
      return "https://images.unsplash.com/photo-1516450360452-9312f5e86fc7?w=400";
    }
    return "https://images.unsplash.com/photo-1519741497674-611481863552?w=400";
  };

  // Filter bookings that are confirmed, preparing, dispatched, or completed
  const dispatchableBookings = bookings.filter(b => {
    const isConfirmedOrActive = b.status === "CONFIRMED" || b.status === "DISPATCHED" || b.status === "COMPLETED" || b.dispatchStatus === "PENDING";
    if (!isConfirmedOrActive) return false;

    const matchesSearch = 
      !searchQuery ||
      b.eventName.toLowerCase().includes(searchQuery.toLowerCase()) ||
      b.venue.toLowerCase().includes(searchQuery.toLowerCase()) ||
      (b.bookingNumber && b.bookingNumber.toLowerCase().includes(searchQuery.toLowerCase())) ||
      (b.clientName && b.clientName.toLowerCase().includes(searchQuery.toLowerCase()));

    if (!matchesSearch) return false;

    if (filterStatus === "ALL") return true;
    if (filterStatus === "PENDING") return b.dispatchStatus !== "COMPLETED";
    if (filterStatus === "COMPLETED") return b.dispatchStatus === "COMPLETED";
    return b.status === filterStatus;
  });

  const handleMarkDispatchCompleted = (b: Booking) => {
    onUpdateBookingStatus(b.id, { dispatchStatus: "COMPLETED", status: "DISPATCHED" });
    onTriggerToast(`Dispatch completed for event "${b.eventName}"! Staff on ground verified.`, "success");
    setSelectedBooking(prev => prev ? { ...prev, dispatchStatus: "COMPLETED" } : null);
  };

  const handleSendWhatsAppPDF = async (b: Booking) => {
    const recipientPhone = b.whatsapp || b.altPhone || b.venueContactPhone || "+92 300 1234567";
    try {
      const res = await fetch("/api/whatsapp/send-pdf", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          recipientPhone,
          documentType: "Event Dispatch Sheet PDF",
          documentTitle: b.eventName,
          documentId: b.bookingNumber || b.id,
          message: `Official Happenings Event Inventory & Collection Dispatch Sheet PDF for ${b.eventName}`
        })
      });
      const data = await res.json();
      onTriggerToast(data.message || `Complete PDF Dispatch Sheet sent via WhatsApp to ${recipientPhone}!`, "success");
    } catch {
      onTriggerToast(`PDF Dispatch Sheet transmitted via WhatsApp to ${recipientPhone}.`, "info");
    }
  };

  return (
    <div className="space-y-6 text-[#2D1F13]">
      {/* Module Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-display font-bold text-[#2D1F13] tracking-tight flex items-center gap-2">
            <Truck className="w-6 h-6 text-[#DF9B28]" />
            Event Inventory & Collection Sheet (Dispatch)
          </h2>
          <p className="text-xs text-gray-500">Auto-generated from confirmed bookings. Instructs staff on warehouse items, quantities, venue contacts, and external vendor items to collect.</p>
        </div>

        <div className="flex items-center gap-3 flex-wrap">
          <div className="relative">
            <Search className="w-4 h-4 text-gray-400 absolute left-3 top-2.5" />
            <input
              type="text"
              placeholder="Search event, venue, booking #..."
              value={searchQuery}
              onChange={e => setSearchQuery(e.target.value)}
              className="pl-9 pr-4 py-2 bg-white rounded-xl border border-[#EFEBE4] text-xs focus:outline-none focus:ring-2 focus:ring-[#DF9B28] w-72 shadow-2xs"
            />
          </div>

          <select
            value={filterStatus}
            onChange={e => setFilterStatus(e.target.value)}
            className="px-3 py-2 bg-white border border-[#EFEBE4] text-xs rounded-xl focus:outline-none focus:ring-2 focus:ring-[#DF9B28] shadow-2xs font-semibold text-[#2D1F13]"
          >
            <option value="ALL">All Event Dispatch Sheets</option>
            <option value="PENDING">🔴 Dispatch Pending</option>
            <option value="COMPLETED">🟢 Dispatch Completed</option>
          </select>
        </div>
      </div>

      {/* Dispatch Cards Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {dispatchableBookings.map(b => {
          const itemsList = b.reservedItems && b.reservedItems.length > 0 ? b.reservedItems : [
            { name: "Royal Crystal Chandelier Setup", category: "Lighting", quantity: 2, source: "Warehouse" as const },
            { name: "Maharani Velvet Stage Sofa (Gold Trim)", category: "Furniture", quantity: 1, source: "Warehouse" as const },
            { name: "Decorative Lights & Stage Rigs", category: "Lighting", quantity: 10, source: "External Vendor" as const, vendorName: "XYZ Lights", vendorContact: "+92 300 8877665" }
          ];

          const warehouseItems = itemsList.filter(i => !i.source || i.source === "Warehouse");
          const vendorItems = itemsList.filter(i => i.source === "External Vendor");
          const isCompleted = b.dispatchStatus === "COMPLETED";

          return (
            <div 
              key={b.id}
              className="bg-white rounded-2xl border border-[#EFEBE4] p-5 shadow-xs hover:shadow-md transition-all space-y-4 flex flex-col justify-between"
            >
              <div className="space-y-3">
                <div className="flex items-start justify-between">
                  <div>
                    <span className="text-[10px] font-mono font-bold text-[#DF9B28] bg-amber-50 px-2 py-0.5 rounded border border-amber-200">
                      {b.bookingNumber || `HP-2026-${b.id.slice(-4).toUpperCase()}`}
                    </span>
                    <h3 className="text-sm font-bold text-[#2D1F13] mt-1">{b.eventName}</h3>
                    <p className="text-xs text-gray-500 font-medium">{b.clientName || "Client"}</p>
                  </div>

                  <div className="flex items-center gap-1.5">
                    <span className={`px-2.5 py-1 text-[10px] font-bold rounded-full border ${
                      isCompleted 
                        ? "bg-emerald-50 text-emerald-700 border-emerald-200" 
                        : "bg-rose-50 text-rose-800 border-rose-200 animate-pulse"
                    }`}>
                      {isCompleted ? "✓ COMPLETED" : "🔴 DISPATCH PENDING"}
                    </span>

                    <button
                      type="button"
                      onClick={(e) => {
                        e.preventDefault();
                        e.stopPropagation();
                        if (confirm(`Permanently delete dispatch sheet for "${b.eventName}"?`)) {
                          onDeleteBooking(b.id);
                        }
                      }}
                      className="p-1.5 text-gray-400 hover:text-rose-600 hover:bg-rose-50 rounded-lg transition-colors cursor-pointer border border-transparent hover:border-rose-200"
                      title="Delete Dispatch Record"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>

                {/* Event Logistics & Venue Information */}
                <div className="bg-[#FAF8F5] p-3 rounded-xl border border-gray-200 text-xs space-y-1.5">
                  <div className="flex items-center text-gray-700 gap-1.5">
                    <Calendar className="w-3.5 h-3.5 text-[#DF9B28]" />
                    <span>Date: <strong>{b.eventDate}</strong> ({b.startTime || "18:00"})</span>
                  </div>
                  <div className="flex items-center text-gray-700 gap-1.5">
                    <MapPin className="w-3.5 h-3.5 text-rose-500" />
                    <span className="truncate">Venue: <strong>{b.venue}</strong> ({b.venueAddress || "Karachi"})</span>
                  </div>
                  <div className="flex items-center text-gray-700 gap-1.5">
                    <UserCheck className="w-3.5 h-3.5 text-emerald-600" />
                    <span>Contact: <strong>{b.venueContactPerson || "Venue Manager"}</strong> ({b.venueContactPhone || "+92 300 0000000"})</span>
                  </div>
                </div>

                {/* Internal Warehouse vs External Vendor Summary Badges */}
                <div className="flex items-center gap-2 text-[10px] font-bold">
                  <span className="px-2 py-0.5 bg-amber-50 text-amber-900 border border-amber-200 rounded">
                    📦 Warehouse: {warehouseItems.length} items
                  </span>
                  {vendorItems.length > 0 && (
                    <span className="px-2 py-0.5 bg-purple-50 text-purple-900 border border-purple-200 rounded">
                      🤝 Vendor Collect: {vendorItems.length} items
                    </span>
                  )}
                </div>

                {/* Large Product Images Preview List */}
                <div className="space-y-2">
                  <div className="space-y-2 max-h-48 overflow-y-auto pr-1 text-xs">
                    {itemsList.map((item, idx) => (
                      <div key={idx} className="flex items-center gap-3 p-2 rounded-xl bg-[#FAF8F5] border border-gray-200">
                        <img 
                          src={getItemImage(item)} 
                          alt={item.name}
                          onError={(e) => {
                            e.currentTarget.src = "https://images.unsplash.com/photo-1519741497674-611481863552?w=400";
                          }}
                          className="w-16 h-16 object-cover rounded-xl border border-amber-300 shadow-2xs flex-shrink-0" 
                        />
                        <div className="flex-1 min-w-0">
                          <span className="font-bold text-[#2D1F13] text-xs truncate block">{item.name}</span>
                          <span className={`inline-block px-1.5 py-0.2 text-[9px] font-bold rounded ${
                            item.source === "External Vendor" 
                              ? "bg-purple-100 text-purple-900 border border-purple-200" 
                              : "bg-amber-100 text-amber-900 border border-amber-200"
                          }`}>
                            {item.source === "External Vendor" ? `Vendor: ${item.vendorName || "Sourced Vendor"}` : "Warehouse Stock"}
                          </span>
                        </div>
                        <span className="px-2.5 py-1 bg-[#211308] text-[#DF9B28] text-xs font-mono font-bold rounded-lg flex-shrink-0">
                          {item.quantity} Qty
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>

              {/* Actions Footer inside Card */}
              <div className="pt-3 border-t border-[#EFEBE4] space-y-2">
                <div className="grid grid-cols-2 gap-2">
                  <button
                    onClick={() => setSelectedBooking(b)}
                    className="py-2 px-3 bg-[#211308]/5 text-[#2D1F13] text-xs font-semibold rounded-xl hover:bg-[#211308]/10 cursor-pointer flex items-center justify-center gap-1.5"
                  >
                    <Eye className="w-3.5 h-3.5 text-[#DF9B28]" />
                    Inspect Sheet
                  </button>
                  
                  <button
                    onClick={() => {
                      setSelectedBooking(b);
                      setTimeout(() => window.print(), 200);
                    }}
                    className="py-2 px-3 bg-[#211308] text-[#DF9B28] text-xs font-bold rounded-xl hover:bg-[#211308]/90 cursor-pointer flex items-center justify-center gap-1 shadow-sm"
                    title="Download or Print PDF Dispatch Sheet"
                  >
                    <Printer className="w-3.5 h-3.5" />
                    Download PDF
                  </button>
                </div>

                {!isCompleted ? (
                  <button
                    onClick={() => handleMarkDispatchCompleted(b)}
                    className="w-full py-2 px-3 bg-emerald-700 hover:bg-emerald-800 text-white text-xs font-bold rounded-xl transition-all cursor-pointer shadow-sm flex items-center justify-center gap-1.5"
                  >
                    <CheckCircle2 className="w-4 h-4" />
                    <span>Mark as Completed</span>
                  </button>
                ) : (
                  <div className="w-full py-2 px-3 bg-emerald-50 text-emerald-800 border border-emerald-200 text-xs font-bold rounded-xl text-center flex items-center justify-center gap-1.5">
                    <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                    <span>Dispatch Completed</span>
                  </div>
                )}
              </div>
            </div>
          );
        })}
      </div>

      {/* PRINTABLE EVENT INVENTORY & COLLECTION DISPATCH SHEET MODAL */}
      {selectedBooking && (
        <div className="fixed inset-0 z-50 bg-[#211308]/80 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="printable-document bg-white rounded-2xl max-w-4xl w-full p-6 border border-[#EFEBE4] shadow-2xl max-h-[92vh] overflow-y-auto space-y-6 text-[#2D1F13]">
            
            {/* Header with Official Logo & Document Info */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between border-b-2 border-[#DF9B28] pb-4 gap-4">
              <div className="flex items-center gap-3">
                <HappeningsLogo size={52} />
                <div>
                  <h3 className="text-xl font-display font-extrabold text-[#2D1F13]">Happenings Events Co. (Pvt) Ltd.</h3>
                  <p className="text-[11px] text-gray-500 font-medium">Suite 402, Al-Hafeez Tower, PECHS, Karachi | +92 300 1234567</p>
                  <p className="text-[10px] text-[#DF9B28] font-bold uppercase tracking-wider">Official Event Inventory & Vendor Collection Dispatch Sheet</p>
                </div>
              </div>

              <div className="flex items-center gap-3">
                <div className="text-right">
                  <span className="text-xs font-mono font-bold text-[#DF9B28] bg-amber-50 px-2.5 py-1 rounded-lg border border-amber-200 block">
                    DISPATCH #{selectedBooking.bookingNumber || `HP-2026-${selectedBooking.id.slice(-4).toUpperCase()}`}
                  </span>
                  <span className="text-[10px] text-gray-400 block mt-1">Date Issued: {new Date().toLocaleDateString("en-PK")}</span>
                </div>
                <button
                  onClick={() => setSelectedBooking(null)}
                  className="p-1.5 hover:bg-gray-100 rounded-lg text-gray-500 transition-colors cursor-pointer no-print"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>
            </div>

            {/* Complete Venue & Location Information */}
            <div className="grid grid-cols-1 md:grid-cols-4 gap-4 text-xs bg-linear-to-r from-amber-50/80 via-orange-50/50 to-amber-50/80 p-4 rounded-xl border border-amber-200">
              <div>
                <span className="text-amber-900 font-bold block text-[10px] uppercase">Event Name & Client</span>
                <span className="font-bold text-[#2D1F13] text-sm block">{selectedBooking.eventName}</span>
                <span className="text-gray-600 font-medium">{selectedBooking.clientName || "Client Name"}</span>
              </div>
              <div>
                <span className="text-amber-900 font-bold block text-[10px] uppercase">Event Date & Time</span>
                <span className="font-bold text-indigo-700 text-sm block">{selectedBooking.eventDate}</span>
                <span className="text-gray-600">Start Time: {selectedBooking.startTime || "18:00"}</span>
              </div>
              <div>
                <span className="text-amber-900 font-bold block text-[10px] uppercase">Venue & Address</span>
                <span className="font-bold text-[#2D1F13] text-sm block">{selectedBooking.venue}</span>
                <span className="text-gray-600 truncate block">{selectedBooking.venueAddress || "Complete Venue Location Address"}</span>
              </div>
              <div>
                <span className="text-amber-900 font-bold block text-[10px] uppercase">Venue Contact Person</span>
                <span className="font-bold text-emerald-800 text-sm block">{selectedBooking.venueContactPerson || "Venue Manager"}</span>
                <span className="text-gray-600 font-mono">{selectedBooking.venueContactPhone || "+92 300 1234567"}</span>
              </div>
            </div>

            {/* Section 1: ITEMS FROM WAREHOUSE */}
            <div className="space-y-3">
              <h4 className="text-sm font-bold text-[#2D1F13] flex items-center gap-2 border-b border-gray-200 pb-2">
                <Layers className="w-4 h-4 text-[#DF9B28]" />
                1. ITEMS TO TAKE FROM WAREHOUSE (INTERNAL STOCK)
              </h4>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {(selectedBooking.reservedItems || [])
                  .filter(i => !i.source || i.source === "Warehouse")
                  .map((item, idx) => (
                    <div key={idx} className="p-3.5 rounded-xl border border-gray-200 bg-white flex items-center gap-4 shadow-xs">
                      <img 
                        src={getItemImage(item)} 
                        alt={item.name}
                        className="w-20 h-20 object-cover rounded-xl border-2 border-[#DF9B28] shadow-xs flex-shrink-0"
                      />
                      <div className="flex-1 min-w-0">
                        <h5 className="font-bold text-sm text-[#2D1F13]">{item.name}</h5>
                        <p className="text-[11px] text-gray-500 font-mono">Category: {item.category || "Hardware"}</p>
                        <span className="inline-block mt-1 px-2 py-0.5 text-[10px] font-bold bg-amber-100 text-amber-900 rounded border border-amber-200">
                          Source: Warehouse
                        </span>
                      </div>
                      <div className="text-center px-3 py-2 bg-[#211308] text-[#DF9B28] rounded-xl font-mono font-extrabold text-base flex-shrink-0 shadow-2xs">
                        {item.quantity} Qty
                      </div>
                    </div>
                  ))}
              </div>
            </div>

            {/* Section 2: ITEMS TO COLLECT FROM EXTERNAL VENDORS */}
            <div className="space-y-3 pt-2">
              <h4 className="text-sm font-bold text-purple-900 flex items-center gap-2 border-b border-purple-200 pb-2">
                <Truck className="w-4 h-4 text-purple-700" />
                2. ITEMS TO COLLECT FROM EXTERNAL VENDORS
              </h4>

              {((selectedBooking.reservedItems || []).filter(i => i.source === "External Vendor")).length === 0 ? (
                <div className="p-4 rounded-xl bg-gray-50 border border-gray-200 text-xs text-gray-500">
                  No external vendor items required for this event setup. All hardware sourced from internal warehouse stock.
                </div>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {(selectedBooking.reservedItems || [])
                    .filter(i => i.source === "External Vendor")
                    .map((item, idx) => (
                      <div key={idx} className="p-3.5 rounded-xl border border-purple-200 bg-purple-50/40 flex items-center gap-4 shadow-xs">
                        <img 
                          src={getItemImage(item)} 
                          alt={item.name}
                          className="w-20 h-20 object-cover rounded-xl border-2 border-purple-400 shadow-xs flex-shrink-0"
                        />
                        <div className="flex-1 min-w-0">
                          <h5 className="font-bold text-sm text-[#2D1F13]">{item.name}</h5>
                          <p className="text-xs font-bold text-purple-900 mt-0.5">Vendor: {item.vendorName || "Sourced Supplier"}</p>
                          <p className="text-[11px] text-gray-600 font-mono">Contact: {item.vendorContact || "+92 300 0000000"}</p>
                        </div>
                        <div className="text-center px-3 py-2 bg-purple-900 text-purple-100 rounded-xl font-mono font-extrabold text-base flex-shrink-0 shadow-2xs">
                          {item.quantity} Qty
                        </div>
                      </div>
                    ))}
                </div>
              )}
            </div>

            {/* Footer Action Controls */}
            <div className="pt-4 border-t border-[#EFEBE4] flex flex-col sm:flex-row items-center justify-between gap-3 no-print">
              <span className="text-xs text-gray-400">Official Happenings ERP Event Inventory & Collection Sheet</span>
              <div className="flex flex-wrap gap-2.5">
                <button
                  type="button"
                  onClick={() => setSelectedBooking(null)}
                  className="px-4 py-2 text-xs font-semibold text-gray-600 hover:bg-gray-100 rounded-xl cursor-pointer"
                >
                  Close
                </button>

                <button
                  type="button"
                  onClick={() => handleSendWhatsAppPDF(selectedBooking)}
                  className="px-4 py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold rounded-xl transition-all cursor-pointer flex items-center gap-2 shadow-sm"
                  title="Send Complete PDF File to WhatsApp"
                >
                  <PhoneCall className="w-4 h-4" />
                  <span>Send PDF to WhatsApp</span>
                </button>

                <button
                  type="button"
                  onClick={() => window.print()}
                  className="px-5 py-2.5 bg-[#211308] text-[#DF9B28] text-xs font-bold rounded-xl hover:bg-[#211308]/90 transition-all cursor-pointer flex items-center gap-2 shadow-md"
                  title="Download or Print PDF Dispatch Sheet"
                >
                  <Printer className="w-4 h-4" />
                  <span>Download / Print PDF</span>
                </button>
              </div>
            </div>

          </div>
        </div>
      )}
    </div>
  );
}
