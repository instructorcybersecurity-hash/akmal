import React, { useState } from "react";
import { 
  Users, 
  Search, 
  Plus, 
  Phone, 
  Mail, 
  Briefcase, 
  Tag, 
  Calendar, 
  MapPin, 
  CheckCircle, 
  XCircle, 
  Edit, 
  Trash2, 
  ArrowRight,
  Sparkles
} from "lucide-react";
import { Client, Lead } from "../types";

interface CrmModuleProps {
  clients: Client[];
  leads: Lead[];
  onAddClient: (client: any) => void;
  onUpdateClient: (id: string, updated: any) => void;
  onDeleteClient: (id: string) => void;
  onAddLead: (lead: any) => void;
  onUpdateLead: (id: string, updated: any) => void;
  onDeleteLead?: (id: string) => void;
  onPromoteLeadToBooking: (leadId: string, clientName: string) => void;
}

export default function CrmModule({
  clients,
  leads,
  onAddClient,
  onUpdateClient,
  onDeleteClient,
  onAddLead,
  onUpdateLead,
  onDeleteLead = () => {},
  onPromoteLeadToBooking,
}: CrmModuleProps) {
  const [activeSubTab, setActiveSubTab] = useState<"clients" | "leads">("clients");
  const [searchQuery, setSearchQuery] = useState("");
  
  // Modals / Form toggles
  const [showClientModal, setShowClientModal] = useState(false);
  const [showLeadModal, setShowLeadModal] = useState(false);

  // Client Form state
  const [clientForm, setClientForm] = useState({
    id: "",
    name: "",
    companyName: "",
    phone: "",
    email: "",
    address: "",
    notes: ""
  });

  // Lead Form state
  const [leadForm, setLeadForm] = useState({
    id: "",
    clientId: "",
    source: "Website",
    requirement: "",
    status: "NEW" as any,
    followUpDate: "",
    assignedTo: "David Miller"
  });

  const filteredClients = clients.filter(c => 
    c.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
    (c.companyName || "").toLowerCase().includes(searchQuery.toLowerCase()) ||
    c.email.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const filteredLeads = leads.filter(l => {
    const client = clients.find(c => c.id === l.clientId);
    const clientName = client ? client.name : "";
    return (
      clientName.toLowerCase().includes(searchQuery.toLowerCase()) ||
      l.requirement.toLowerCase().includes(searchQuery.toLowerCase()) ||
      l.source.toLowerCase().includes(searchQuery.toLowerCase())
    );
  });

  const handleClientSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!clientForm.name || !clientForm.email || !clientForm.phone) {
      alert("Please fill in Name, Email, and Phone.");
      return;
    }
    if (clientForm.id) {
      onUpdateClient(clientForm.id, clientForm);
    } else {
      onAddClient(clientForm);
    }
    setShowClientModal(false);
    setClientForm({ id: "", name: "", companyName: "", phone: "", email: "", address: "", notes: "" });
  };

  const handleLeadSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!leadForm.clientId || !leadForm.requirement) {
      alert("Please select a Client and detail the Requirement.");
      return;
    }
    onAddLead(leadForm);
    setShowLeadModal(false);
    setLeadForm({ id: "", clientId: "", source: "Website", requirement: "", status: "NEW", followUpDate: "", assignedTo: "David Miller" });
  };

  return (
    <div className="space-y-6 text-[#2D1F13]">
      {/* Header and Controls */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-display font-bold text-[#2D1F13] tracking-tight flex items-center gap-2">
            <Users className="w-6 h-6 text-[#DF9B28]" />
            CRM Pipeline & Contacts
          </h2>
          <p className="text-xs text-gray-500">Track client directories, qualify inquiries, and route follow-ups across Pakistan</p>
        </div>

        {/* Sub-Tabs switcher */}
        <div className="flex bg-[#211308]/5 p-1 rounded-xl border border-[#EFEBE4]">
          <button
            onClick={() => setActiveSubTab("clients")}
            className={`px-4 py-2 text-xs font-semibold rounded-lg transition-all cursor-pointer ${
              activeSubTab === "clients"
                ? "bg-[#211308] text-white shadow-sm"
                : "text-gray-500 hover:text-[#2D1F13]"
            }`}
          >
            Clients Directory ({clients.length})
          </button>
          <button
            onClick={() => setActiveSubTab("leads")}
            className={`px-4 py-2 text-xs font-semibold rounded-lg transition-all cursor-pointer ${
              activeSubTab === "leads"
                ? "bg-[#211308] text-white shadow-sm"
                : "text-gray-500 hover:text-[#2D1F13]"
            }`}
          >
            Leads Pipeline ({leads.length})
          </button>
        </div>
      </div>

      {/* Action Row */}
      <div className="flex flex-col sm:flex-row gap-4 justify-between items-stretch sm:items-center">
        {/* Search Bar */}
        <div className="relative flex-1 max-w-md">
          <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400 w-4 h-4" />
          <input
            type="text"
            placeholder={activeSubTab === "clients" ? "Search clients name, business, email..." : "Search leads requirements, status..."}
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pl-10 pr-4 py-2 rounded-xl bg-white border border-[#EFEBE4] text-xs text-[#2D1F13] focus:outline-none focus:border-[#DF9B28]/50 shadow-sm"
          />
        </div>

        {/* Create Button */}
        <button
          onClick={() => {
            if (activeSubTab === "clients") {
              setClientForm({ id: "", name: "", companyName: "", phone: "", email: "", address: "", notes: "" });
              setShowClientModal(true);
            } else {
              setShowLeadModal(true);
            }
          }}
          className="flex items-center justify-center gap-2 px-4 py-2 rounded-xl bg-[#211308] hover:bg-[#2D1F13] text-xs font-semibold text-white transition-all shadow-md cursor-pointer"
        >
          <Plus className="w-4 h-4 text-[#DF9B28]" />
          {activeSubTab === "clients" ? "Add New Client" : "Register Lead Inquiry"}
        </button>
      </div>

      {/* Main Content Area */}
      {activeSubTab === "clients" ? (
        /* CLIENTS LIST VIEW */
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {filteredClients.map((client) => (
            <div key={client.id} className="p-5 rounded-2xl bg-white border border-[#EFEBE4] relative group hover:border-[#DF9B28]/40 shadow-sm transition-all duration-300">
              <div className="absolute top-4 right-4 flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                <button
                  onClick={() => {
                    setClientForm(client as any);
                    setShowClientModal(true);
                  }}
                  className="p-1 hover:text-[#DF9B28] text-gray-400 cursor-pointer"
                  title="Edit Client"
                >
                  <Edit className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  onClick={(e) => {
                    e.preventDefault();
                    e.stopPropagation();
                    if (confirm(`Remove client "${client.name}"?`)) {
                      onDeleteClient(client.id);
                    }
                  }}
                  className="p-1 hover:text-rose-600 text-gray-400 cursor-pointer"
                  title="Remove Client"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>

              <div>
                <span className="text-[9px] font-mono text-[#DF9B28] uppercase tracking-widest block mb-1">
                  Client Record
                </span>
                <h4 className="text-base font-bold text-[#2D1F13] tracking-tight">{client.name}</h4>
                {client.companyName && (
                  <p className="text-xs text-gray-500 mt-0.5 font-semibold flex items-center gap-1">
                    <Briefcase className="w-3.5 h-3.5 text-[#DF9B28]" />
                    {client.companyName}
                  </p>
                )}
              </div>

              <div className="mt-4 space-y-2 border-t border-[#EFEBE4] pt-4 text-xs text-gray-600">
                <div className="flex items-center gap-2">
                  <Phone className="w-3.5 h-3.5 text-gray-400" />
                  <span className="font-mono">{client.phone}</span>
                </div>
                <div className="flex items-center gap-2">
                  <Mail className="w-3.5 h-3.5 text-gray-400" />
                  <span className="truncate">{client.email}</span>
                </div>
                {client.address && (
                  <div className="flex items-center gap-2">
                    <MapPin className="w-3.5 h-3.5 text-gray-400" />
                    <span className="truncate">{client.address}</span>
                  </div>
                )}
              </div>

              <div className="mt-4 bg-[#FAF8F5] p-3 rounded-xl border border-[#EFEBE4] flex justify-between items-center">
                <span className="text-[10px] font-mono text-gray-500 uppercase">Events Retained</span>
                <span className="text-xs font-bold text-[#DF9B28] font-mono">{client.totalEvents || 0} Events</span>
              </div>

              {client.notes && (
                <div className="mt-3 text-[11px] text-gray-500 italic bg-[#FAF8F5] p-2.5 rounded-lg border border-[#EFEBE4]">
                  "{client.notes}"
                </div>
              )}
            </div>
          ))}

          {filteredClients.length === 0 && (
            <div className="col-span-full py-20 text-center bg-white rounded-2xl border border-dashed border-[#EFEBE4]">
              <Users className="w-12 h-12 text-[#DF9B28]/40 mx-auto mb-3" />
              <p className="text-sm font-semibold text-[#2D1F13]">No client records found</p>
              <p className="text-xs text-gray-500 mt-1">Try refining your search terms or add a new client profile above.</p>
            </div>
          )}
        </div>
      ) : (
        /* LEADS PIPELINE VIEW */
        <div className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {filteredLeads.map((lead) => {
              const client = clients.find((c) => c.id === lead.clientId);
              return (
                <div 
                  key={lead.id} 
                  className={`p-5 rounded-2xl bg-white border shadow-sm relative ${
                    lead.status === "NEW" 
                      ? "border-emerald-200" 
                      : lead.status === "WON" 
                      ? "border-[#DF9B28] bg-[#FAF8F5]" 
                      : "border-[#EFEBE4]"
                  }`}
                >
                  <div className="flex justify-between items-start gap-4">
                    <div>
                      <div className="flex items-center gap-2 flex-wrap mb-1">
                        <span className={`text-[9px] font-mono px-2.5 py-0.5 rounded font-bold border ${
                          lead.status === "NEW" 
                            ? "bg-emerald-50 text-emerald-700 border-emerald-100" 
                            : lead.status === "NEGOTIATING"
                            ? "bg-amber-50 text-amber-700 border-amber-100"
                            : lead.status === "WON"
                            ? "bg-[#211308] text-white border-[#211308]"
                            : "bg-rose-50 text-rose-700 border-rose-100"
                        }`}>
                          {lead.status}
                        </span>
                        <span className="text-[10px] font-mono text-gray-500 flex items-center gap-1 font-semibold">
                          <Tag className="w-3 h-3 text-[#DF9B28]" />
                          Source: {lead.source}
                        </span>
                      </div>
                      <h4 className="text-sm font-bold text-[#2D1F13]">
                        Inquiry from: <span className="text-[#DF9B28]">{client ? client.name : "Unknown Client"}</span>
                      </h4>
                      {client?.companyName && (
                        <p className="text-[11px] text-gray-500 mt-0.5">{client.companyName}</p>
                      )}
                    </div>
                    
                      <div className="flex gap-1.5">
                        {lead.status !== "WON" && lead.status !== "LOST" && (
                          <>
                            <button
                              onClick={() => onPromoteLeadToBooking(lead.id, client?.name || "")}
                              className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#211308] hover:bg-[#2D1F13] text-white text-[11px] font-semibold transition-all cursor-pointer shadow-sm"
                            >
                              <Sparkles className="w-3.5 h-3.5 text-[#DF9B28]" />
                              Book Event
                              <ArrowRight className="w-3.5 h-3.5" />
                            </button>
                            <button
                              onClick={() => onUpdateLead(lead.id, { status: "LOST" })}
                              className="p-1.5 rounded-lg bg-rose-50 hover:bg-rose-100 text-rose-600 border border-rose-200 cursor-pointer"
                              title="Mark Lost"
                            >
                              <XCircle className="w-4 h-4" />
                            </button>
                          </>
                        )}
                        <button
                          type="button"
                          onClick={(e) => {
                            e.preventDefault();
                            e.stopPropagation();
                            if (confirm("Delete this lead inquiry record?")) {
                              onDeleteLead(lead.id);
                            }
                          }}
                          className="p-1.5 rounded-lg bg-rose-50 hover:bg-rose-100 text-rose-600 border border-rose-200 cursor-pointer"
                          title="Delete Lead"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                  </div>

                  <p className="mt-3 text-xs text-gray-600 bg-[#FAF8F5] p-3 rounded-xl border border-[#EFEBE4] leading-relaxed font-mono">
                    "{lead.requirement}"
                  </p>

                  <div className="mt-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs border-t border-[#EFEBE4] pt-3">
                    <div className="flex items-center gap-1.5 text-gray-500">
                      <Calendar className="w-3.5 h-3.5 text-[#DF9B28]" />
                      <span>Next Follow Up: <strong className="font-mono text-gray-700">{lead.followUpDate ? lead.followUpDate.split('T')[0] : "None Set"}</strong></span>
                    </div>
                    <div className="text-gray-500">
                      Owner: <strong className="text-gray-700 font-semibold">{lead.assignedTo}</strong>
                    </div>
                  </div>
                </div>
              );
            })}

            {filteredLeads.length === 0 && (
              <div className="col-span-full py-20 text-center bg-white rounded-2xl border border-dashed border-[#EFEBE4]">
                <Briefcase className="w-12 h-12 text-[#DF9B28]/40 mx-auto mb-3" />
                <p className="text-sm font-semibold text-[#2D1F13]">No active leads pipeline records found</p>
                <p className="text-xs text-gray-500 mt-1">Register a lead inquiry above to seed the sales pipeline.</p>
              </div>
            )}
          </div>
        </div>
      )}

      {/* CLIENT REGISTER MODAL */}
      {showClientModal && (
        <div className="fixed inset-0 bg-[#211308]/80 backdrop-blur-xs flex items-center justify-center p-4 z-50">
          <div className="w-full max-w-lg rounded-2xl bg-white p-6 border border-[#EFEBE4] relative shadow-2xl text-[#2D1F13]">
            <h3 className="text-lg font-display font-bold text-[#2D1F13] mb-4 border-b border-[#EFEBE4] pb-2">
              {clientForm.id ? "Modify Client Profile" : "Register Corporate/Private Client"}
            </h3>

            <form onSubmit={handleClientSubmit} className="space-y-4">
              <div>
                <label className="text-[10px] font-mono text-gray-500 uppercase block mb-1">Full Client Name *</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Hammad Siddiqui"
                  value={clientForm.name}
                  onChange={(e) => setClientForm({ ...clientForm, name: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl bg-[#FAF8F5] border border-[#EFEBE4] text-xs text-[#2D1F13] font-semibold focus:outline-none focus:border-[#DF9B28]/40"
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="text-[10px] font-mono text-gray-500 uppercase block mb-1">Business Name (Optional)</label>
                  <input
                    type="text"
                    placeholder="e.g. Systems Limited"
                    value={clientForm.companyName}
                    onChange={(e) => setClientForm({ ...clientForm, companyName: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl bg-[#FAF8F5] border border-[#EFEBE4] text-xs text-[#2D1F13] font-semibold focus:outline-none"
                  />
                </div>
                <div>
                  <label className="text-[10px] font-mono text-gray-500 uppercase block mb-1">Direct Phone *</label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. +92 300 1234567"
                    value={clientForm.phone}
                    onChange={(e) => setClientForm({ ...clientForm, phone: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl bg-[#FAF8F5] border border-[#EFEBE4] text-xs text-[#2D1F13] font-semibold focus:outline-none"
                  />
                </div>
              </div>

              <div>
                <label className="text-[10px] font-mono text-gray-500 uppercase block mb-1">Contact Email *</label>
                <input
                  type="email"
                  required
                  placeholder="e.g. client@systems.com"
                  value={clientForm.email}
                  onChange={(e) => setClientForm({ ...clientForm, email: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl bg-[#FAF8F5] border border-[#EFEBE4] text-xs text-[#2D1F13] font-semibold focus:outline-none"
                />
              </div>

              <div>
                <label className="text-[10px] font-mono text-gray-500 uppercase block mb-1">Mailing Address</label>
                <input
                  type="text"
                  placeholder="e.g. Clifton Block 4, Karachi, Pakistan"
                  value={clientForm.address}
                  onChange={(e) => setClientForm({ ...clientForm, address: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl bg-[#FAF8F5] border border-[#EFEBE4] text-xs text-[#2D1F13] font-semibold focus:outline-none"
                />
              </div>

              <div>
                <label className="text-[10px] font-mono text-gray-500 uppercase block mb-1">Client Preference Notes</label>
                <textarea
                  rows={3}
                  placeholder="Notes about themes, traditional stage setup etc."
                  value={clientForm.notes}
                  onChange={(e) => setClientForm({ ...clientForm, notes: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl bg-[#FAF8F5] border border-[#EFEBE4] text-xs text-[#2D1F13] font-semibold focus:outline-none"
                />
              </div>

              <div className="flex justify-end gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => setShowClientModal(false)}
                  className="px-4 py-2 text-xs text-gray-500 hover:text-[#2D1F13] font-bold cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 text-xs font-semibold text-white bg-[#211308] rounded-xl hover:bg-[#2D1F13] transition-colors"
                >
                  Save Profile
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* LEAD INQUIRY MODAL */}
      {showLeadModal && (
        <div className="fixed inset-0 bg-[#211308]/80 backdrop-blur-xs flex items-center justify-center p-4 z-50">
          <div className="w-full max-w-lg rounded-2xl bg-white p-6 border border-[#EFEBE4] relative shadow-2xl text-[#2D1F13]">
            <h3 className="text-lg font-display font-bold text-[#2D1F13] mb-4 border-b border-[#EFEBE4] pb-2">Register Lead CRM Inquiry</h3>

            <form onSubmit={handleLeadSubmit} className="space-y-4">
              <div>
                <label className="text-[10px] font-mono text-gray-500 uppercase block mb-1">Associate Client Profile *</label>
                <select
                  required
                  value={leadForm.clientId}
                  onChange={(e) => setLeadForm({ ...leadForm, clientId: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl bg-[#FAF8F5] border border-[#EFEBE4] text-xs text-[#2D1F13] font-semibold focus:outline-none"
                >
                  <option value="">-- Choose Client --</option>
                  {clients.map((c) => (
                    <option key={c.id} value={c.id}>{c.name} {c.companyName ? `(${c.companyName})` : ""}</option>
                  ))}
                </select>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="text-[10px] font-mono text-gray-500 uppercase block mb-1">Acquisition Source</label>
                  <select
                    value={leadForm.source}
                    onChange={(e) => setLeadForm({ ...leadForm, source: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl bg-[#FAF8F5] border border-[#EFEBE4] text-xs text-[#2D1F13] font-semibold focus:outline-none"
                  >
                    <option value="Website">Website</option>
                    <option value="Social Media">Social Media</option>
                    <option value="Referral">Referral</option>
                    <option value="Cold Call">Cold Call</option>
                  </select>
                </div>
                <div>
                  <label className="text-[10px] font-mono text-gray-500 uppercase block mb-1">Assigned Manager</label>
                  <input
                    type="text"
                    required
                    value={leadForm.assignedTo}
                    onChange={(e) => setLeadForm({ ...leadForm, assignedTo: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl bg-[#FAF8F5] border border-[#EFEBE4] text-xs text-[#2D1F13] font-semibold focus:outline-none"
                  />
                </div>
              </div>

              <div>
                <label className="text-[10px] font-mono text-gray-500 uppercase block mb-1">Lead Follow-Up Date</label>
                <input
                  type="date"
                  value={leadForm.followUpDate}
                  onChange={(e) => setLeadForm({ ...leadForm, followUpDate: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl bg-[#FAF8F5] border border-[#EFEBE4] text-xs text-[#2D1F13] font-semibold focus:outline-none"
                />
              </div>

              <div>
                <label className="text-[10px] font-mono text-gray-500 uppercase block mb-1">Detailed Event Requirements *</label>
                <textarea
                  rows={4}
                  required
                  placeholder="Describe budget constraints in PKR, approximate guest counts, traditional decor vibes (Marigold, Jasmine), catering preferences etc."
                  value={leadForm.requirement}
                  onChange={(e) => setLeadForm({ ...leadForm, requirement: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl bg-[#FAF8F5] border border-[#EFEBE4] text-xs text-[#2D1F13] font-semibold focus:outline-none font-mono"
                />
              </div>

              <div className="flex justify-end gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => setShowLeadModal(false)}
                  className="px-4 py-2 text-xs text-gray-500 hover:text-[#2D1F13] font-bold cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 text-xs font-semibold text-white bg-[#211308] rounded-xl hover:bg-[#2D1F13] transition-colors"
                >
                  Register Lead
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
