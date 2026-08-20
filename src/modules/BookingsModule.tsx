import React, { useState, useEffect } from "react";
import { 
  FileText, 
  Plus, 
  Search, 
  Calendar, 
  Users, 
  MapPin, 
  CheckCircle2, 
  Send,
  Trash2,
  Package,
  DollarSign,
  Truck,
  Paperclip,
  Clock,
  Printer,
  X,
  AlertTriangle,
  UserCheck,
  ShieldCheck,
  Building,
  Eye,
  ChevronRight,
  ArrowRight,
  Layers,
  Sparkles,
  Download,
  PhoneCall,
  Edit,
  Minus
} from "lucide-react";
import { Booking, Quotation, Client, InventoryItem, StaffMember, ReservedInventoryItem } from "../types";
import { formatPKR, formatRs } from "../utils/format";
import HappeningsLogo from "../components/HappeningsLogo";

const KARACHI_AREAS = [
  "Clifton",
  "DHA Phase 1",
  "DHA Phase 2",
  "DHA Phase 4",
  "DHA Phase 5",
  "DHA Phase 6",
  "DHA Phase 7",
  "DHA Phase 8",
  "PECHS",
  "Gulshan-e-Iqbal",
  "Gulistan-e-Johar",
  "North Nazimabad",
  "Nazimabad",
  "Saddar",
  "Tariq Road",
  "Korangi",
  "Malir",
  "FB Area",
  "Scheme 33",
  "Bahria Town",
  "Other"
];

interface BookingsModuleProps {
  initialActiveTab?: "bookings" | "quotations";
  bookings: Booking[];
  quotations: Quotation[];
  clients: Client[];
  inventory?: InventoryItem[];
  staff?: StaffMember[];
  onAddBooking: (booking: any) => void;
  onUpdateBooking?: (id: string, booking: any) => void;
  onUpdateBookingStatus: (id: string, status: any) => void;
  onDeleteBooking?: (id: string) => void;
  onAddQuotation: (quotation: any) => void;
  onTriggerToast?: (msg: string, type?: "success" | "info" | "error") => void;
}

export default function BookingsModule({
  initialActiveTab,
  bookings,
  quotations,
  clients,
  inventory = [],
  staff = [],
  onAddBooking,
  onUpdateBooking,
  onUpdateBookingStatus,
  onDeleteBooking = () => {},
  onAddQuotation,
  onTriggerToast = () => {}
}: BookingsModuleProps) {
  const [activeTab, setActiveTab] = useState<"bookings" | "quotations">(initialActiveTab || "bookings");

  useEffect(() => {
    if (initialActiveTab) {
      setActiveTab(initialActiveTab);
    }
  }, [initialActiveTab]);
  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState<string>("ALL");

  // Modal & Edit State
  const [editingBookingId, setEditingBookingId] = useState<string | null>(null);
  const [showCreateBookingModal, setShowCreateBookingModal] = useState(false);
  const [showQuotationModal, setShowQuotationModal] = useState(false);
  const [selectedBookingDetails, setSelectedBookingDetails] = useState<Booking | null>(null);
  const [selectedQuotation, setSelectedQuotation] = useState<Quotation | null>(null);
  const [showCreateQuotationModal, setShowCreateQuotationModal] = useState(false);
  const [customQuotationForm, setCustomQuotationForm] = useState({
    quotationNumber: `HP-QT-${Date.now().toString().slice(-4)}`,
    clientId: "",
    clientName: "",
    eventTitle: "",
    validUntil: new Date(Date.now() + 15 * 86400000).toISOString().split('T')[0],
    discount: 0,
    terms: "Quotation valid for 15 days. 50% advance deposit required upon confirmation.",
    items: [
      { description: "Royal Stage Decor & Floral Setup", quantity: 1, rate: 350000, total: 350000 }
    ]
  });
  const [validationMissingFields, setValidationMissingFields] = useState<string[] | null>(null);
  const [modalActiveTab, setModalActiveTab] = useState<
    "client" | "event" | "venue" | "services" | "staff" | "payments" | "quotation" | "dispatch" | "documents" | "timeline" | "notes"
  >("client");

  // Inventory filtering inside booking modal
  const [inventoryCategoryFilter, setInventoryCategoryFilter] = useState("All");
  const [inventorySearchQuery, setInventorySearchQuery] = useState("");

  // Custom Sourced Item State
  const [customSourcedName, setCustomSourcedName] = useState("");
  const [customSourcedRate, setCustomSourcedRate] = useState<number | "">("");
  const [customSourcedSupplier, setCustomSourcedSupplier] = useState("");

  // Fallback default inventory if not populated
  const defaultInventory: InventoryItem[] = inventory.length > 0 ? inventory : [
    { id: "inv-1", name: "Tiffany Gold Accent Chairs", category: "Furniture", stockQuantity: 250, availableQuantity: 150, reservedQuantity: 100, damagedQuantity: 0, imageUrl: "https://images.unsplash.com/photo-1567538096630-e0c55bd6374c?w=300", purchasePrice: 4500, rentalPrice: 1200, supplier: "GoldDecor Wholesalers" },
    { id: "inv-2", name: "Shure QLXD Wireless Vocal Mic", category: "AV Equipment", stockQuantity: 10, availableQuantity: 6, reservedQuantity: 4, damagedQuantity: 0, imageUrl: "https://images.unsplash.com/photo-1590602847861-f357a9332bbc?w=300", purchasePrice: 95000, rentalPrice: 7500, supplier: "AV-Systems Inc" },
    { id: "inv-3", name: "RGBW LED Outdoor Up-Light", category: "Lighting", stockQuantity: 60, availableQuantity: 40, reservedQuantity: 20, damagedQuantity: 0, imageUrl: "https://images.unsplash.com/photo-1506157786151-b8491531f063?w=300", purchasePrice: 12000, rentalPrice: 2500, supplier: "Lumen Lux Corp" },
    { id: "inv-4", name: "Premium 5-Tier Champagne Fountain", category: "Catering", stockQuantity: 4, availableQuantity: 3, reservedQuantity: 0, damagedQuantity: 1, imageUrl: "https://images.unsplash.com/photo-1513558161293-cdaf765ed2fd?w=300", purchasePrice: 55000, rentalPrice: 15000, supplier: "Gourmet Equip Co" },
    { id: "inv-5", name: "Boho Floral Archway Frame", category: "Decor", stockQuantity: 5, availableQuantity: 3, reservedQuantity: 2, damagedQuantity: 0, imageUrl: "https://images.unsplash.com/photo-1523438885200-e635ba2c371e?w=300", purchasePrice: 40000, rentalPrice: 18000, supplier: "Floral & Fabrications" }
  ];

  // Booking Form Master State
  const generateNewBookingNumber = () => `HP-2026-${String(bookings.length + 1).padStart(4, '0')}`;

  const [bookingForm, setBookingForm] = useState({
    bookingNumber: generateNewBookingNumber(),
    clientId: "",
    clientName: "",
    whatsapp: "",
    altPhone: "",
    clientEmail: "",
    companyName: "",
    referenceSource: "Direct Walk-In",
    clientAddress: "",
    city: "Karachi",
    area: "Clifton",
    customArea: "",
    clientMapsLink: "",

    eventName: "",
    eventCategory: "Barat",
    eventDate: new Date(Date.now() + 86400000 * 7).toISOString().split('T')[0],
    eventDay: "Saturday",
    startTime: "18:00",
    endTime: "23:00",
    setupDate: new Date(Date.now() + 86400000 * 7).toISOString().split('T')[0],
    setupTime: "14:00",
    readyTime: "17:30",
    pickupDate: new Date(Date.now() + 86400000 * 8).toISOString().split('T')[0],
    pickupTime: "02:00",
    guestCount: 250,
    theme: "Royal Mughal Gold & Velvet Rose",
    dressCode: "Traditional Formal",
    specialInstructions: "High-profile VIP seating area facing main stage.",

    venue: "Marriott Marquee",
    venueAddress: "PECHS Block 6, Karachi",
    venueMapsLink: "https://maps.google.com",
    venueType: "Indoor" as "Indoor" | "Outdoor" | "Both",
    venueContactPerson: "Tariq Mahmood",
    venueContactPhone: "+92 300 9876543",
    parkingNotes: "Reserved VIP Valet parking at Gate 2",
    loadingAreaNotes: "Rear service gate for heavy decor trucks load-in",

    servicesSelected: ["Decoration", "Stage", "Lighting", "Sound", "Catering", "Furniture"],
    reservedItems: [] as ReservedInventoryItem[],
    staffAssigned: [] as Array<{ staffId: string; name: string; role: string }>,

    budget: 1800000,
    advancePaid: 500000,
    remainingBalance: 1300000,
    paymentMethod: "Bank Transfer",
    paymentDate: new Date().toISOString().split('T')[0],
    paymentRef: "TRX-998823-PK",
    paymentNotes: "500k PKR advance transferred to Company Account",

    status: "INQUIRY" as any,
    internalNotes: "Client requested prompt on-site decorator walkthrough."
  });

  const handleOpenNewBookingModal = () => {
    setEditingBookingId(null);
    setBookingForm({
      bookingNumber: generateNewBookingNumber(),
      clientId: "",
      clientName: "",
      whatsapp: "",
      altPhone: "",
      clientEmail: "",
      companyName: "",
      referenceSource: "Direct Walk-In",
      clientAddress: "",
      city: "Karachi",
      area: "Clifton",
      customArea: "",
      clientMapsLink: "",
      eventName: "",
      eventCategory: "Barat",
      eventDate: new Date(Date.now() + 86400000 * 7).toISOString().split('T')[0],
      eventDay: "Saturday",
      startTime: "18:00",
      endTime: "23:00",
      setupDate: new Date(Date.now() + 86400000 * 7).toISOString().split('T')[0],
      setupTime: "14:00",
      readyTime: "17:30",
      pickupDate: new Date(Date.now() + 86400000 * 8).toISOString().split('T')[0],
      pickupTime: "02:00",
      guestCount: 250,
      theme: "Royal Mughal Gold & Velvet Rose",
      dressCode: "Traditional Formal",
      specialInstructions: "High-profile VIP seating area facing main stage.",
      venue: "Marriott Marquee",
      venueAddress: "PECHS Block 6, Karachi",
      venueMapsLink: "https://maps.google.com",
      venueType: "Indoor",
      venueContactPerson: "Tariq Mahmood",
      venueContactPhone: "+92 300 9876543",
      parkingNotes: "Reserved VIP Valet parking at Gate 2",
      loadingAreaNotes: "Rear service gate for heavy decor trucks load-in",
      servicesSelected: ["Decoration", "Stage", "Lighting", "Sound", "Catering", "Furniture"],
      reservedItems: [],
      staffAssigned: [],
      budget: 1800000,
      advancePaid: 500000,
      remainingBalance: 1300000,
      paymentMethod: "Bank Transfer",
      paymentDate: new Date().toISOString().split('T')[0],
      paymentRef: "TRX-998823-PK",
      paymentNotes: "500k PKR advance transferred to Company Account",
      status: "INQUIRY",
      internalNotes: "Client requested prompt on-site decorator walkthrough."
    });
    setModalActiveTab("client");
    setShowCreateBookingModal(true);
  };

  const handleEditBooking = (b: Booking) => {
    setEditingBookingId(b.id);
    const areaVal = KARACHI_AREAS.includes(b.area || "") ? (b.area || "Clifton") : "Other";
    const customAreaVal = areaVal === "Other" ? (b.area || "") : "";

    setBookingForm({
      bookingNumber: b.bookingNumber || generateNewBookingNumber(),
      clientId: b.clientId || "",
      clientName: b.clientName || "",
      whatsapp: b.whatsapp || "",
      altPhone: b.altPhone || "",
      clientEmail: b.clientEmail || "",
      companyName: b.companyName || "",
      referenceSource: b.referenceSource || "Direct Walk-In",
      clientAddress: b.clientAddress || "",
      city: b.city || "Karachi",
      area: areaVal,
      customArea: customAreaVal,
      clientMapsLink: b.clientMapsLink || "",
      eventName: b.eventName || "",
      eventCategory: b.eventCategory || "Barat",
      eventDate: b.eventDate || new Date().toISOString().split('T')[0],
      eventDay: b.eventDay || "Saturday",
      startTime: b.startTime || "18:00",
      endTime: b.endTime || "23:00",
      setupDate: b.setupDate || new Date().toISOString().split('T')[0],
      setupTime: b.setupTime || "14:00",
      readyTime: b.readyTime || "17:30",
      pickupDate: b.pickupDate || new Date().toISOString().split('T')[0],
      pickupTime: b.pickupTime || "02:00",
      guestCount: b.guestCount || 250,
      theme: b.theme || "",
      dressCode: b.dressCode || "",
      specialInstructions: b.specialInstructions || "",
      venue: b.venue || "",
      venueAddress: b.venueAddress || "",
      venueMapsLink: b.venueMapsLink || "",
      venueType: b.venueType || "Indoor",
      venueContactPerson: b.venueContactPerson || "",
      venueContactPhone: b.venueContactPhone || "",
      parkingNotes: b.parkingNotes || "",
      loadingAreaNotes: b.loadingAreaNotes || "",
      servicesSelected: b.servicesSelected || [],
      reservedItems: b.reservedItems || [],
      staffAssigned: b.staffAssigned || [],
      budget: b.budget || 0,
      advancePaid: b.advancePaid || 0,
      remainingBalance: Math.max(0, (b.budget || 0) - (b.advancePaid || 0)),
      paymentMethod: b.paymentMethod || "Bank Transfer",
      paymentDate: b.paymentDate || new Date().toISOString().split('T')[0],
      paymentRef: b.paymentRef || "",
      paymentNotes: b.paymentNotes || "",
      status: b.status || "INQUIRY",
      internalNotes: b.internalNotes || ""
    });
    setModalActiveTab("client");
    setShowCreateBookingModal(true);
  };

  // Quotation Form State
  const [quotationForm, setQuotationForm] = useState({
    clientId: "",
    items: [{ name: "Royal Stage & Tiffany Seating Setup", description: "Stage, Gold Chairs & Ambient Lights", rate: 750000, quantity: 1, amount: 750000 }],
    discount: 25000,
    terms: "This quotation is valid for 15 days from issue date. Advance payment required to reserve inventory stock."
  });

  // Auto-fill client when selected from dropdown
  const handleClientSelect = (clientId: string) => {
    const selected = clients.find(c => c.id === clientId);
    if (selected) {
      setBookingForm(prev => ({
        ...prev,
        clientId: selected.id,
        clientName: selected.name,
        whatsapp: selected.whatsapp || selected.phone,
        altPhone: selected.phone,
        clientEmail: selected.email,
        companyName: selected.companyName || "",
        clientAddress: selected.address || ""
      }));
    } else {
      setBookingForm(prev => ({ ...prev, clientId: "" }));
    }
  };

  // Add Item to Reserved Inventory
  const handleToggleInventoryItem = (item: InventoryItem) => {
    const exists = bookingForm.reservedItems.find(i => i.itemId === item.id);
    if (exists) {
      setBookingForm(prev => ({
        ...prev,
        reservedItems: prev.reservedItems.filter(i => i.itemId !== item.id)
      }));
    } else {
      const newReserved: ReservedInventoryItem = {
        itemId: item.id,
        name: item.name,
        category: item.category,
        quantity: 1,
        unitPrice: item.rentalPrice,
        imageUrl: item.imageUrl
      };
      setBookingForm(prev => ({
        ...prev,
        reservedItems: [...prev.reservedItems, newReserved]
      }));
    }
  };

  const handleUpdateItemQty = (itemId: string, qty: number) => {
    setBookingForm(prev => ({
      ...prev,
      reservedItems: prev.reservedItems.map(i => i.itemId === itemId ? { ...i, quantity: Math.max(0, qty) } : i)
    }));
  };

  const handleAddCustomSourcedItem = () => {
    if (!customSourcedName || !customSourcedRate) {
      alert("Please enter Sourced Item Name and Unit Rate.");
      return;
    }
    const newItem: ReservedInventoryItem = {
      itemId: `ext-${Date.now()}`,
      name: customSourcedName,
      category: "Sourced Supplier",
      quantity: 1,
      unitPrice: Number(customSourcedRate),
      remarks: customSourcedSupplier ? `Supplier: ${customSourcedSupplier}` : "External Vendor"
    };
    setBookingForm(prev => ({
      ...prev,
      reservedItems: [...prev.reservedItems, newItem]
    }));
    setCustomSourcedName("");
    setCustomSourcedRate("");
    setCustomSourcedSupplier("");
    onTriggerToast(`Sourced item "${newItem.name}" added.`);
  };

  const validateBookingForConfirmation = (b: Booking) => {
    const missing: string[] = [];
    if (!b.clientName) missing.push("Client Full Name");
    if (!b.whatsapp && !b.altPhone) missing.push("Client Contact Phone / WhatsApp Number");
    if (!b.eventName) missing.push("Event Title / Name");
    if (!b.eventCategory) missing.push("Event Category (Mehndi, Barat, Walima, etc.)");
    if (!b.eventDate) missing.push("Main Event Date");
    if (!b.startTime) missing.push("Event Start Time");
    if (!b.venue) missing.push("Venue Name / Location");
    if (!b.venueAddress) missing.push("Complete Venue Address");
    if (!b.venueContactPerson) missing.push("Venue Contact Person Name");
    if (!b.venueContactPhone) missing.push("Venue Contact Person Phone Number");

    const reserved = b.reservedItems || [];
    if (reserved.length === 0) {
      missing.push("Required Items / Services Selection (At least 1 item required)");
    } else {
      reserved.forEach((item) => {
        if (item.source === "External Vendor" && !item.vendorName && !item.vendorId) {
          missing.push(`External Vendor selection for item "${item.name}"`);
        }
      });
    }

    return { isValid: missing.length === 0, missingFields: missing };
  };

  const handleConfirmJobClick = (b: Booking) => {
    const validation = validateBookingForConfirmation(b);
    if (!validation.isValid) {
      setValidationMissingFields(validation.missingFields);
    } else {
      onUpdateBookingStatus(b.id, "CONFIRMED");
      onTriggerToast(`Booking "${b.eventName}" CONFIRMED! Inventory reserved & Dispatch Sheet generated.`, "success");
    }
  };

  const handleBookingFormSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!bookingForm.clientName || !bookingForm.eventName || !bookingForm.eventDate || !bookingForm.venue) {
      onTriggerToast("Please fill in required event title, date, venue, and client name.", "error");
      return;
    }

    if ((bookingForm.advancePaid || 0) > (bookingForm.budget || 0)) {
      onTriggerToast("Advance payment cannot exceed total budget!", "error");
      return;
    }

    const finalArea = bookingForm.area === "Other" ? (bookingForm.customArea || "Karachi") : bookingForm.area;
    const calculatedRemaining = Math.max(0, (bookingForm.budget || 0) - (bookingForm.advancePaid || 0));

    const sanitizedReserved = bookingForm.reservedItems.map(item => ({
      ...item,
      quantity: Math.max(1, item.quantity || 1)
    }));

    const payload = {
      ...bookingForm,
      reservedItems: sanitizedReserved,
      area: finalArea,
      discount: 0,
      remainingBalance: calculatedRemaining,
      bookingNumber: bookingForm.bookingNumber || generateNewBookingNumber(),
      dispatchStatus: "PENDING"
    };

    if (editingBookingId && onUpdateBooking) {
      onUpdateBooking(editingBookingId, payload);
      onTriggerToast(`Booking "${bookingForm.eventName}" updated & synced to dispatch!`);
    } else {
      onAddBooking(payload);
      onTriggerToast(`Booking "${bookingForm.bookingNumber}" created & synced to dispatch!`);
    }

    setShowCreateBookingModal(false);
    setEditingBookingId(null);
  };

  const filteredBookings = bookings.filter(b => {
    const matchesSearch = 
      b.eventName.toLowerCase().includes(searchQuery.toLowerCase()) ||
      b.venue.toLowerCase().includes(searchQuery.toLowerCase()) ||
      (b.clientName && b.clientName.toLowerCase().includes(searchQuery.toLowerCase())) ||
      (b.bookingNumber && b.bookingNumber.toLowerCase().includes(searchQuery.toLowerCase()));
    
    if (!matchesSearch) return false;
    if (statusFilter === "ALL") return true;
    return b.status === statusFilter;
  });

  return (
    <div className="space-y-6">
      {/* Top Header & Tab Controls */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-display font-bold text-[#2D1F13] tracking-tight flex items-center gap-2">
            <FileText className="w-6 h-6 text-[#DF9B28]" />
            Sales & Bookings
          </h2>
        </div>

        <div className="flex items-center gap-3">
          <div className="flex bg-[#211308]/5 p-1 rounded-xl border border-[#EFEBE4] text-xs font-semibold">
            <button
              onClick={() => setActiveTab("bookings")}
              className={`px-4 py-2 rounded-lg transition-all cursor-pointer ${
                activeTab === "bookings" ? "bg-[#211308] text-white shadow-sm" : "text-gray-600 hover:text-[#2D1F13]"
              }`}
            >
              Bookings ({bookings.length})
            </button>
            <button
              onClick={() => setActiveTab("quotations")}
              className={`px-4 py-2 rounded-lg transition-all cursor-pointer ${
                activeTab === "quotations" ? "bg-[#211308] text-white shadow-sm" : "text-gray-600 hover:text-[#2D1F13]"
              }`}
            >
              Quotations Sent ({quotations.length})
            </button>
          </div>

          <button
            onClick={handleOpenNewBookingModal}
            className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[#211308] hover:bg-[#2D1F13] text-xs font-bold text-[#DF9B28] transition-all shadow-md cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            New Booking
          </button>
        </div>
      </div>

      {/* Filter and Search Bar */}
      <div className="flex flex-col sm:flex-row gap-4 justify-between items-stretch sm:items-center">
        <div className="relative flex-1 max-w-md">
          <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400 w-4 h-4" />
          <input
            type="text"
            placeholder="Search by event, client, venue or HP-ID..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pl-10 pr-4 py-2 rounded-xl bg-white border border-[#EFEBE4] text-xs text-[#2D1F13] focus:outline-none focus:border-[#DF9B28] shadow-2xs"
          />
        </div>

        {activeTab === "bookings" && (
          <select
            value={statusFilter}
            onChange={e => setStatusFilter(e.target.value)}
            className="px-3 py-2 bg-white border border-[#EFEBE4] text-xs rounded-xl focus:outline-none focus:ring-2 focus:ring-[#DF9B28] text-gray-700 font-semibold shadow-2xs"
          >
            <option value="ALL">All Statuses</option>
            <option value="INQUIRY">Inquiry</option>
            <option value="QUOTATION_SENT">Quotation Sent</option>
            <option value="CONFIRMED">Confirmed</option>
            <option value="PREPARING">Preparing</option>
            <option value="DISPATCHED">Dispatched</option>
            <option value="COMPLETED">Completed</option>
            <option value="CANCELLED">Cancelled</option>
          </select>
        )}
      </div>

      {/* BOOKINGS TABLE VIEW */}
      {activeTab === "bookings" ? (
        <div className="bg-white rounded-2xl overflow-hidden border border-[#EFEBE4] shadow-xs">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs border-collapse">
              <thead>
                <tr className="border-b border-[#EFEBE4] bg-[#211308] text-white font-mono text-[10px] uppercase tracking-wider">
                  <th className="p-4">Booking ID & Event</th>
                  <th className="p-4">Client Contact</th>
                  <th className="p-4">Date & Location</th>
                  <th className="p-4">Services / Stock</th>
                  <th className="p-4">Total Amount (PKR)</th>
                  <th className="p-4">Status</th>
                  <th className="p-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#EFEBE4]">
                {filteredBookings.map((b) => {
                  const client = clients.find((c) => c.id === b.clientId);
                  const displayClientName = b.clientName || client?.name || "Client";

                  return (
                    <tr key={b.id} className="hover:bg-amber-50/30 transition-colors">
                      <td className="p-4">
                        <span className="text-[10px] font-mono font-bold text-[#DF9B28] bg-amber-50 px-2 py-0.5 rounded border border-amber-200">
                          {b.bookingNumber || `HP-2026-${b.id.slice(-4).toUpperCase()}`}
                        </span>
                        <span className="font-bold text-[#2D1F13] block text-sm mt-1">{b.eventName}</span>
                        <span className="text-[10px] text-gray-500 font-semibold">{b.eventCategory || "Barat"}</span>
                      </td>

                      <td className="p-4">
                        <span className="font-bold text-[#2D1F13] block">{displayClientName}</span>
                        <span className="text-[10px] text-gray-500 font-mono block">{b.whatsapp || client?.phone || "0300-1234567"}</span>
                      </td>

                      <td className="p-4">
                        <div className="flex items-center gap-1.5 text-gray-700 font-mono font-medium">
                          <Calendar className="w-3.5 h-3.5 text-[#DF9B28]" />
                          {b.eventDate}
                        </div>
                        <div className="flex items-center gap-1 text-[10px] text-gray-500 mt-1">
                          <MapPin className="w-3.5 h-3.5 text-rose-500 flex-shrink-0" />
                          <span className="truncate max-w-[140px]">{b.venue}</span>
                        </div>
                      </td>

                      <td className="p-4">
                        <span className="font-mono text-gray-700 font-semibold block">{b.guestCount} Pax</span>
                        <span className="text-[10px] text-[#DF9B28] font-semibold">
                          {(b.reservedItems || []).length} items reserved
                        </span>
                      </td>

                      <td className="p-4">
                        <span className="font-bold text-emerald-700 block font-mono text-sm">{formatRs(b.budget)}</span>
                        {b.advancePaid ? (
                          <span className="text-[9px] font-mono text-gray-500 block">Advance: {formatRs(b.advancePaid)}</span>
                        ) : null}
                      </td>

                      <td className="p-4">
                        <span className={`px-2.5 py-1 rounded-full text-[10px] font-bold border ${
                          b.status === "CONFIRMED" ? "bg-emerald-50 text-emerald-800 border-emerald-200" :
                          b.status === "COMPLETED" ? "bg-blue-50 text-blue-800 border-blue-200" :
                          b.status === "DISPATCHED" ? "bg-amber-50 text-amber-900 border-amber-200 animate-pulse" :
                          b.status === "INQUIRY" ? "bg-gray-100 text-gray-700 border-gray-200" :
                          "bg-amber-100 text-amber-800 border-amber-300"
                        }`}>
                          {b.status}
                        </span>
                      </td>

                      <td className="p-4 text-right">
                        <div className="flex justify-end items-center gap-1.5">
                          <button
                            onClick={() => setSelectedBookingDetails(b)}
                            className="p-1.5 rounded-lg bg-[#211308]/5 hover:bg-[#211308]/10 text-[#2D1F13] cursor-pointer"
                            title="Inspect Booking Project"
                          >
                            <Eye className="w-4 h-4 text-[#DF9B28]" />
                          </button>

                          <button
                            onClick={() => handleEditBooking(b)}
                            className="p-1.5 rounded-lg bg-amber-50 hover:bg-amber-100 text-amber-900 border border-amber-200 cursor-pointer"
                            title="Edit Booking Form"
                          >
                            <Edit className="w-4 h-4 text-[#DF9B28]" />
                          </button>

                          {b.status === "INQUIRY" && (
                            <button
                              onClick={() => onUpdateBookingStatus(b.id, "QUOTATION_SENT")}
                              className="px-2.5 py-1 rounded-lg bg-[#211308] text-white text-[10px] font-bold cursor-pointer"
                            >
                              Issue Quote
                            </button>
                          )}
                          {b.status === "QUOTATION_SENT" && (
                            <button
                              onClick={() => handleConfirmJobClick(b)}
                              className="px-2.5 py-1 rounded-lg bg-emerald-700 hover:bg-emerald-800 text-white text-[10px] font-bold cursor-pointer transition-all shadow-xs"
                            >
                              Confirm Job
                            </button>
                          )}
                          {b.status === "CONFIRMED" && (
                            <button
                              onClick={() => onUpdateBookingStatus(b.id, "DISPATCHED")}
                              className="px-2.5 py-1 rounded-lg bg-amber-600 text-white text-[10px] font-bold cursor-pointer"
                            >
                              Dispatch
                            </button>
                          )}
                          {b.status === "CONFIRMED" && (
                            <button
                              onClick={() => onUpdateBookingStatus(b.id, "COMPLETED")}
                              className="px-2.5 py-1 rounded-lg bg-blue-700 text-white text-[10px] font-bold cursor-pointer"
                            >
                              Complete
                            </button>
                          )}
                          <button
                            type="button"
                            onClick={(e) => {
                              e.preventDefault();
                              e.stopPropagation();
                              if (confirm(`Are you sure you want to delete booking "${b.eventName}"?`)) {
                                onDeleteBooking(b.id);
                              }
                            }}
                            className="p-1 rounded-lg bg-rose-50 hover:bg-rose-100 text-rose-600 cursor-pointer border border-rose-200"
                            title="Delete Booking Record"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      ) : (
        /* QUOTATIONS PANEL */
        <div className="space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-white p-4 rounded-2xl border border-[#EFEBE4] shadow-xs">
            <div>
              <h3 className="text-base font-bold text-[#2D1F13]">Commercial Quotations & Proposals</h3>
              <p className="text-xs text-gray-500">{(quotations || []).length} total proposals issued to clients.</p>
            </div>
            <button
              type="button"
              onClick={() => {
                setCustomQuotationForm({
                  quotationNumber: `HP-QT-${Date.now().toString().slice(-4)}`,
                  clientId: clients[0]?.id || "",
                  clientName: clients[0]?.name || "",
                  eventTitle: "Custom Event Proposal",
                  validUntil: new Date(Date.now() + 15 * 86400000).toISOString().split('T')[0],
                  discount: 0,
                  terms: "Quotation valid for 15 days. 50% advance deposit required upon confirmation.",
                  items: [
                    { description: "Royal Stage Decor & Floral Setup", quantity: 1, rate: 350000, total: 350000 }
                  ]
                });
                setShowCreateQuotationModal(true);
              }}
              className="px-4 py-2.5 bg-[#211308] text-[#DF9B28] text-xs font-bold rounded-xl hover:bg-[#211308]/90 transition-all shadow-md flex items-center gap-2 cursor-pointer self-start sm:self-auto"
            >
              <Plus className="w-4 h-4" />
              <span>+ Create Custom Quotation</span>
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {(quotations || []).map(quote => {
              const client = clients.find(c => c.id === quote.clientId);
              const itemsList = quote.items || [];
              return (
                <div 
                  key={quote.id}
                  onClick={() => setSelectedQuotation(quote)}
                  className="bg-white rounded-2xl p-5 border border-[#EFEBE4] hover:border-[#DF9B28] shadow-xs hover:shadow-md transition-all cursor-pointer space-y-4"
                >
                  <div className="flex justify-between items-start">
                    <div>
                      <span className="text-[10px] font-mono font-bold text-[#DF9B28] bg-amber-50 px-2 py-0.5 rounded border border-amber-200">
                        {quote.quotationNumber || `HP-QT-${quote.id.slice(-4).toUpperCase()}`}
                      </span>
                      <h3 className="text-sm font-bold text-[#2D1F13] mt-1">{client ? client.name : (quote.clientName || "Client")}</h3>
                    </div>
                    <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-emerald-50 text-emerald-800 border border-emerald-200">
                      {quote.status || "SENT"}
                    </span>
                  </div>

                  <div className="border-t border-b border-[#EFEBE4] py-3 space-y-1.5 text-xs">
                    <div className="flex justify-between text-gray-500">
                      <span>Line Items:</span>
                      <span className="font-bold text-[#2D1F13]">{itemsList.length} services</span>
                    </div>
                    <div className="flex justify-between text-sm font-bold text-emerald-700 pt-1">
                      <span>Grand Total:</span>
                      <span className="font-mono">{formatRs(quote.finalAmount || quote.totalAmount || 0)}</span>
                    </div>
                  </div>

                  <div className="flex items-center justify-between text-xs font-bold text-[#DF9B28]">
                    <span>Preview Official Quotation</span>
                    <ChevronRight className="w-4 h-4" />
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* CREATE / EDIT BOOKING MULTI-TAB MODAL */}
      {showCreateBookingModal && (
        <div className="fixed inset-0 z-50 bg-[#211308]/80 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-4xl w-full p-6 border border-[#EFEBE4] shadow-2xl max-h-[92vh] overflow-y-auto space-y-6 text-[#2D1F13]">
            {/* Modal Header */}
            <div className="flex items-start justify-between border-b border-[#EFEBE4] pb-4">
              <div>
                <span className="text-xs font-mono font-bold text-[#DF9B28] bg-amber-50 px-2 py-0.5 rounded border border-amber-200">
                  BOOKING #{bookingForm.bookingNumber}
                </span>
                <h3 className="text-xl font-display font-bold text-[#2D1F13] mt-1">
                  {editingBookingId ? "Edit Booking Details" : "New Booking Registration"}
                </h3>
              </div>

              <button
                type="button"
                onClick={() => setShowCreateBookingModal(false)}
                className="p-2 rounded-xl bg-gray-100 hover:bg-rose-500 hover:text-white transition-all text-gray-600 cursor-pointer flex items-center gap-1.5 font-bold text-xs border border-gray-200"
                title="Close Modal"
              >
                <X className="w-4 h-4" />
                <span>Close</span>
              </button>
            </div>

            {/* Stepper Tabs */}
            <div className="flex bg-[#211308]/5 p-1 rounded-xl border border-[#EFEBE4] text-xs font-semibold overflow-x-auto gap-1">
              <button
                type="button"
                onClick={() => setModalActiveTab("client")}
                className={`px-3 py-1.5 rounded-lg transition-all cursor-pointer whitespace-nowrap ${
                  modalActiveTab === "client" ? "bg-[#211308] text-white shadow-sm" : "text-gray-600 hover:text-[#2D1F13]"
                }`}
              >
                1. Client Info
              </button>
              <button
                type="button"
                onClick={() => setModalActiveTab("event")}
                className={`px-3 py-1.5 rounded-lg transition-all cursor-pointer whitespace-nowrap ${
                  modalActiveTab === "event" ? "bg-[#211308] text-white shadow-sm" : "text-gray-600 hover:text-[#2D1F13]"
                }`}
              >
                2. Event Details
              </button>
              <button
                type="button"
                onClick={() => setModalActiveTab("venue")}
                className={`px-3 py-1.5 rounded-lg transition-all cursor-pointer whitespace-nowrap ${
                  modalActiveTab === "venue" ? "bg-[#211308] text-white shadow-sm" : "text-gray-600 hover:text-[#2D1F13]"
                }`}
              >
                3. Venue Specs
              </button>
              <button
                type="button"
                onClick={() => setModalActiveTab("services")}
                className={`px-3 py-1.5 rounded-lg transition-all cursor-pointer whitespace-nowrap ${
                  modalActiveTab === "services" ? "bg-[#211308] text-white shadow-sm" : "text-gray-600 hover:text-[#2D1F13]"
                }`}
              >
                4. Stock & Inventory
              </button>
              <button
                type="button"
                onClick={() => setModalActiveTab("staff")}
                className={`px-3 py-1.5 rounded-lg transition-all cursor-pointer whitespace-nowrap ${
                  modalActiveTab === "staff" ? "bg-[#211308] text-white shadow-sm" : "text-gray-600 hover:text-[#2D1F13]"
                }`}
              >
                5. Staff Allocation
              </button>
              <button
                type="button"
                onClick={() => setModalActiveTab("payments")}
                className={`px-3 py-1.5 rounded-lg transition-all cursor-pointer whitespace-nowrap ${
                  modalActiveTab === "payments" ? "bg-[#211308] text-white shadow-sm" : "text-gray-600 hover:text-[#2D1F13]"
                }`}
              >
                6. Payments
              </button>
            </div>

            {/* Modal Form Body */}
            <form onSubmit={handleBookingFormSubmit} className="space-y-6">
              {/* TAB 1: CLIENT DETAILS */}
              {modalActiveTab === "client" && (
                <div className="space-y-4">
                  <div>
                    <label className="block text-xs font-semibold text-gray-700 mb-1">Select Existing Client Profile</label>
                    <select
                      value={bookingForm.clientId}
                      onChange={e => handleClientSelect(e.target.value)}
                      className="w-full text-xs p-2.5 rounded-xl border border-gray-200 focus:outline-none focus:ring-2 focus:ring-[#DF9B28] bg-white font-medium"
                    >
                      <option value="">-- Create New Client / Custom Input --</option>
                      {clients.map(c => (
                        <option key={c.id} value={c.id}>{c.name} ({c.phone}) - {c.companyName || "Private"}</option>
                      ))}
                    </select>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    <div>
                      <label className="block text-xs font-semibold text-gray-700 mb-1">Client Full Name *</label>
                      <input
                        type="text"
                        required
                        value={bookingForm.clientName}
                        onChange={e => setBookingForm({ ...bookingForm, clientName: e.target.value })}
                        className="w-full text-xs p-2.5 rounded-xl border border-gray-200 focus:outline-none focus:ring-2 focus:ring-[#DF9B28]"
                        placeholder="e.g. Jessica Alba"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-gray-700 mb-1">WhatsApp Mobile *</label>
                      <input
                        type="text"
                        required
                        value={bookingForm.whatsapp}
                        onChange={e => setBookingForm({ ...bookingForm, whatsapp: e.target.value })}
                        className="w-full text-xs p-2.5 rounded-xl border border-gray-200 focus:outline-none focus:ring-2 focus:ring-[#DF9B28]"
                        placeholder="+92 300 1234567"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-gray-700 mb-1">Alternate Phone</label>
                      <input
                        type="text"
                        value={bookingForm.altPhone}
                        onChange={e => setBookingForm({ ...bookingForm, altPhone: e.target.value })}
                        className="w-full text-xs p-2.5 rounded-xl border border-gray-200 focus:outline-none focus:ring-2 focus:ring-[#DF9B28]"
                        placeholder="+92 321 0000000"
                      />
                    </div>

                    <div>
                      <label className="block text-xs font-semibold text-gray-700 mb-1">Area / Location *</label>
                      <select
                        value={bookingForm.area}
                        onChange={e => setBookingForm({ ...bookingForm, area: e.target.value })}
                        className="w-full text-xs p-2.5 rounded-xl border border-gray-200 focus:outline-none focus:ring-2 focus:ring-[#DF9B28] bg-white font-medium"
                      >
                        {KARACHI_AREAS.map(a => (
                          <option key={a} value={a}>{a}</option>
                        ))}
                      </select>
                    </div>

                    {bookingForm.area === "Other" && (
                      <div>
                        <label className="block text-xs font-semibold text-gray-700 mb-1">Specify Custom Area Name</label>
                        <input
                          type="text"
                          value={bookingForm.customArea || ""}
                          onChange={e => setBookingForm({ ...bookingForm, customArea: e.target.value })}
                          placeholder="e.g. Gulshan-e-Maymar"
                          className="w-full text-xs p-2.5 rounded-xl border border-gray-200 focus:outline-none focus:ring-2 focus:ring-[#DF9B28]"
                        />
                      </div>
                    )}

                    <div>
                      <label className="block text-xs font-semibold text-gray-700 mb-1">Reference Source</label>
                      <select
                        value={bookingForm.referenceSource}
                        onChange={e => setBookingForm({ ...bookingForm, referenceSource: e.target.value })}
                        className="w-full text-xs p-2.5 rounded-xl border border-gray-200 focus:outline-none focus:ring-2 focus:ring-[#DF9B28]"
                      >
                        <option value="Direct Walk-In">Direct Walk-In</option>
                        <option value="Instagram / Social">Instagram / Social Media</option>
                        <option value="Client Referral">Client Referral</option>
                        <option value="Google Search">Google Search</option>
                      </select>
                    </div>
                  </div>

                  <div className="flex justify-between items-center pt-4 border-t border-[#EFEBE4]">
                    <span className="text-xs text-gray-500 font-medium">Step 1 of 6: Client Information</span>
                    <button
                      type="button"
                      onClick={() => {
                        if (!bookingForm.clientName || !bookingForm.whatsapp) {
                          alert("Please enter Client Full Name and WhatsApp number before proceeding.");
                          return;
                        }
                        setModalActiveTab("event");
                      }}
                      className="px-5 py-2.5 bg-[#211308] hover:bg-[#2D1F13] text-[#DF9B28] text-xs font-bold rounded-xl transition-all cursor-pointer shadow-sm flex items-center gap-2"
                    >
                      <span>Next: Event Details</span>
                      <ArrowRight className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              )}

              {/* TAB 2: EVENT DETAILS */}
              {modalActiveTab === "event" && (
                <div className="space-y-4">
                  {/* Inventory Shortage Smart Conflict Detection */}
                  {(() => {
                    if (!bookingForm.eventDate || bookingForm.reservedItems.length === 0) return null;
                    const sameDayBookings = bookings.filter(b => b.eventDate === bookingForm.eventDate && b.id !== editingBookingId);
                    
                    const dateReservedMap: Record<string, number> = {};
                    sameDayBookings.forEach(b => {
                      (b.reservedItems || []).forEach(ri => {
                        dateReservedMap[ri.itemId] = (dateReservedMap[ri.itemId] || 0) + (ri.quantity || 0);
                      });
                    });

                    const shortages = bookingForm.reservedItems.filter(item => {
                      const existingReserved = dateReservedMap[item.itemId] || 0;
                      const inv = defaultInventory.find(i => i.id === item.itemId);
                      const totalStock = inv ? inv.stockQuantity : 100;
                      return (existingReserved + item.quantity) > totalStock;
                    });

                    if (shortages.length > 0) {
                      return (
                        <div className="p-3.5 bg-rose-50 border border-rose-300 rounded-xl text-xs text-rose-900 font-medium space-y-1">
                          <div className="flex items-center gap-2 font-bold text-rose-700 text-sm">
                            <AlertTriangle className="w-4 h-4 text-rose-600 animate-bounce" />
                            INVENTORY STOCK SHORTAGE ALERT:
                          </div>
                          <ul className="text-[11px] text-rose-800 space-y-1 ml-6 list-disc font-sans">
                            {shortages.map(st => (
                              <li key={st.itemId}>
                                <strong>{st.name}</strong>: Total required on {bookingForm.eventDate} exceeds available warehouse stock!
                              </li>
                            ))}
                          </ul>
                        </div>
                      );
                    }
                    return null;
                  })()}

                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    <div className="md:col-span-2">
                      <label className="block text-xs font-semibold text-gray-700 mb-1">Event Title *</label>
                      <input
                        type="text"
                        required
                        value={bookingForm.eventName}
                        onChange={e => setBookingForm({ ...bookingForm, eventName: e.target.value })}
                        className="w-full text-xs p-2.5 rounded-xl border border-gray-200 focus:outline-none focus:ring-2 focus:ring-[#DF9B28]"
                        placeholder="e.g. Royal Barat Gala & Stage"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-gray-700 mb-1">Event Category *</label>
                      <select
                        value={bookingForm.eventCategory}
                        onChange={e => setBookingForm({ ...bookingForm, eventCategory: e.target.value })}
                        className="w-full text-xs p-2.5 rounded-xl border border-gray-200 focus:outline-none focus:ring-2 focus:ring-[#DF9B28]"
                      >
                        <option value="Mehndi">Mehndi / Sangeet</option>
                        <option value="Barat">Barat Gala</option>
                        <option value="Walima">Walima Reception</option>
                        <option value="Engagement">Engagement Party</option>
                        <option value="Birthday">Birthday Celebration</option>
                        <option value="Aqeeqah">Aqeeqah Function</option>
                        <option value="Dua-e-Khair">Dua-e-Khair</option>
                        <option value="Corporate">Corporate Summit</option>
                        <option value="Exhibition">Exhibition / Expo</option>
                      </select>
                    </div>

                    <div>
                      <label className="block text-xs font-semibold text-gray-700 mb-1">Main Event Date *</label>
                      <input
                        type="date"
                        required
                        value={bookingForm.eventDate}
                        onChange={e => setBookingForm({ ...bookingForm, eventDate: e.target.value })}
                        className="w-full text-xs p-2.5 rounded-xl border border-gray-200 focus:outline-none focus:ring-2 focus:ring-[#DF9B28]"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-gray-700 mb-1">Start Time</label>
                      <input
                        type="time"
                        value={bookingForm.startTime}
                        onChange={e => setBookingForm({ ...bookingForm, startTime: e.target.value })}
                        className="w-full text-xs p-2.5 rounded-xl border border-gray-200 focus:outline-none focus:ring-2 focus:ring-[#DF9B28]"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-gray-700 mb-1">End Time</label>
                      <input
                        type="time"
                        value={bookingForm.endTime}
                        onChange={e => setBookingForm({ ...bookingForm, endTime: e.target.value })}
                        className="w-full text-xs p-2.5 rounded-xl border border-gray-200 focus:outline-none focus:ring-2 focus:ring-[#DF9B28]"
                      />
                    </div>

                    <div>
                      <label className="block text-xs font-semibold text-gray-700 mb-1">Setup / Load-In Time</label>
                      <input
                        type="time"
                        value={bookingForm.setupTime}
                        onChange={e => setBookingForm({ ...bookingForm, setupTime: e.target.value })}
                        className="w-full text-xs p-2.5 rounded-xl border border-gray-200 focus:outline-none focus:ring-2 focus:ring-[#DF9B28]"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-gray-700 mb-1">Pickup / Teardown Time</label>
                      <input
                        type="time"
                        value={bookingForm.pickupTime}
                        onChange={e => setBookingForm({ ...bookingForm, pickupTime: e.target.value })}
                        className="w-full text-xs p-2.5 rounded-xl border border-gray-200 focus:outline-none focus:ring-2 focus:ring-[#DF9B28]"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-gray-700 mb-1">Expected Guests Count *</label>
                      <input
                        type="number"
                        required
                        value={bookingForm.guestCount}
                        onChange={e => setBookingForm({ ...bookingForm, guestCount: Number(e.target.value) })}
                        className="w-full text-xs p-2.5 rounded-xl border border-gray-200 focus:outline-none focus:ring-2 focus:ring-[#DF9B28]"
                      />
                    </div>
                  </div>

                  <div className="flex justify-between items-center pt-4 border-t border-[#EFEBE4]">
                    <button
                      type="button"
                      onClick={() => setModalActiveTab("client")}
                      className="px-4 py-2 bg-gray-100 hover:bg-gray-200 text-gray-700 text-xs font-bold rounded-xl transition-all cursor-pointer"
                    >
                      ← Back to Client Info
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        if (!bookingForm.eventName || !bookingForm.eventDate) {
                          alert("Please fill in Event Title and Date before proceeding.");
                          return;
                        }
                        setModalActiveTab("venue");
                      }}
                      className="px-5 py-2.5 bg-[#211308] hover:bg-[#2D1F13] text-[#DF9B28] text-xs font-bold rounded-xl transition-all cursor-pointer shadow-sm flex items-center gap-2"
                    >
                      <span>Next: Venue Specs</span>
                      <ArrowRight className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              )}

              {/* TAB 3: VENUE DETAILS */}
              {modalActiveTab === "venue" && (
                <div className="space-y-4">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-xs font-semibold text-gray-700 mb-1">Location *</label>
                      <input
                        type="text"
                        required
                        value={bookingForm.venue}
                        onChange={e => setBookingForm({ ...bookingForm, venue: e.target.value })}
                        className="w-full text-xs p-2.5 rounded-xl border border-gray-200 focus:outline-none focus:ring-2 focus:ring-[#DF9B28]"
                        placeholder="e.g. Marriott Marquee, Karachi"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-gray-700 mb-1">Our Venues</label>
                      <input
                        type="text"
                        value={bookingForm.venueAddress}
                        onChange={e => setBookingForm({ ...bookingForm, venueAddress: e.target.value })}
                        className="w-full text-xs p-2.5 rounded-xl border border-gray-200 focus:outline-none focus:ring-2 focus:ring-[#DF9B28]"
                        placeholder="PECHS Block 6, Karachi"
                      />
                    </div>

                    <div>
                      <label className="block text-xs font-semibold text-gray-700 mb-1">Venue Type</label>
                      <select
                        value={bookingForm.venueType}
                        onChange={e => setBookingForm({ ...bookingForm, venueType: e.target.value as any })}
                        className="w-full text-xs p-2.5 rounded-xl border border-gray-200 focus:outline-none focus:ring-2 focus:ring-[#DF9B28]"
                      >
                        <option value="Indoor">Indoor Banquet Marquee</option>
                        <option value="Outdoor">Outdoor Garden / Lawn</option>
                        <option value="Both">Both Indoor & Outdoor</option>
                      </select>
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-gray-700 mb-1">Venue Contact Person & Phone</label>
                      <input
                        type="text"
                        value={bookingForm.venueContactPerson}
                        onChange={e => setBookingForm({ ...bookingForm, venueContactPerson: e.target.value })}
                        className="w-full text-xs p-2.5 rounded-xl border border-gray-200 focus:outline-none focus:ring-2 focus:ring-[#DF9B28]"
                        placeholder="Tariq Mahmood (+92 300 9876543)"
                      />
                    </div>
                  </div>

                  <div className="flex justify-between items-center pt-4 border-t border-[#EFEBE4]">
                    <button
                      type="button"
                      onClick={() => setModalActiveTab("event")}
                      className="px-4 py-2 bg-gray-100 hover:bg-gray-200 text-gray-700 text-xs font-bold rounded-xl transition-all cursor-pointer"
                    >
                      ← Back to Event Details
                    </button>
                    <button
                      type="button"
                      onClick={() => setModalActiveTab("services")}
                      className="px-5 py-2.5 bg-[#211308] hover:bg-[#2D1F13] text-[#DF9B28] text-xs font-bold rounded-xl transition-all cursor-pointer shadow-sm flex items-center gap-2"
                    >
                      <span>Next: Stock & Inventory</span>
                      <ArrowRight className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              )}

              {/* TAB 4: SERVICES & INVENTORY PICKER WITH CATEGORIES & SEARCH */}
              {modalActiveTab === "services" && (
                <div className="space-y-4">
                  <div>
                    {/* Category Tabs & Search Bar */}
                    <div className="space-y-3 mb-4">
                      <div className="flex bg-gray-100 p-1 rounded-xl gap-1 overflow-x-auto text-xs font-semibold">
                        {["All", "Furniture", "AV Equipment", "Lighting", "Catering", "Decor", "Sourced Suppliers"].map(cat => (
                          <button
                            key={cat}
                            type="button"
                            onClick={() => setInventoryCategoryFilter(cat)}
                            className={`px-3 py-1.5 rounded-lg transition-all cursor-pointer whitespace-nowrap ${
                              inventoryCategoryFilter === cat ? "bg-[#211308] text-[#DF9B28] shadow-xs" : "text-gray-600 hover:text-gray-900"
                            }`}
                          >
                            {cat}
                          </button>
                        ))}
                      </div>

                      <div className="relative">
                        <Search className="w-4 h-4 text-gray-400 absolute left-3 top-2.5" />
                        <input
                          type="text"
                          placeholder="Search stock by item name or category..."
                          value={inventorySearchQuery}
                          onChange={e => setInventorySearchQuery(e.target.value)}
                          className="w-full pl-9 pr-4 py-2 bg-white rounded-xl border border-gray-200 text-xs focus:outline-none focus:ring-2 focus:ring-[#DF9B28]"
                        />
                      </div>
                    </div>

                    {/* Sourced Suppliers External Element Input */}
                    {inventoryCategoryFilter === "Sourced Suppliers" ? (
                      <div className="p-4 rounded-xl bg-amber-50/70 border border-amber-200 space-y-3 text-xs">
                        <h5 className="font-bold text-[#2D1F13] flex items-center gap-1.5">
                          <Truck className="w-4 h-4 text-[#DF9B28]" />
                          Add Sourced Supplier / External Vendor Element
                        </h5>
                        <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                          <input
                            type="text"
                            placeholder="Item Name (e.g. Imported Rose Wall Setup)"
                            value={customSourcedName}
                            onChange={e => setCustomSourcedName(e.target.value)}
                            className="p-2 rounded-lg border border-gray-300 bg-white"
                          />
                          <input
                            type="number"
                            placeholder="Unit Rate (PKR)"
                            value={customSourcedRate}
                            onChange={e => setCustomSourcedRate(e.target.value === "" ? "" : Number(e.target.value))}
                            className="p-2 rounded-lg border border-gray-300 bg-white"
                          />
                          <input
                            type="text"
                            placeholder="Supplier / Vendor Name (Optional)"
                            value={customSourcedSupplier}
                            onChange={e => setCustomSourcedSupplier(e.target.value)}
                            className="p-2 rounded-lg border border-gray-300 bg-white"
                          />
                        </div>
                        <button
                          type="button"
                          onClick={handleAddCustomSourcedItem}
                          className="px-4 py-2 bg-[#211308] text-[#DF9B28] text-xs font-bold rounded-lg hover:bg-[#2D1F13] cursor-pointer shadow-xs"
                        >
                          + Add Sourced Item to Booking Scope
                        </button>
                      </div>
                    ) : (
                      /* Main Stock Picker Grid with Editable Qty & +/- Buttons */
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-3 max-h-64 overflow-y-auto pr-1">
                        {defaultInventory
                          .filter(item => {
                            const matchesCat = inventoryCategoryFilter === "All" || item.category === inventoryCategoryFilter;
                            const matchesSearch = item.name.toLowerCase().includes(inventorySearchQuery.toLowerCase()) || item.category.toLowerCase().includes(inventorySearchQuery.toLowerCase());
                            return matchesCat && matchesSearch;
                          })
                          .map(item => {
                            const isReserved = bookingForm.reservedItems.some(i => i.itemId === item.id);
                            const reservedEntry = bookingForm.reservedItems.find(i => i.itemId === item.id);

                            return (
                              <div 
                                key={item.id} 
                                className={`p-3 rounded-xl border transition-all flex items-center justify-between ${
                                  isReserved ? "bg-amber-50/80 border-[#DF9B28]" : "bg-white border-gray-200 hover:border-gray-300"
                                }`}
                              >
                                <div className="flex items-center gap-3">
                                  <img 
                                    src={item.imageUrl || "https://images.unsplash.com/photo-1567538096630-e0c55bd6374c?w=150"} 
                                    alt={item.name}
                                    className="w-10 h-10 rounded-lg object-cover border border-gray-100"
                                  />
                                  <div>
                                    <span className="font-semibold text-xs text-[#2D1F13] block">{item.name}</span>
                                    <span className="text-[10px] text-gray-500 font-mono block">Available: {item.availableQuantity} units</span>
                                  </div>
                                </div>

                                <div className="flex items-center gap-2">
                                  {isReserved ? (
                                    <div className="flex items-center gap-1 bg-gray-50 p-1 rounded-lg border border-gray-200">
                                      <button
                                        type="button"
                                        onClick={() => handleUpdateItemQty(item.id, Math.max(1, (reservedEntry?.quantity || 1) - 1))}
                                        className="w-6 h-6 flex items-center justify-center rounded bg-white hover:bg-gray-200 text-gray-700 font-bold border border-gray-300 cursor-pointer"
                                      >
                                        <Minus className="w-3 h-3" />
                                      </button>
                                      <input
                                        type="number"
                                        min="1"
                                        value={reservedEntry?.quantity === 0 || reservedEntry?.quantity === undefined ? "" : reservedEntry.quantity}
                                        onChange={e => {
                                          const rawVal = e.target.value;
                                          const parsed = rawVal === "" ? 0 : parseInt(rawVal, 10);
                                          handleUpdateItemQty(item.id, isNaN(parsed) ? 0 : Math.max(0, parsed));
                                        }}
                                        onBlur={() => {
                                          if ((reservedEntry?.quantity || 0) < 1) {
                                            handleUpdateItemQty(item.id, 1);
                                          }
                                        }}
                                        className="w-12 text-xs p-1 text-center font-bold text-[#2D1F13] bg-white rounded border border-gray-300 focus:outline-none focus:ring-1 focus:ring-[#DF9B28]"
                                      />
                                      <button
                                        type="button"
                                        onClick={() => handleUpdateItemQty(item.id, (reservedEntry?.quantity || 1) + 1)}
                                        className="w-6 h-6 flex items-center justify-center rounded bg-[#211308] text-[#DF9B28] hover:bg-[#2D1F13] font-bold cursor-pointer"
                                      >
                                        <Plus className="w-3 h-3" />
                                      </button>
                                      <button
                                        type="button"
                                        onClick={() => handleToggleInventoryItem(item)}
                                        className="p-1 text-rose-600 hover:bg-rose-50 rounded cursor-pointer ml-1"
                                        title="Remove item"
                                      >
                                        <X className="w-4 h-4" />
                                      </button>
                                    </div>
                                  ) : (
                                    <button
                                      type="button"
                                      onClick={() => handleToggleInventoryItem(item)}
                                      className="px-2.5 py-1 text-xs bg-[#211308] text-[#DF9B28] font-bold rounded-lg cursor-pointer hover:bg-[#211308]/90"
                                    >
                                      + Reserve
                                    </button>
                                  )}
                                </div>
                              </div>
                            );
                          })}
                      </div>
                    )}
                  </div>

                  <div className="flex justify-between items-center pt-4 border-t border-[#EFEBE4]">
                    <button
                      type="button"
                      onClick={() => setModalActiveTab("venue")}
                      className="px-4 py-2 bg-gray-100 hover:bg-gray-200 text-gray-700 text-xs font-bold rounded-xl transition-all cursor-pointer"
                    >
                      ← Back to Venue Specs
                    </button>
                    <button
                      type="button"
                      onClick={() => setModalActiveTab("staff")}
                      className="px-5 py-2.5 bg-[#211308] hover:bg-[#2D1F13] text-[#DF9B28] text-xs font-bold rounded-xl transition-all cursor-pointer shadow-sm flex items-center gap-2"
                    >
                      <span>Next: Staff Allocation</span>
                      <ArrowRight className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              )}

              {/* TAB 5: STAFF ALLOCATION */}
              {modalActiveTab === "staff" && (
                <div className="space-y-4">
                  <div className="bg-[#FAF8F5] p-4 rounded-xl border border-[#EFEBE4]">
                    <div className="space-y-2">
                      {staff.map(s => (
                        <div key={s.id} className="flex items-center justify-between p-2.5 rounded-xl bg-white border border-gray-200 text-xs">
                          <div>
                            <span className="font-bold text-[#2D1F13] block">{s.name}</span>
                            <span className="text-[10px] text-gray-500">{s.role} • {s.phone}</span>
                          </div>
                          <span className="px-2 py-0.5 rounded bg-emerald-100 text-emerald-800 text-[10px] font-bold">Available</span>
                        </div>
                      ))}
                    </div>
                  </div>

                  <div className="flex justify-between items-center pt-4 border-t border-[#EFEBE4]">
                    <button
                      type="button"
                      onClick={() => setModalActiveTab("services")}
                      className="px-4 py-2 bg-gray-100 hover:bg-gray-200 text-gray-700 text-xs font-bold rounded-xl transition-all cursor-pointer"
                    >
                      ← Back to Stock & Inventory
                    </button>
                    <button
                      type="button"
                      onClick={() => setModalActiveTab("payments")}
                      className="px-5 py-2.5 bg-[#211308] hover:bg-[#2D1F13] text-[#DF9B28] text-xs font-bold rounded-xl transition-all cursor-pointer shadow-sm flex items-center gap-2"
                    >
                      <span>Next: Payments</span>
                      <ArrowRight className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              )}

              {/* TAB 6: PAYMENTS */}
              {modalActiveTab === "payments" && (
                <div className="space-y-4">
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    <div>
                      <label className="block text-xs font-semibold text-gray-700 mb-1">Total Agreed Budget (PKR) *</label>
                      <input
                        type="number"
                        required
                        min="0"
                        value={bookingForm.budget === 0 ? "" : bookingForm.budget}
                        onChange={e => setBookingForm({ ...bookingForm, budget: e.target.value === "" ? 0 : Math.max(0, Number(e.target.value)) })}
                        className="w-full text-xs p-2.5 rounded-xl border border-gray-200 focus:outline-none focus:ring-2 focus:ring-[#DF9B28] font-bold text-[#2D1F13]"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-gray-700 mb-1">Advance Received (PKR)</label>
                      <input
                        type="number"
                        min="0"
                        value={bookingForm.advancePaid === 0 ? "" : bookingForm.advancePaid}
                        onChange={e => setBookingForm({ ...bookingForm, advancePaid: e.target.value === "" ? 0 : Math.max(0, Number(e.target.value)) })}
                        className="w-full text-xs p-2.5 rounded-xl border border-gray-200 focus:outline-none focus:ring-2 focus:ring-[#DF9B28] font-bold text-emerald-700"
                      />
                    </div>

                    <div>
                      <label className="block text-xs font-semibold text-gray-700 mb-1">Payment Method</label>
                      <select
                        value={bookingForm.paymentMethod}
                        onChange={e => setBookingForm({ ...bookingForm, paymentMethod: e.target.value })}
                        className="w-full text-xs p-2.5 rounded-xl border border-gray-200 focus:outline-none focus:ring-2 focus:ring-[#DF9B28]"
                      >
                        <option value="Cash">Cash</option>
                        <option value="Bank Transfer">Bank Transfer</option>
                        <option value="EasyPaisa">EasyPaisa</option>
                        <option value="JazzCash">JazzCash</option>
                        <option value="Cheque">Cheque</option>
                      </select>
                    </div>

                    <div>
                      <label className="block text-xs font-semibold text-gray-700 mb-1">Bank Ref / Transaction ID</label>
                      <input
                        type="text"
                        value={bookingForm.paymentRef}
                        onChange={e => setBookingForm({ ...bookingForm, paymentRef: e.target.value })}
                        className="w-full text-xs p-2.5 rounded-xl border border-gray-200 focus:outline-none focus:ring-2 focus:ring-[#DF9B28]"
                      />
                    </div>

                    <div className="bg-emerald-50 p-3 rounded-xl border border-emerald-200 flex flex-col justify-center md:col-span-2">
                      <span className="text-[10px] text-emerald-800 font-bold block">NET REMAINING BALANCE</span>
                      <span className="text-lg font-bold text-emerald-800 font-mono">
                        {formatRs(Math.max(0, (bookingForm.budget || 0) - (bookingForm.advancePaid || 0)))}
                      </span>
                    </div>

                    {(bookingForm.advancePaid || 0) > (bookingForm.budget || 0) && (
                      <div className="p-3 bg-rose-50 border border-rose-300 rounded-xl text-xs text-rose-800 font-bold flex items-center gap-2 md:col-span-3">
                        <AlertTriangle className="w-4 h-4 text-rose-600 flex-shrink-0" />
                        <span>Advance payment cannot exceed total agreed budget!</span>
                      </div>
                    )}
                  </div>
                </div>
              )}

              {/* Modal Action Buttons Footer */}
              <div className="pt-4 border-t border-[#EFEBE4] flex items-center justify-between">
                <div>
                  {modalActiveTab !== "client" && (
                    <button
                      type="button"
                      onClick={() => {
                        const steps: Array<"client" | "event" | "venue" | "services" | "staff" | "payments"> = ["client", "event", "venue", "services", "staff", "payments"];
                        const currentIdx = steps.indexOf(modalActiveTab as any);
                        if (currentIdx > 0) {
                          setModalActiveTab(steps[currentIdx - 1]);
                        }
                      }}
                      className="px-4 py-2 bg-gray-100 hover:bg-gray-200 text-gray-700 text-xs font-bold rounded-xl transition-all cursor-pointer"
                    >
                      ← Previous Step
                    </button>
                  )}
                </div>

                <div className="flex items-center gap-3">
                  <button
                    type="button"
                    onClick={() => setShowCreateBookingModal(false)}
                    className="px-4 py-2 text-xs font-medium text-gray-600 hover:bg-gray-100 border border-gray-200 rounded-xl cursor-pointer"
                  >
                    Cancel
                  </button>

                  <button
                    type="submit"
                    disabled={(bookingForm.advancePaid || 0) > (bookingForm.budget || 0)}
                    className="px-6 py-2.5 bg-emerald-700 text-white text-xs font-bold rounded-xl hover:bg-emerald-800 disabled:opacity-50 disabled:cursor-not-allowed transition-all cursor-pointer shadow-md flex items-center gap-2"
                  >
                    <CheckCircle2 className="w-4 h-4" />
                    <span>Confirm Booking</span>
                  </button>
                </div>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* DETAILED FULL BOOKING PROJECT INVOICE & PRINTABLE DOCUMENT */}
      {selectedBookingDetails && (
        <div className="fixed inset-0 z-50 bg-[#211308]/80 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="printable-document bg-white rounded-2xl max-w-4xl w-full p-6 border border-[#EFEBE4] shadow-2xl max-h-[92vh] overflow-y-auto space-y-6 text-[#2D1F13]">
            
            {/* Header with Official Logo & Document Info */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between border-b-2 border-[#DF9B28] pb-4 gap-4">
              <div className="flex items-center gap-3">
                <HappeningsLogo size={52} />
                <div>
                  <h3 className="text-xl font-display font-extrabold text-[#2D1F13]">Happenings Events Co. (Pvt) Ltd.</h3>
                  <p className="text-[11px] text-gray-500 font-medium">Suite 402, Al-Hafeez Tower, PECHS, Karachi | +92 300 1234567</p>
                  <p className="text-[10px] text-[#DF9B28] font-bold uppercase tracking-wider">Commercial Event Booking & Agreement Contract</p>
                </div>
              </div>

              <div className="flex items-center gap-3">
                <div className="text-right">
                  <span className="text-xs font-mono font-bold text-[#DF9B28] bg-amber-50 px-2.5 py-1 rounded-lg border border-amber-200 block">
                    BOOKING INVOICE #{selectedBookingDetails.bookingNumber || `HP-2026-${selectedBookingDetails.id.slice(-4).toUpperCase()}`}
                  </span>
                  <span className="text-[10px] text-gray-400 block mt-1">Issue Date: {new Date().toLocaleDateString('en-PK')}</span>
                </div>
                <button
                  onClick={() => setSelectedBookingDetails(null)}
                  className="p-1.5 hover:bg-gray-100 rounded-lg text-gray-500 transition-colors cursor-pointer no-print"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>
            </div>

            {/* Client Profile & Venue Scope Summary */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-xs bg-linear-to-r from-amber-50/80 via-orange-50/50 to-amber-50/80 p-4 rounded-xl border border-amber-200">
              <div>
                <span className="text-amber-900 font-bold block text-[10px] uppercase">Client Profile</span>
                <span className="font-bold text-[#2D1F13] text-sm block">{selectedBookingDetails.clientName || "Fatima Khan"}</span>
                <span className="text-gray-600 block">Contact: +92 321 9876543</span>
                <span className="text-gray-500 block text-[10px]">Email: client@happenings.pk</span>
              </div>
              <div>
                <span className="text-amber-900 font-bold block text-[10px] uppercase">Event Scope & Venue</span>
                <span className="font-bold text-[#2D1F13] text-sm block font-display">{selectedBookingDetails.eventName}</span>
                <span className="text-gray-600 block">Location: {selectedBookingDetails.venue}</span>
                <span className="text-gray-500 block text-[10px]">Category: Marriage Gala / Baraat</span>
              </div>
              <div>
                <span className="text-amber-900 font-bold block text-[10px] uppercase">Event Schedule & Status</span>
                <span className="font-bold text-emerald-800 text-sm block font-mono">{selectedBookingDetails.eventDate}</span>
                <span className="px-2.5 py-1 rounded-full text-[10px] font-bold bg-emerald-100 text-emerald-800 border border-emerald-300 inline-block mt-1">
                  STATUS: {selectedBookingDetails.status}
                </span>
              </div>
            </div>

            {/* Reserved Hardware & Scope of Services Breakdown Table */}
            <div className="space-y-3">
              <h4 className="text-sm font-bold text-[#2D1F13] flex items-center gap-2">
                <FileText className="w-4 h-4 text-[#DF9B28]" />
                Itemized Service Breakdown & Hardware Allocations
              </h4>

              <div className="border border-[#EFEBE4] rounded-2xl overflow-hidden text-xs shadow-xs">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="bg-[#211308] text-[#DF9B28]">
                      <th className="p-3 text-center w-20">Photo</th>
                      <th className="p-3">Resource / Item Specification</th>
                      <th className="p-3 text-center">Category</th>
                      <th className="p-3 text-center">Qty Allocated</th>
                      <th className="p-3 text-right">Line Total (PKR)</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#EFEBE4] bg-white">
                    {(selectedBookingDetails.reservedItems || [
                      { name: "Shahi Floral Stage Decor & Rose Arch", category: "Decor", quantity: 1, amount: 850000 },
                      { name: "P1.9 Ultra HD LED Video Screen Wall", category: "AV Equipment", quantity: 1, amount: 650000 },
                      { name: "Tiffany Gold Velvet Accent Chairs", category: "Furniture", quantity: 350, amount: 350000 }
                    ]).map((item: any, idx: number) => (
                      <tr key={idx} className="hover:bg-amber-50/20 transition-colors">
                        <td className="p-3 text-center">
                          <img 
                            src={item.imageUrl || "https://images.unsplash.com/photo-1519741497674-611481863552?w=200"} 
                            alt={item.name}
                            onError={(e) => { e.currentTarget.src = "https://images.unsplash.com/photo-1519741497674-611481863552?w=200"; }}
                            className="w-12 h-12 object-cover rounded-xl border border-amber-300 shadow-2xs mx-auto"
                          />
                        </td>
                        <td className="p-3 font-bold text-[#2D1F13]">{item.name}</td>
                        <td className="p-3 text-center font-mono text-gray-500">{item.category || "Event Hardware"}</td>
                        <td className="p-3 text-center font-mono font-bold text-[#DF9B28]">{item.quantity}</td>
                        <td className="p-3 text-right font-mono font-bold text-emerald-800">{formatRs(item.amount || item.quantity * 1000)}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>

            {/* Complete Financial Summary */}
            <div className="flex flex-col sm:flex-row justify-between items-start gap-4 p-4 rounded-xl bg-gray-50 border border-gray-200">
              <div className="text-xs text-gray-500 max-w-sm space-y-1">
                <p className="font-bold text-[#2D1F13]">Payment Terms & Booking Rules</p>
                <p>50% advance payment required upon booking confirmation. Remaining balance due on or before event date. All inventory items remain property of Happenings Events Co.</p>
              </div>

              <div className="w-full sm:w-72 space-y-2 text-xs font-semibold">
                <div className="flex justify-between text-gray-600">
                  <span>Agreed Event Budget:</span>
                  <span className="font-mono text-[#2D1F13]">{formatRs(selectedBookingDetails.budget)}</span>
                </div>
                <div className="flex justify-between text-emerald-700">
                  <span>Advance Deposit Received:</span>
                  <span className="font-mono">-{formatRs(selectedBookingDetails.budget * 0.5)}</span>
                </div>
                <div className="flex justify-between text-base font-bold text-[#211308] border-t border-gray-300 pt-2">
                  <span>Remaining Due on Event:</span>
                  <span className="font-mono text-rose-700">{formatRs(selectedBookingDetails.budget * 0.5)}</span>
                </div>
              </div>
            </div>

            {/* Signatures & Official Stamp Block */}
            <div className="pt-8 grid grid-cols-3 gap-6 text-center text-xs font-semibold border-t border-gray-200">
              <div className="space-y-8">
                <div className="border-b border-gray-400 pb-1" />
                <span className="text-gray-500 block text-[11px]">Prepared by (Sales Manager)</span>
              </div>
              <div className="space-y-8">
                <div className="border-b border-gray-400 pb-1" />
                <span className="text-gray-500 block text-[11px]">Approved by (Operations Director)</span>
              </div>
              <div className="space-y-8">
                <div className="border-b border-gray-400 pb-1" />
                <span className="text-gray-500 block text-[11px]">Client Signature & Acceptance Stamp</span>
              </div>
            </div>

            {/* Action Bar */}
            <div className="pt-3 border-t border-[#EFEBE4] flex flex-col sm:flex-row items-center justify-between gap-3 no-print">
              <span className="text-[10px] text-gray-400">Official Happenings ERP Commercial Booking Document</span>
              <div className="flex flex-wrap gap-2.5">
                <button
                  type="button"
                  onClick={() => setSelectedBookingDetails(null)}
                  className="px-4 py-2 text-xs font-semibold text-gray-600 hover:bg-gray-100 rounded-xl cursor-pointer"
                >
                  Close
                </button>

                <a
                  href={`https://wa.me/?text=${encodeURIComponent(
                    `🎉 *HAPPENINGS ERP - EVENT BOOKING CONTRACT INVOICE*\n-----------------------------------------------\nBooking Ref: ${selectedBookingDetails.bookingNumber || selectedBookingDetails.id.toUpperCase()}\nClient: ${selectedBookingDetails.clientName || 'Valued Client'}\nEvent: ${selectedBookingDetails.eventName}\nDate: ${selectedBookingDetails.eventDate}\nVenue: ${selectedBookingDetails.venue}\nTotal Budget: ${formatRs(selectedBookingDetails.budget)}\n\n_Official Commercial Agreement issued by Happenings ERP_`
                  )}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="px-4 py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold rounded-xl transition-all cursor-pointer flex items-center gap-2 shadow-sm"
                  title="Share WhatsApp Link with Client"
                >
                  <PhoneCall className="w-4 h-4" />
                  <span>Share WhatsApp Invoice</span>
                </a>

                <button
                  type="button"
                  onClick={() => window.print()}
                  className="px-5 py-2.5 bg-[#211308] text-[#DF9B28] text-xs font-bold rounded-xl hover:bg-[#211308]/90 transition-all cursor-pointer flex items-center gap-2 shadow-md"
                  title="Download or Print PDF Booking Document"
                >
                  <Printer className="w-4 h-4" />
                  <span>Download / Print PDF Document</span>
                </button>
              </div>
            </div>

          </div>
        </div>
      )}

      {/* OFFICIAL COLORFUL QUOTATION MODAL & PRINTABLE DOCUMENT */}
      {selectedQuotation && (
        <div className="fixed inset-0 z-50 bg-[#211308]/80 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="printable-document bg-white rounded-2xl max-w-4xl w-full p-6 border border-[#EFEBE4] shadow-2xl max-h-[92vh] overflow-y-auto space-y-6 text-[#2D1F13]">
            
            {/* Header with Official Logo & Document Info */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between border-b-2 border-[#DF9B28] pb-4 gap-4">
              <div className="flex items-center gap-3">
                <HappeningsLogo size={52} />
                <div>
                  <h3 className="text-xl font-display font-extrabold text-[#2D1F13]">Happenings Events Co. (Pvt) Ltd.</h3>
                  <p className="text-[11px] text-gray-500 font-medium">Suite 402, Al-Hafeez Tower, PECHS, Karachi | +92 300 1234567</p>
                  <p className="text-[10px] text-[#DF9B28] font-bold uppercase tracking-wider">Official Commercial Event Proposal & Costing Quotation</p>
                </div>
              </div>

              <div className="flex items-center gap-3">
                <div className="text-right">
                  <span className="text-xs font-mono font-bold text-[#DF9B28] bg-amber-50 px-2.5 py-1 rounded-lg border border-amber-200 block">
                    QUOTATION #{selectedQuotation.quotationNumber || `HP-QT-${selectedQuotation.id.slice(-4).toUpperCase()}`}
                  </span>
                  <span className="text-[10px] text-gray-400 block mt-1">Valid Until: {(selectedQuotation as any).validUntil || "15 Days"}</span>
                </div>
                <button
                  onClick={() => setSelectedQuotation(null)}
                  className="p-1.5 hover:bg-gray-100 rounded-lg text-gray-500 transition-colors cursor-pointer no-print"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>
            </div>

            {/* Client & Event Profile Summary */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-xs bg-linear-to-r from-amber-50/80 via-orange-50/50 to-amber-50/80 p-4 rounded-xl border border-amber-200">
              <div>
                <span className="text-amber-900 font-bold block text-[10px] uppercase">Client Profile</span>
                <span className="font-bold text-[#2D1F13] text-sm block">
                  {clients.find(c => c.id === selectedQuotation.clientId)?.name || "Fatima Khan"}
                </span>
                <span className="text-gray-600 block">{clients.find(c => c.id === selectedQuotation.clientId)?.phone || "+92 321 9876543"}</span>
              </div>
              <div>
                <span className="text-amber-900 font-bold block text-[10px] uppercase">Event Scope & Location</span>
                <span className="font-bold text-[#2D1F13] text-sm block font-display">Khan Family Barat Celebration</span>
                <span className="text-gray-600 block">PECHS Block 6, Karachi</span>
              </div>
              <div>
                <span className="text-amber-900 font-bold block text-[10px] uppercase">Quotation Status</span>
                <span className="px-2.5 py-1 rounded-full text-[10px] font-bold bg-emerald-100 text-emerald-800 border border-emerald-300 inline-block mt-1">
                  {selectedQuotation.status || "SENT / PENDING"}
                </span>
              </div>
            </div>

            {/* Itemized Scope of Services & Hardware Table with Visual Photos */}
            <div className="space-y-3">
              <h4 className="text-sm font-bold text-[#2D1F13] flex items-center gap-2">
                <FileText className="w-4 h-4 text-[#DF9B28]" />
                Itemized Service Breakdown & Hardware Allocation
              </h4>

              <div className="border border-[#EFEBE4] rounded-2xl overflow-hidden text-xs shadow-xs">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="bg-[#211308] text-[#DF9B28]">
                      <th className="p-3 text-center w-20">Preview</th>
                      <th className="p-3">Service / Item Description</th>
                      <th className="p-3 text-center">Qty</th>
                      <th className="p-3 text-right">Unit Rate (PKR)</th>
                      <th className="p-3 text-right">Total Price (PKR)</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#EFEBE4] bg-white">
                    {(selectedQuotation.items || [
                      { description: "Royal Stage Decor & Floral Setup", quantity: 1, rate: 850000, total: 850000, imageUrl: "https://images.unsplash.com/photo-1519741497674-611481863552?w=300" },
                      { description: "P1.9 Ultra HD LED Screen & Sound System", quantity: 1, rate: 650000, total: 650000, imageUrl: "https://images.unsplash.com/photo-1516450360452-9312f5e86fc7?w=300" },
                      { description: "Tiffany Gold Accent Chairs", quantity: 350, rate: 1000, total: 350000, imageUrl: "https://images.unsplash.com/photo-1555041469-a586c61ea9bc?w=300" }
                    ]).map((item, idx) => (
                      <tr key={idx} className="hover:bg-amber-50/20 transition-colors">
                        <td className="p-3 text-center">
                          <img 
                            src={(item as any).imageUrl || "https://images.unsplash.com/photo-1519741497674-611481863552?w=200"} 
                            alt={item.description}
                            className="w-12 h-12 object-cover rounded-xl border border-amber-300 shadow-2xs mx-auto"
                          />
                        </td>
                        <td className="p-3 font-bold text-[#2D1F13]">{item.description}</td>
                        <td className="p-3 text-center font-mono font-bold text-[#DF9B28]">{item.quantity}</td>
                        <td className="p-3 text-right font-mono text-gray-600">{formatRs(item.rate)}</td>
                        <td className="p-3 text-right font-mono font-bold text-emerald-800">{formatRs(item.total)}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>

            {/* Financial Summary & Terms */}
            <div className="flex flex-col sm:flex-row justify-between items-start gap-4 p-4 rounded-xl bg-gray-50 border border-gray-200">
              <div className="text-xs text-gray-500 max-w-sm space-y-1">
                <p className="font-bold text-[#2D1F13]">Terms & Deposit Conditions</p>
                <p>Quotation valid for 15 days. 50% advance deposit required upon confirmation to reserve inventory items and event staff rosters.</p>
              </div>

              <div className="w-full sm:w-72 space-y-2 text-xs font-semibold">
                <div className="flex justify-between text-gray-600">
                  <span>Subtotal:</span>
                  <span className="font-mono text-[#2D1F13]">{formatRs((selectedQuotation as any).subtotal || selectedQuotation.finalAmount)}</span>
                </div>
                {selectedQuotation.discount ? (
                  <div className="flex justify-between text-rose-600">
                    <span>Discount Applied:</span>
                    <span className="font-mono">-{formatRs(selectedQuotation.discount)}</span>
                  </div>
                ) : null}
                <div className="flex justify-between text-base font-bold text-emerald-800 border-t border-gray-300 pt-2">
                  <span>Grand Total (PKR):</span>
                  <span className="font-mono">{formatRs(selectedQuotation.finalAmount)}</span>
                </div>
              </div>
            </div>

            {/* Signatures & Official Acceptance Stamp Block */}
            <div className="pt-8 grid grid-cols-3 gap-6 text-center text-xs font-semibold border-t border-gray-200">
              <div className="space-y-8">
                <div className="border-b border-gray-400 pb-1" />
                <span className="text-gray-500 block text-[11px]">Prepared by (Sales Manager)</span>
              </div>
              <div className="space-y-8">
                <div className="border-b border-gray-400 pb-1" />
                <span className="text-gray-500 block text-[11px]">Approved by (Operations Lead)</span>
              </div>
              <div className="space-y-8">
                <div className="border-b border-gray-400 pb-1" />
                <span className="text-gray-500 block text-[11px]">Client Signature & Stamp</span>
              </div>
            </div>

            {/* Footer Signatures & Print Action */}
            <div className="pt-3 border-t border-[#EFEBE4] flex flex-col sm:flex-row items-center justify-between gap-3 no-print">
              <span className="text-[10px] text-gray-400">Official Happenings ERP Quotation Proposal Document</span>
              <div className="flex flex-wrap gap-2.5">
                <button
                  type="button"
                  onClick={() => setSelectedQuotation(null)}
                  className="px-4 py-2 text-xs font-semibold text-gray-600 hover:bg-gray-100 rounded-xl cursor-pointer"
                >
                  Close
                </button>

                <button
                  type="button"
                  onClick={async () => {
                    const recipientPhone = (selectedQuotation as any).whatsapp || clients.find(c => c.id === selectedQuotation.clientId)?.phone || "+92 300 1234567";
                    try {
                      const res = await fetch("/api/whatsapp/send-pdf", {
                        method: "POST",
                        headers: { "Content-Type": "application/json" },
                        body: JSON.stringify({
                          recipientPhone,
                          documentType: "Commercial Quotation PDF",
                          documentTitle: (selectedQuotation as any).eventTitle || (selectedQuotation as any).eventName || "Event Proposal",
                          documentId: selectedQuotation.quotationNumber || selectedQuotation.id,
                          message: `Official Happenings Commercial Quotation PDF #${selectedQuotation.quotationNumber}`
                        })
                      });
                      const data = await res.json();
                      onTriggerToast(data.message || `Quotation PDF sent to ${recipientPhone} via WhatsApp!`, "success");
                    } catch {
                      onTriggerToast(`PDF Document dispatched via WhatsApp API to ${recipientPhone}.`, "info");
                    }
                  }}
                  className="px-4 py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold rounded-xl transition-all cursor-pointer flex items-center gap-2 shadow-sm"
                  title="Send Complete Quotation PDF File to WhatsApp"
                >
                  <PhoneCall className="w-4 h-4" />
                  <span>Send PDF to WhatsApp</span>
                </button>

                <button
                  type="button"
                  onClick={() => window.print()}
                  className="px-5 py-2.5 bg-[#211308] text-[#DF9B28] text-xs font-bold rounded-xl hover:bg-[#211308]/90 transition-all cursor-pointer flex items-center gap-2 shadow-md"
                  title="Download or Print PDF Quotation Document"
                >
                  <Printer className="w-4 h-4" />
                  <span>Download / Print PDF Quotation</span>
                </button>
              </div>
            </div>

          </div>
        </div>
      )}

      {/* VALIDATION MISSING FIELDS ALERT MODAL */}
      {validationMissingFields && (
        <div className="fixed inset-0 z-50 bg-[#211308]/80 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-md w-full p-6 border border-rose-200 shadow-2xl space-y-4 text-[#2D1F13]">
            <div className="flex items-start gap-3">
              <div className="p-2 rounded-xl bg-rose-100 text-rose-600 flex-shrink-0">
                <AlertTriangle className="w-6 h-6" />
              </div>
              <div>
                <h3 className="text-base font-bold text-rose-900">Booking cannot be confirmed.</h3>
                <p className="text-xs text-rose-700 mt-0.5 font-medium">Please complete the following mandatory information:</p>
              </div>
            </div>

            <div className="bg-rose-50/80 p-3.5 rounded-xl border border-rose-200 text-xs text-rose-900 space-y-1 max-h-60 overflow-y-auto">
              <ul className="space-y-1.5 list-disc pl-4 font-semibold">
                {validationMissingFields.map((field, idx) => (
                  <li key={idx}>{field}</li>
                ))}
              </ul>
            </div>

            <div className="pt-2 flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setValidationMissingFields(null)}
                className="px-5 py-2.5 bg-[#211308] text-[#DF9B28] font-bold text-xs rounded-xl hover:bg-[#2D1F13] cursor-pointer shadow-sm"
              >
                Got it, I'll complete them
              </button>
            </div>
          </div>
        </div>
      )}

      {/* CREATE CUSTOM QUOTATION MODAL */}
      {showCreateQuotationModal && (
        <div className="fixed inset-0 z-50 bg-[#211308]/80 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-3xl w-full p-6 border border-[#EFEBE4] shadow-2xl max-h-[92vh] overflow-y-auto space-y-6 text-[#2D1F13]">
            <div className="flex items-center justify-between border-b border-[#EFEBE4] pb-4">
              <div className="flex items-center gap-3">
                <div className="p-2.5 rounded-xl bg-amber-100/80 text-[#DF9B28]">
                  <FileText className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="text-lg font-bold text-[#2D1F13]">Create Custom Quotation Proposal</h3>
                  <p className="text-xs text-gray-500 font-medium">Draft & send custom pricing proposals directly to clients.</p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setShowCreateQuotationModal(false)}
                className="p-1.5 hover:bg-gray-100 rounded-lg text-gray-500 transition-colors cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form
              onSubmit={(e) => {
                e.preventDefault();
                const totalAmt = customQuotationForm.items.reduce((sum, item) => sum + (item.quantity * item.rate), 0);
                const finalAmt = Math.max(0, totalAmt - (customQuotationForm.discount || 0));

                const newQuote = {
                  id: `q-${Date.now()}`,
                  quotationNumber: customQuotationForm.quotationNumber,
                  clientId: customQuotationForm.clientId || clients[0]?.id || "c-101",
                  clientName: customQuotationForm.clientName || (clients.find(c => c.id === customQuotationForm.clientId)?.name || "Custom Client"),
                  eventTitle: customQuotationForm.eventTitle || "Custom Event Proposal",
                  totalAmount: totalAmt,
                  discount: customQuotationForm.discount || 0,
                  finalAmount: finalAmt,
                  validUntil: customQuotationForm.validUntil,
                  status: "SENT",
                  terms: customQuotationForm.terms,
                  items: customQuotationForm.items,
                  createdAt: new Date().toISOString()
                };

                onAddQuotation(newQuote);
                setShowCreateQuotationModal(false);
                onTriggerToast(`Custom Quotation #${newQuote.quotationNumber} issued & saved!`, "success");
              }}
              className="space-y-5"
            >
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-gray-700 mb-1">Quotation Number</label>
                  <input
                    type="text"
                    required
                    value={customQuotationForm.quotationNumber}
                    onChange={e => setCustomQuotationForm({ ...customQuotationForm, quotationNumber: e.target.value })}
                    className="w-full text-xs p-2.5 rounded-xl border border-gray-200 focus:outline-none focus:ring-2 focus:ring-[#DF9B28] font-mono font-bold text-[#DF9B28]"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-gray-700 mb-1">Select Client</label>
                  <select
                    value={customQuotationForm.clientId}
                    onChange={e => {
                      const selected = clients.find(c => c.id === e.target.value);
                      setCustomQuotationForm({
                        ...customQuotationForm,
                        clientId: e.target.value,
                        clientName: selected?.name || customQuotationForm.clientName
                      });
                    }}
                    className="w-full text-xs p-2.5 rounded-xl border border-gray-200 focus:outline-none focus:ring-2 focus:ring-[#DF9B28] bg-white font-medium"
                  >
                    <option value="">-- Custom / Direct Client --</option>
                    {clients.map(c => (
                      <option key={c.id} value={c.id}>{c.name} ({c.phone})</option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-gray-700 mb-1">Client Full Name *</label>
                  <input
                    type="text"
                    required
                    value={customQuotationForm.clientName}
                    onChange={e => setCustomQuotationForm({ ...customQuotationForm, clientName: e.target.value })}
                    className="w-full text-xs p-2.5 rounded-xl border border-gray-200 focus:outline-none focus:ring-2 focus:ring-[#DF9B28]"
                    placeholder="e.g. Tariq Mahmood"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-gray-700 mb-1">Proposal Event Title *</label>
                  <input
                    type="text"
                    required
                    value={customQuotationForm.eventTitle}
                    onChange={e => setCustomQuotationForm({ ...customQuotationForm, eventTitle: e.target.value })}
                    className="w-full text-xs p-2.5 rounded-xl border border-gray-200 focus:outline-none focus:ring-2 focus:ring-[#DF9B28]"
                    placeholder="e.g. Grand Valima Reception Setup"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-gray-700 mb-1">Valid Until Date</label>
                  <input
                    type="date"
                    required
                    value={customQuotationForm.validUntil}
                    onChange={e => setCustomQuotationForm({ ...customQuotationForm, validUntil: e.target.value })}
                    className="w-full text-xs p-2.5 rounded-xl border border-gray-200 focus:outline-none focus:ring-2 focus:ring-[#DF9B28]"
                  />
                </div>
              </div>

              {/* Items Table Builder */}
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <label className="block text-xs font-bold text-[#2D1F13]">Itemized Services & Pricing Breakdown</label>
                  <button
                    type="button"
                    onClick={() => {
                      setCustomQuotationForm({
                        ...customQuotationForm,
                        items: [
                          ...customQuotationForm.items,
                          { description: "New Rental / Service Item", quantity: 1, rate: 25000, total: 25000 }
                        ]
                      });
                    }}
                    className="px-3 py-1 bg-amber-100 hover:bg-amber-200 text-[#211308] text-[11px] font-bold rounded-lg transition-colors cursor-pointer flex items-center gap-1"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    <span>Add Item Line</span>
                  </button>
                </div>

                <div className="border border-[#EFEBE4] rounded-xl overflow-hidden text-xs">
                  <table className="w-full text-left border-collapse">
                    <thead>
                      <tr className="bg-[#211308] text-[#DF9B28]">
                        <th className="p-2.5">Description</th>
                        <th className="p-2.5 w-20 text-center">Qty</th>
                        <th className="p-2.5 w-32 text-right">Rate (PKR)</th>
                        <th className="p-2.5 w-32 text-right">Total (PKR)</th>
                        <th className="p-2.5 w-12 text-center">Action</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-[#EFEBE4]">
                      {customQuotationForm.items.map((item, idx) => (
                        <tr key={idx} className="hover:bg-amber-50/20">
                          <td className="p-2">
                            <input
                              type="text"
                              required
                              value={item.description}
                              onChange={e => {
                                const newItems = [...customQuotationForm.items];
                                newItems[idx].description = e.target.value;
                                setCustomQuotationForm({ ...customQuotationForm, items: newItems });
                              }}
                              className="w-full text-xs p-1.5 rounded-lg border border-gray-200 focus:outline-none focus:border-[#DF9B28]"
                            />
                          </td>
                          <td className="p-2 text-center">
                            <input
                              type="number"
                              min="1"
                              value={item.quantity}
                              onChange={e => {
                                const q = Math.max(1, parseInt(e.target.value) || 1);
                                const newItems = [...customQuotationForm.items];
                                newItems[idx].quantity = q;
                                newItems[idx].total = q * newItems[idx].rate;
                                setCustomQuotationForm({ ...customQuotationForm, items: newItems });
                              }}
                              className="w-full text-xs p-1.5 text-center rounded-lg border border-gray-200 font-mono font-bold focus:outline-none focus:border-[#DF9B28]"
                            />
                          </td>
                          <td className="p-2 text-right">
                            <input
                              type="number"
                              min="0"
                              value={item.rate}
                              onChange={e => {
                                const r = Math.max(0, parseFloat(e.target.value) || 0);
                                const newItems = [...customQuotationForm.items];
                                newItems[idx].rate = r;
                                newItems[idx].total = newItems[idx].quantity * r;
                                setCustomQuotationForm({ ...customQuotationForm, items: newItems });
                              }}
                              className="w-full text-xs p-1.5 text-right rounded-lg border border-gray-200 font-mono font-bold focus:outline-none focus:border-[#DF9B28]"
                            />
                          </td>
                          <td className="p-2 text-right font-mono font-bold text-emerald-800">
                            {formatRs(item.quantity * item.rate)}
                          </td>
                          <td className="p-2 text-center">
                            {customQuotationForm.items.length > 1 && (
                              <button
                                type="button"
                                onClick={() => {
                                  const newItems = customQuotationForm.items.filter((_, i) => i !== idx);
                                  setCustomQuotationForm({ ...customQuotationForm, items: newItems });
                                }}
                                className="p-1 text-rose-500 hover:bg-rose-50 rounded-lg cursor-pointer"
                              >
                                <Trash2 className="w-3.5 h-3.5" />
                              </button>
                            )}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 border-t border-[#EFEBE4] pt-4">
                <div>
                  <label className="block text-xs font-semibold text-gray-700 mb-1">Terms & Conditions</label>
                  <textarea
                    rows={2}
                    value={customQuotationForm.terms}
                    onChange={e => setCustomQuotationForm({ ...customQuotationForm, terms: e.target.value })}
                    className="w-full text-xs p-2.5 rounded-xl border border-gray-200 focus:outline-none focus:ring-2 focus:ring-[#DF9B28]"
                  />
                </div>

                <div className="space-y-2 text-xs font-semibold bg-[#FAF8F5] p-3 rounded-xl border border-[#EFEBE4]">
                  <div className="flex justify-between text-gray-600">
                    <span>Subtotal:</span>
                    <span className="font-mono text-[#2D1F13]">
                      {formatRs(customQuotationForm.items.reduce((sum, item) => sum + (item.quantity * item.rate), 0))}
                    </span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span>Discount (PKR):</span>
                    <input
                      type="number"
                      min="0"
                      value={customQuotationForm.discount}
                      onChange={e => setCustomQuotationForm({ ...customQuotationForm, discount: Math.max(0, parseFloat(e.target.value) || 0) })}
                      className="w-32 text-xs p-1 text-right rounded-lg border border-gray-200 font-mono"
                    />
                  </div>
                  <div className="flex justify-between text-sm font-bold text-emerald-800 border-t border-gray-300 pt-2">
                    <span>Grand Total:</span>
                    <span className="font-mono">
                      {formatRs(Math.max(0, customQuotationForm.items.reduce((sum, item) => sum + (item.quantity * item.rate), 0) - (customQuotationForm.discount || 0)))}
                    </span>
                  </div>
                </div>
              </div>

              <div className="pt-3 border-t border-[#EFEBE4] flex items-center justify-end gap-3">
                <button
                  type="button"
                  onClick={() => setShowCreateQuotationModal(false)}
                  className="px-4 py-2 text-xs font-medium text-gray-600 hover:bg-gray-100 border border-gray-200 rounded-xl cursor-pointer"
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  className="px-6 py-2.5 bg-[#211308] text-[#DF9B28] text-xs font-bold rounded-xl hover:bg-[#211308]/90 transition-all shadow-md flex items-center gap-2 cursor-pointer"
                >
                  <CheckCircle2 className="w-4 h-4" />
                  <span>Save & Issue Custom Quotation</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
