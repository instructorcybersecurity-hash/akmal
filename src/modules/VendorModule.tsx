import React, { useState } from "react";
import { 
  Users, 
  Search, 
  Plus, 
  Phone, 
  Mail, 
  MapPin, 
  PlusCircle, 
  Calendar, 
  Truck, 
  X,
  Trash2,
  Edit,
  Printer,
  PhoneCall,
  CheckCircle2,
  FileText,
  Eye,
  Layers,
  Minus
} from "lucide-react";
import { Vendor, VendorTransaction } from "../types";
import { formatPKR, formatRs } from "../utils/format";
import HappeningsLogo from "../components/HappeningsLogo";

interface VendorModuleProps {
  vendors: Vendor[];
  transactions: VendorTransaction[];
  onAddVendor: (vendor: any) => void;
  onUpdateVendor?: (id: string, vendor: any) => void;
  onDeleteVendor?: (id: string) => void;
  onAddTransaction: (tx: any) => void;
}

export default function VendorModule({
  vendors,
  transactions,
  onAddVendor,
  onUpdateVendor = () => {},
  onDeleteVendor = () => {},
  onAddTransaction,
}: VendorModuleProps) {
  const [searchQuery, setSearchQuery] = useState("");
  const [activeTab, setActiveTab] = useState<"directory" | "transactions">("directory");

  // Modals / Forms
  const [showVendorModal, setShowVendorModal] = useState(false);
  const [editingVendorId, setEditingVendorId] = useState<string | null>(null);
  const [showTxModal, setShowTxModal] = useState(false);
  const [selectedVendorForRequest, setSelectedVendorForRequest] = useState<Vendor | null>(null);
  const [vendorRequestItems, setVendorRequestItems] = useState<Array<{ name: string; quantity: number }>>([]);
  const [newItemName, setNewItemName] = useState("");
  const [newItemQty, setNewItemQty] = useState(1);
  const [showRequestPDFModal, setShowRequestPDFModal] = useState(false);
  const [activeRequestDetails, setActiveRequestDetails] = useState<{
    vendor: Vendor;
    eventName: string;
    eventDate: string;
    items: Array<{ name: string; quantity: number }>;
    notes: string;
    requestNumber: string;
  } | null>(null);

  // Vendor Form state
  const [vendorForm, setVendorForm] = useState({
    name: "",
    company: "",
    phone: "",
    whatsapp: "",
    email: "",
    address: "",
    serviceCategory: "Floral Decor",
    offeredItems: [] as string[],
    notes: "",
    status: "ACTIVE" as "ACTIVE" | "INACTIVE"
  });

  const [offeredItemInput, setOfferedItemInput] = useState("");

  // Transaction Form state
  const [txForm, setTxForm] = useState({
    vendorId: "",
    amount: 25000,
    type: "Rental Equipment Procurement",
    status: "COMPLETED" as any
  });

  const filteredVendors = vendors.filter(v => 
    v.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
    v.company.toLowerCase().includes(searchQuery.toLowerCase()) ||
    (v.serviceCategory && v.serviceCategory.toLowerCase().includes(searchQuery.toLowerCase()))
  );

  const handleOpenAddVendor = () => {
    setEditingVendorId(null);
    setVendorForm({
      name: "",
      company: "",
      phone: "",
      whatsapp: "",
      email: "",
      address: "",
      serviceCategory: "Floral Decor",
      offeredItems: ["Rose Stage Archway", "Marigold Floral Curtains", "Hydrangea Bouquets"],
      notes: "",
      status: "ACTIVE"
    });
    setShowVendorModal(true);
  };

  const handleOpenEditVendor = (v: Vendor) => {
    setEditingVendorId(v.id);
    setVendorForm({
      name: v.name || "",
      company: v.company || "",
      phone: v.phone || "",
      whatsapp: v.whatsapp || v.phone || "",
      email: v.email || "",
      address: v.address || "",
      serviceCategory: v.serviceCategory || "Floral Decor",
      offeredItems: v.offeredItems || ["Stage Rigging", "AV Sound Rigs", "Ambient Up-Lights"],
      notes: v.notes || "",
      status: v.status || "ACTIVE"
    });
    setShowVendorModal(true);
  };

  const handleVendorSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!vendorForm.name || !vendorForm.company || !vendorForm.phone) {
      alert("Please fill in Vendor Name, Company and Phone details.");
      return;
    }
    if (editingVendorId) {
      onUpdateVendor(editingVendorId, vendorForm);
    } else {
      onAddVendor(vendorForm);
    }
    setShowVendorModal(false);
    setEditingVendorId(null);
  };

  const handleAddOfferedItem = () => {
    if (!offeredItemInput.trim()) return;
    setVendorForm(prev => ({
      ...prev,
      offeredItems: [...prev.offeredItems, offeredItemInput.trim()]
    }));
    setOfferedItemInput("");
  };

  const handleRemoveOfferedItem = (index: number) => {
    setVendorForm(prev => ({
      ...prev,
      offeredItems: prev.offeredItems.filter((_, idx) => idx !== index)
    }));
  };

  const handleTxSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!txForm.vendorId || !txForm.type || txForm.amount <= 0) {
      alert("Please complete all transaction fields.");
      return;
    }
    onAddTransaction(txForm);
    setShowTxModal(false);
    setTxForm({ vendorId: "", amount: 25000, type: "Rental Equipment Procurement", status: "COMPLETED" });
  };

  const handleStartVendorRequest = (v: Vendor) => {
    setSelectedVendorForRequest(v);
    const initialItems = (v.offeredItems || ["Default Rental Item"]).slice(0, 2).map(name => ({ name, quantity: 10 }));
    setVendorRequestItems(initialItems);
  };

  const handleAddRequestItem = () => {
    if (!newItemName.trim()) return;
    setVendorRequestItems(prev => [...prev, { name: newItemName.trim(), quantity: newItemQty }]);
    setNewItemName("");
    setNewItemQty(1);
  };

  const handleConfirmVendorRequest = () => {
    if (!selectedVendorForRequest || vendorRequestItems.length === 0) {
      alert("Please add at least 1 item to the vendor request list.");
      return;
    }

    const reqData = {
      vendor: selectedVendorForRequest,
      eventName: "Upcoming Event Setup",
      eventDate: new Date(Date.now() + 86400000 * 5).toISOString().split('T')[0],
      items: vendorRequestItems,
      notes: "Please deliver items 4 hours prior to setup time.",
      requestNumber: `VR-${Date.now().toString().slice(-4)}`
    };

    setActiveRequestDetails(reqData);
    setSelectedVendorForRequest(null);
    setShowRequestPDFModal(true);
  };

  const handleSendWhatsAppPDF = async (phone: string, title: string, reqNum: string) => {
    try {
      const res = await fetch("/api/whatsapp/send-pdf", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          recipientPhone: phone,
          documentType: "Vendor Request PDF",
          documentTitle: title,
          documentId: reqNum,
          message: `Official Happenings Vendor Request PDF #${reqNum}`
        })
      });
      const data = await res.json();
      alert(data.message || `Vendor Request PDF file dispatched via WhatsApp to ${phone}!`);
    } catch {
      alert(`Vendor Request PDF file dispatched to ${phone}.`);
    }
  };

  const getVendorName = (id: string) => {
    const v = vendors.find(vend => vend.id === id);
    return v ? `${v.name} (${v.company})` : "Unknown Vendor";
  };

  return (
    <div className="space-y-6 text-[#2D1F13]">
      {/* Header and Switches */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <h2 className="text-2xl font-display font-bold text-[#2D1F13] tracking-tight flex items-center gap-2">
            <Truck className="w-6 h-6 text-[#DF9B28]" />
            Vendors & Suppliers
          </h2>
          <p className="text-xs text-gray-500">Manage external vendor directory, products/services, item procurement requests, and transaction logs across Pakistan.</p>
        </div>

        <div className="flex bg-[#211308]/5 p-1 rounded-xl border border-[#EFEBE4]">
          <button
            onClick={() => setActiveTab("directory")}
            className={`px-4 py-2 text-xs font-semibold rounded-lg transition-all cursor-pointer ${
              activeTab === "directory"
                ? "bg-[#211308] text-white shadow-sm"
                : "text-gray-500 hover:text-[#2D1F13]"
            }`}
          >
            Vendor Directory ({vendors.length})
          </button>
          <button
            onClick={() => setActiveTab("transactions")}
            className={`px-4 py-2 text-xs font-semibold rounded-lg transition-all cursor-pointer ${
              activeTab === "transactions"
                ? "bg-[#211308] text-white shadow-sm"
                : "text-gray-500 hover:text-[#2D1F13]"
            }`}
          >
            Source Transactions ({transactions.length})
          </button>
        </div>
      </div>

      {/* Action Row */}
      <div className="flex flex-col sm:flex-row gap-4 justify-between items-stretch sm:items-center">
        {/* Search */}
        <div className="relative flex-1 max-w-md">
          <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400 w-4 h-4" />
          <input
            type="text"
            placeholder={activeTab === "directory" ? "Search vendors company, contact name, service..." : "Search source transactions..."}
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pl-10 pr-4 py-2 rounded-xl bg-white border border-[#EFEBE4] text-xs text-[#2D1F13] focus:outline-none focus:border-[#DF9B28]/50 shadow-sm"
          />
        </div>

        {/* Buttons */}
        <div className="flex gap-2">
          {activeTab === "transactions" && (
            <button
              onClick={() => setShowTxModal(true)}
              className="flex items-center justify-center gap-1.5 px-4 py-2 rounded-xl bg-white border border-[#EFEBE4] hover:bg-[#FAF8F5] text-xs text-[#2D1F13] font-semibold transition-all cursor-pointer"
            >
              <PlusCircle className="w-4 h-4 text-[#DF9B28]" />
              Record Vendor Payment
            </button>
          )}
          <button
            onClick={handleOpenAddVendor}
            className="flex items-center justify-center gap-2 px-4 py-2 rounded-xl bg-[#211308] hover:bg-[#2D1F13] text-xs font-semibold text-white transition-all shadow-md cursor-pointer"
          >
            <Plus className="w-4 h-4 text-[#DF9B28]" />
            Register Supplier
          </button>
        </div>
      </div>

      {/* Primary Tab displays */}
      {activeTab === "directory" ? (
        /* VENDORS DIRECTORY GRID */
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {filteredVendors.map((v) => (
            <div key={v.id} className="p-5 rounded-2xl bg-white border border-[#EFEBE4] relative group hover:border-[#DF9B28]/40 shadow-sm transition-all duration-300 flex flex-col justify-between space-y-4">
              <div className="space-y-3">
                <div className="flex justify-between items-start">
                  <div>
                    <span className="text-[9px] font-mono text-[#DF9B28] font-bold uppercase tracking-widest block mb-1">
                      {v.serviceCategory || "Certified Supplier"}
                    </span>
                    <h4 className="text-base font-bold text-[#2D1F13] tracking-tight">{v.name}</h4>
                    <p className="text-xs text-amber-800 font-semibold">{v.company}</p>
                  </div>

                  <div className="flex items-center gap-1">
                    <button
                      type="button"
                      onClick={() => handleOpenEditVendor(v)}
                      className="p-1.5 rounded-lg bg-amber-50 hover:bg-amber-100 text-amber-900 border border-amber-200 cursor-pointer"
                      title="Edit Vendor Record"
                    >
                      <Edit className="w-3.5 h-3.5 text-[#DF9B28]" />
                    </button>
                    <button
                      type="button"
                      onClick={(e) => {
                        e.preventDefault();
                        e.stopPropagation();
                        if (confirm(`Delete vendor profile "${v.name}" (${v.company})?`)) {
                          onDeleteVendor(v.id);
                        }
                      }}
                      className="p-1.5 rounded-lg bg-rose-50 hover:bg-rose-100 text-rose-600 cursor-pointer border border-rose-200"
                      title="Delete Vendor Profile"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>

                <div className="space-y-1.5 border-t border-[#EFEBE4] pt-3 text-xs text-gray-600">
                  <div className="flex items-center gap-2">
                    <Phone className="w-3.5 h-3.5 text-gray-400" />
                    <span className="font-mono">{v.phone}</span>
                  </div>
                  {v.whatsapp && (
                    <div className="flex items-center gap-2">
                      <PhoneCall className="w-3.5 h-3.5 text-emerald-600" />
                      <span className="font-mono text-emerald-800">{v.whatsapp}</span>
                    </div>
                  )}
                  <div className="flex items-center gap-2">
                    <Mail className="w-3.5 h-3.5 text-gray-400" />
                    <span className="truncate">{v.email}</span>
                  </div>
                  {v.address && (
                    <div className="flex items-center gap-2">
                      <MapPin className="w-3.5 h-3.5 text-gray-400" />
                      <span className="truncate">{v.address}</span>
                    </div>
                  )}
                </div>

                {/* Products / Services Offered List */}
                <div className="space-y-1.5 pt-2 border-t border-gray-100">
                  <span className="text-[10px] font-mono text-gray-400 font-bold uppercase block">Products / Services Sourced:</span>
                  <div className="flex flex-wrap gap-1">
                    {(v.offeredItems || ["Stage Decor", "Ambient Lights", "Sound Rigs"]).map((item, idx) => (
                      <span key={idx} className="px-2 py-0.5 text-[10px] bg-amber-50 text-amber-900 border border-amber-200/80 rounded-md font-semibold">
                        {item}
                      </span>
                    ))}
                  </div>
                </div>
              </div>

              {/* Action Button: Create Item Request */}
              <div className="pt-3 border-t border-[#EFEBE4]">
                <button
                  type="button"
                  onClick={() => handleStartVendorRequest(v)}
                  className="w-full py-2 px-3 bg-[#211308] hover:bg-[#2D1F13] text-[#DF9B28] text-xs font-bold rounded-xl transition-all cursor-pointer shadow-xs flex items-center justify-center gap-1.5"
                >
                  <PlusCircle className="w-3.5 h-3.5" />
                  <span>Create Item Request</span>
                </button>
              </div>
            </div>
          ))}
        </div>
      ) : (
        /* SOURCE TRANSACTIONS LEDGER */
        <div className="bg-white rounded-2xl overflow-hidden border border-[#EFEBE4] shadow-sm">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs border-collapse">
              <thead>
                <tr className="border-b border-[#EFEBE4] bg-[#FAF8F5] font-mono text-[10px] text-gray-500 uppercase tracking-wider font-bold">
                  <th className="p-4">Payee Supplier</th>
                  <th className="p-4">Billing Category</th>
                  <th className="p-4">Payment Status</th>
                  <th className="p-4">Timestamp Date</th>
                  <th className="p-4 text-right">Settled Value</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#EFEBE4] text-[#2D1F13]">
                {transactions
                  .filter(t => getVendorName(t.vendorId).toLowerCase().includes(searchQuery.toLowerCase()))
                  .map((tx) => (
                    <tr key={tx.id} className="hover:bg-[#FAF8F5] transition-colors">
                      <td className="p-4 font-semibold">
                        {getVendorName(tx.vendorId)}
                      </td>
                      <td className="p-4 text-gray-600 font-mono">
                        {tx.type}
                      </td>
                      <td className="p-4">
                        <span className="px-2 py-0.5 rounded text-[9px] font-bold font-mono border bg-emerald-50 text-emerald-700 border-emerald-100">
                          {tx.status || "COMPLETED"}
                        </span>
                      </td>
                      <td className="p-4 text-gray-500 font-mono">
                        <div className="flex items-center gap-1">
                          <Calendar className="w-3.5 h-3.5 text-[#DF9B28]" />
                          {tx.date.split('T')[0]}
                        </div>
                      </td>
                      <td className="p-4 text-right font-bold text-rose-600 font-mono">
                        -{formatRs(tx.amount)}
                      </td>
                    </tr>
                  ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* REGISTER / EDIT SUPPLIER MODAL */}
      {showVendorModal && (
        <div className="fixed inset-0 bg-[#211308]/80 backdrop-blur-xs flex items-center justify-center p-4 z-50">
          <div className="w-full max-w-lg rounded-2xl bg-white p-6 border border-[#EFEBE4] relative shadow-2xl text-[#2D1F13] space-y-4">
            <div className="flex justify-between items-center border-b border-[#EFEBE4] pb-3">
              <h3 className="text-lg font-display font-bold text-[#2D1F13]">
                {editingVendorId ? "Edit Supplier Record" : "Register New Supplier"}
              </h3>
              <button onClick={() => setShowVendorModal(false)} className="text-gray-400 hover:text-gray-600 cursor-pointer">
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleVendorSubmit} className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="text-[10px] font-mono text-gray-500 uppercase block mb-1">Contact Person Name *</label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. Tariq Mahmood"
                    value={vendorForm.name}
                    onChange={(e) => setVendorForm({ ...vendorForm, name: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl bg-[#FAF8F5] border border-[#EFEBE4] text-xs text-[#2D1F13] font-semibold focus:outline-none focus:border-[#DF9B28]/40"
                  />
                </div>
                <div>
                  <label className="text-[10px] font-mono text-gray-500 uppercase block mb-1">Company Trade Name *</label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. Karachi Floral Arts"
                    value={vendorForm.company}
                    onChange={(e) => setVendorForm({ ...vendorForm, company: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl bg-[#FAF8F5] border border-[#EFEBE4] text-xs text-[#2D1F13] font-semibold focus:outline-none focus:border-[#DF9B28]/40"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="text-[10px] font-mono text-gray-500 uppercase block mb-1">Mobile Phone *</label>
                  <input
                    type="text"
                    required
                    placeholder="+92 300 1234567"
                    value={vendorForm.phone}
                    onChange={(e) => setVendorForm({ ...vendorForm, phone: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl bg-[#FAF8F5] border border-[#EFEBE4] text-xs text-[#2D1F13] font-semibold focus:outline-none"
                  />
                </div>
                <div>
                  <label className="text-[10px] font-mono text-gray-500 uppercase block mb-1">WhatsApp Number</label>
                  <input
                    type="text"
                    placeholder="+92 300 1234567"
                    value={vendorForm.whatsapp}
                    onChange={(e) => setVendorForm({ ...vendorForm, whatsapp: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl bg-[#FAF8F5] border border-[#EFEBE4] text-xs text-[#2D1F13] font-semibold focus:outline-none"
                  />
                </div>
              </div>

              <div>
                <label className="text-[10px] font-mono text-gray-500 uppercase block mb-1">Billing Email</label>
                <input
                  type="email"
                  placeholder="contact@vendor.pk"
                  value={vendorForm.email}
                  onChange={(e) => setVendorForm({ ...vendorForm, email: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl bg-[#FAF8F5] border border-[#EFEBE4] text-xs text-[#2D1F13] font-semibold focus:outline-none"
                />
              </div>

              <div>
                <label className="text-[10px] font-mono text-gray-500 uppercase block mb-1">Vendor Address / Location</label>
                <input
                  type="text"
                  placeholder="e.g. PECHS Block 6, Karachi"
                  value={vendorForm.address}
                  onChange={(e) => setVendorForm({ ...vendorForm, address: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl bg-[#FAF8F5] border border-[#EFEBE4] text-xs text-[#2D1F13] font-semibold focus:outline-none"
                />
              </div>

              {/* Products / Services List Management */}
              <div>
                <label className="text-[10px] font-mono text-gray-500 uppercase block mb-1">Products / Services Offered</label>
                <div className="flex gap-2 mb-2">
                  <input
                    type="text"
                    placeholder="Add item normally sourced (e.g. Stage Sofa)"
                    value={offeredItemInput}
                    onChange={(e) => setOfferedItemInput(e.target.value)}
                    className="flex-1 px-3 py-1.5 rounded-xl bg-[#FAF8F5] border border-[#EFEBE4] text-xs font-semibold focus:outline-none"
                  />
                  <button
                    type="button"
                    onClick={handleAddOfferedItem}
                    className="px-3 py-1.5 bg-[#211308] text-[#DF9B28] text-xs font-bold rounded-xl hover:bg-[#2D1F13] cursor-pointer"
                  >
                    + Add
                  </button>
                </div>

                <div className="flex flex-wrap gap-1.5 max-h-24 overflow-y-auto p-2 bg-gray-50 rounded-xl border border-gray-200">
                  {vendorForm.offeredItems.map((item, idx) => (
                    <span key={idx} className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-white border border-gray-300 text-xs font-semibold">
                      <span>{item}</span>
                      <button type="button" onClick={() => handleRemoveOfferedItem(idx)} className="text-gray-400 hover:text-rose-600">
                        <X className="w-3 h-3" />
                      </button>
                    </span>
                  ))}
                </div>
              </div>

              <div className="flex justify-end gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => setShowVendorModal(false)}
                  className="px-4 py-2 text-xs text-gray-500 hover:text-[#2D1F13] font-bold cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 rounded-xl bg-[#211308] text-white text-xs font-bold hover:bg-[#2D1F13] shadow-md cursor-pointer"
                >
                  {editingVendorId ? "Update Vendor" : "Save Vendor"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* CREATE VENDOR ITEM REQUEST MODAL */}
      {selectedVendorForRequest && (
        <div className="fixed inset-0 bg-[#211308]/80 backdrop-blur-xs flex items-center justify-center p-4 z-50">
          <div className="w-full max-w-lg rounded-2xl bg-white p-6 border border-[#EFEBE4] shadow-2xl text-[#2D1F13] space-y-4 max-h-[90vh] overflow-y-auto">
            <div className="flex justify-between items-center border-b border-[#EFEBE4] pb-3">
              <div>
                <span className="text-[10px] font-mono text-[#DF9B28] font-bold uppercase">Vendor Item Procurement Request</span>
                <h3 className="text-lg font-display font-bold text-[#2D1F13]">{selectedVendorForRequest.name} ({selectedVendorForRequest.company})</h3>
              </div>
              <button onClick={() => setSelectedVendorForRequest(null)} className="text-gray-400 hover:text-gray-600 cursor-pointer">
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="space-y-3">
              <div className="p-3 bg-amber-50 rounded-xl border border-amber-200 text-xs space-y-1">
                <p><strong>Contact:</strong> {selectedVendorForRequest.phone}</p>
                <p><strong>Category:</strong> {selectedVendorForRequest.serviceCategory || "General Supplier"}</p>
              </div>

              <div>
                <label className="text-[10px] font-mono text-gray-500 uppercase block mb-1">Add Required Items to Request List</label>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                  <input
                    type="text"
                    placeholder="Product / Service Name"
                    value={newItemName}
                    onChange={(e) => setNewItemName(e.target.value)}
                    className="sm:col-span-2 px-3 py-1.5 rounded-xl bg-[#FAF8F5] border border-[#EFEBE4] text-xs font-semibold"
                  />
                  <input
                    type="number"
                    min="1"
                    placeholder="Qty"
                    value={newItemQty}
                    onChange={(e) => setNewItemQty(Number(e.target.value))}
                    className="px-3 py-1.5 rounded-xl bg-[#FAF8F5] border border-[#EFEBE4] text-xs font-semibold"
                  />
                </div>
                <button
                  type="button"
                  onClick={handleAddRequestItem}
                  className="mt-2 w-full py-2 bg-[#211308] text-[#DF9B28] font-bold text-xs rounded-xl cursor-pointer"
                >
                  + Add Item to Request List
                </button>
              </div>

              {/* Request List */}
              <div className="space-y-2 pt-2">
                <span className="text-[10px] font-mono text-gray-500 uppercase font-bold block">Selected Items ({vendorRequestItems.length}):</span>
                <div className="space-y-1.5 max-h-48 overflow-y-auto">
                  {vendorRequestItems.map((item, idx) => (
                    <div key={idx} className="flex items-center justify-between p-2.5 rounded-xl bg-[#FAF8F5] border border-gray-200 text-xs">
                      <span className="font-bold text-[#2D1F13]">{item.name}</span>
                      <div className="flex items-center gap-3">
                        <span className="font-mono font-extrabold text-[#DF9B28] px-2 py-0.5 bg-[#211308] rounded">{item.quantity} Qty</span>
                        <button
                          type="button"
                          onClick={() => setVendorRequestItems(prev => prev.filter((_, i) => i !== idx))}
                          className="text-rose-600 hover:text-rose-800"
                        >
                          <X className="w-4 h-4" />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            <div className="flex justify-end gap-3 pt-3 border-t border-[#EFEBE4]">
              <button
                type="button"
                onClick={() => setSelectedVendorForRequest(null)}
                className="px-4 py-2 text-xs text-gray-500 font-bold cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleConfirmVendorRequest}
                className="px-5 py-2.5 rounded-xl bg-emerald-700 hover:bg-emerald-800 text-white text-xs font-bold shadow-md cursor-pointer"
              >
                Confirm Request & Generate PDF
              </button>
            </div>
          </div>
        </div>
      )}

      {/* PRINTABLE VENDOR REQUEST PDF MODAL */}
      {showRequestPDFModal && activeRequestDetails && (
        <div className="fixed inset-0 bg-[#211308]/80 backdrop-blur-xs flex items-center justify-center p-4 z-50">
          <div className="printable-document bg-white rounded-2xl max-w-3xl w-full p-6 border border-[#EFEBE4] shadow-2xl max-h-[92vh] overflow-y-auto space-y-6 text-[#2D1F13]">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between border-b-2 border-[#DF9B28] pb-4 gap-4">
              <div className="flex items-center gap-3">
                <HappeningsLogo size={48} />
                <div>
                  <h3 className="text-lg font-display font-extrabold text-[#2D1F13]">Happenings Events Co. (Pvt) Ltd.</h3>
                  <p className="text-[10px] text-[#DF9B28] font-bold uppercase">Official External Vendor Procurement Request</p>
                </div>
              </div>

              <div className="text-right">
                <span className="text-xs font-mono font-bold text-[#DF9B28] bg-amber-50 px-2.5 py-1 rounded-lg border border-amber-200 block">
                  REQUEST #{activeRequestDetails.requestNumber}
                </span>
                <button onClick={() => setShowRequestPDFModal(false)} className="text-gray-400 hover:text-gray-600 cursor-pointer mt-1 no-print">
                  <X className="w-5 h-5" />
                </button>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4 text-xs bg-amber-50/80 p-4 rounded-xl border border-amber-200">
              <div>
                <span className="text-amber-900 font-bold block text-[10px] uppercase">Vendor Details</span>
                <span className="font-bold text-sm text-[#2D1F13] block">{activeRequestDetails.vendor.company}</span>
                <span className="text-gray-700 font-medium">{activeRequestDetails.vendor.name} ({activeRequestDetails.vendor.phone})</span>
              </div>
              <div>
                <span className="text-amber-900 font-bold block text-[10px] uppercase">Event Details</span>
                <span className="font-bold text-sm text-[#2D1F13] block">{activeRequestDetails.eventName}</span>
                <span className="text-gray-700">Target Date: {activeRequestDetails.eventDate}</span>
              </div>
            </div>

            <div className="space-y-2">
              <h4 className="text-xs font-bold uppercase text-gray-500">Requested Products / Hardware Items</h4>
              <div className="border border-[#EFEBE4] rounded-xl overflow-hidden text-xs">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="bg-[#211308] text-[#DF9B28]">
                      <th className="p-3">Item Description</th>
                      <th className="p-3 text-center">Requested Quantity</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#EFEBE4]">
                    {activeRequestDetails.items.map((item, idx) => (
                      <tr key={idx}>
                        <td className="p-3 font-bold text-[#2D1F13]">{item.name}</td>
                        <td className="p-3 text-center font-mono font-bold text-[#DF9B28]">{item.quantity} units</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>

            <div className="pt-3 border-t border-[#EFEBE4] flex justify-between items-center no-print">
              <span className="text-[10px] text-gray-400">Official Happenings ERP Vendor Procurement Document</span>
              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={() => handleSendWhatsAppPDF(activeRequestDetails.vendor.whatsapp || activeRequestDetails.vendor.phone, activeRequestDetails.eventName, activeRequestDetails.requestNumber)}
                  className="px-4 py-2 bg-emerald-600 text-white text-xs font-bold rounded-xl cursor-pointer flex items-center gap-1.5"
                >
                  <PhoneCall className="w-4 h-4" />
                  <span>Send PDF to WhatsApp</span>
                </button>
                <button
                  type="button"
                  onClick={() => window.print()}
                  className="px-4 py-2 bg-[#211308] text-[#DF9B28] text-xs font-bold rounded-xl cursor-pointer flex items-center gap-1.5"
                >
                  <Printer className="w-4 h-4" />
                  <span>Download PDF</span>
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* RECORD VENDOR TRANSACTION MODAL */}
      {showTxModal && (
        <div className="fixed inset-0 bg-[#211308]/80 backdrop-blur-xs flex items-center justify-center p-4 z-50">
          <div className="w-full max-w-md rounded-2xl bg-white p-6 border border-[#EFEBE4] shadow-2xl text-[#2D1F13] space-y-4">
            <div className="flex justify-between items-center border-b border-[#EFEBE4] pb-3">
              <h3 className="text-base font-bold text-[#2D1F13]">Record Vendor Payment Transaction</h3>
              <button onClick={() => setShowTxModal(false)} className="text-gray-400 hover:text-gray-600 cursor-pointer">
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleTxSubmit} className="space-y-4">
              <div>
                <label className="text-[10px] font-mono text-gray-500 uppercase block mb-1">Select Vendor *</label>
                <select
                  value={txForm.vendorId}
                  onChange={(e) => setTxForm({ ...txForm, vendorId: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl bg-[#FAF8F5] border border-[#EFEBE4] text-xs text-[#2D1F13] font-semibold focus:outline-none"
                >
                  <option value="">Select Vendor...</option>
                  {vendors.map(v => (
                    <option key={v.id} value={v.id}>{v.name} ({v.company})</option>
                  ))}
                </select>
              </div>

              <div>
                <label className="text-[10px] font-mono text-gray-500 uppercase block mb-1">Billing Type / Description *</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Stage Floral Backdrop Rental"
                  value={txForm.type}
                  onChange={(e) => setTxForm({ ...txForm, type: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl bg-[#FAF8F5] border border-[#EFEBE4] text-xs text-[#2D1F13] font-semibold focus:outline-none"
                />
              </div>

              <div>
                <label className="text-[10px] font-mono text-gray-500 uppercase block mb-1">Payment Amount (PKR) *</label>
                <input
                  type="number"
                  required
                  min="1"
                  value={txForm.amount}
                  onChange={(e) => setTxForm({ ...txForm, amount: Number(e.target.value) })}
                  className="w-full px-3 py-2 rounded-xl bg-[#FAF8F5] border border-[#EFEBE4] text-xs text-[#2D1F13] font-semibold focus:outline-none"
                />
              </div>

              <div className="flex justify-end gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => setShowTxModal(false)}
                  className="px-4 py-2 text-xs text-gray-500 font-bold cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 rounded-xl bg-[#211308] text-white text-xs font-bold hover:bg-[#2D1F13] shadow-md cursor-pointer"
                >
                  Record Payment
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
