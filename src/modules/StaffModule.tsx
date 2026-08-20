import React, { useState } from "react";
import { 
  Users, 
  Search, 
  Plus, 
  Phone, 
  Calendar, 
  Star, 
  UserPlus, 
  Briefcase, 
  CheckCircle,
  Clock,
  Sparkles,
  Trash2,
  Edit,
  X
} from "lucide-react";
import { StaffMember } from "../types";
import { formatPKR, formatRs } from "../utils/format";

interface StaffModuleProps {
  staff: StaffMember[];
  onAddStaff: (member: any) => void;
  onUpdateStaff: (id: string, updated: any) => void;
  onDeleteStaff?: (id: string) => void;
}

export default function StaffModule({
  staff,
  onAddStaff,
  onUpdateStaff,
  onDeleteStaff = () => {},
}: StaffModuleProps) {
  const [searchQuery, setSearchQuery] = useState("");
  const [showStaffModal, setShowStaffModal] = useState(false);
  const [editingStaff, setEditingStaff] = useState<StaffMember | null>(null);

  // New staff form state (default in PKR)
  const [staffForm, setStaffForm] = useState({
    name: "",
    phone: "",
    role: "Lead Event Coordinator",
    salary: 65000
  });

  const filteredStaff = staff.filter(member => 
    member.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
    member.role.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const handleStaffSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!staffForm.name || !staffForm.phone || staffForm.salary <= 0) {
      alert("Please fill in Name, Phone, and Salary parameters.");
      return;
    }
    onAddStaff(staffForm);
    setShowStaffModal(false);
    setStaffForm({ name: "", phone: "", role: "Lead Event Coordinator", salary: 65000 });
  };

  const handleEditSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingStaff || !editingStaff.name || !editingStaff.phone || editingStaff.salary <= 0) {
      alert("Please enter valid operator information.");
      return;
    }
    onUpdateStaff(editingStaff.id, {
      name: editingStaff.name,
      phone: editingStaff.phone,
      role: editingStaff.role,
      salary: editingStaff.salary,
      performanceRating: editingStaff.performanceRating
    });
    setEditingStaff(null);
  };

  const handleUpdateRating = (id: string, currentRating: number) => {
    const change = parseFloat(prompt("Enter new performance rating (1.0 to 5.0):", currentRating.toString()) || "0");
    if (isNaN(change) || change < 1.0 || change > 5.0) {
      alert("Please enter a valid rating between 1.0 and 5.0");
      return;
    }
    onUpdateStaff(id, { performanceRating: change });
  };

  return (
    <div className="space-y-6 text-[#2D1F13]">
      {/* Header and counter */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <h2 className="text-2xl font-display font-bold text-[#2D1F13] tracking-tight flex items-center gap-2">
            <Users className="w-6 h-6 text-[#DF9B28]" />
            Human Resources & Staff Roster
          </h2>
          <p className="text-xs text-gray-500">Track salary payrolls, roles, operational feedback, and quality ratings</p>
        </div>

        {/* Aggregate metrics */}
        <div className="flex gap-4 font-mono text-xs bg-[#FAF8F5] p-3 border border-[#EFEBE4] rounded-xl shadow-2xs">
          <div className="text-gray-500 font-semibold">Total Personnel: <strong className="text-[#2D1F13]">{staff.length}</strong></div>
          <div className="text-amber-800 font-semibold">Rostered Capacity: <strong className="text-[#2D1F13]">100%</strong></div>
        </div>
      </div>

      {/* Action Row */}
      <div className="flex flex-col sm:flex-row gap-4 justify-between items-stretch sm:items-center">
        {/* Search */}
        <div className="relative flex-1 max-w-md">
          <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400 w-4 h-4" />
          <input
            type="text"
            placeholder="Search staff members, roles..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pl-10 pr-4 py-2 rounded-xl bg-white border border-[#EFEBE4] text-xs text-[#2D1F13] focus:outline-none focus:border-[#DF9B28]/50 shadow-sm"
          />
        </div>

        <button
          type="button"
          onClick={() => setShowStaffModal(true)}
          className="flex items-center justify-center gap-2 px-4 py-2 rounded-xl bg-[#211308] hover:bg-[#2D1F13] text-xs font-semibold text-white transition-all shadow-md cursor-pointer"
        >
          <UserPlus className="w-4 h-4 text-[#DF9B28]" />
          Onboard New Operator
        </button>
      </div>

      {/* Staff members list cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {filteredStaff.map((member) => (
          <div key={member.id} className="p-5 rounded-2xl bg-white border border-[#EFEBE4] relative group hover:border-[#DF9B28]/40 shadow-sm transition-all duration-300">
            <div className="flex justify-between items-start">
              <div>
                <span className="text-[9px] font-mono text-[#DF9B28] font-bold uppercase tracking-widest block mb-1">Active Operator</span>
                <h4 className="text-base font-bold text-[#2D1F13] tracking-tight">{member.name}</h4>
                <p className="text-xs text-gray-500 mt-0.5 font-semibold flex items-center gap-1">
                  <Briefcase className="w-3.5 h-3.5 text-[#DF9B28]" />
                  {member.role}
                </p>
              </div>

              <div className="flex items-center gap-1">
                <button
                  type="button"
                  onClick={(e) => {
                    e.preventDefault();
                    e.stopPropagation();
                    setEditingStaff(member);
                  }}
                  className="p-1.5 rounded-lg bg-amber-50 hover:bg-amber-100 text-amber-800 cursor-pointer border border-amber-200"
                  title="Edit Operator Profile"
                >
                  <Edit className="w-3.5 h-3.5" />
                </button>
                <button
                  type="button"
                  onClick={(e) => {
                    e.preventDefault();
                    e.stopPropagation();
                    if (confirm(`Remove operator "${member.name}" from active roster?`)) {
                      onDeleteStaff(member.id);
                    }
                  }}
                  className="p-1.5 rounded-lg bg-rose-50 hover:bg-rose-100 text-rose-600 cursor-pointer border border-rose-200"
                  title="Delete Operator Record"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>

            <div className="mt-4 space-y-2 border-t border-[#EFEBE4] pt-4 text-xs text-gray-600">
              <div className="flex justify-between">
                <span className="text-gray-400 font-semibold">Contact phone:</span>
                <span className="font-mono text-[#2D1F13]">{member.phone}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-400 font-semibold">Monthly wages:</span>
                <span className="font-mono text-amber-800 font-bold">{formatRs(member.salary)}/mo</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-400 font-semibold">Joining Date:</span>
                <span className="font-mono text-gray-500">{member.joiningDate || "2026-01-15"}</span>
              </div>
            </div>

            {/* Performance rating star block */}
            <div className="mt-4 p-3 bg-[#FAF8F5] rounded-xl border border-[#EFEBE4] flex justify-between items-center text-xs">
              <div className="flex items-center gap-1">
                <Star className="w-4 h-4 text-yellow-500 fill-yellow-500" />
                <span className="font-bold text-[#2D1F13] font-mono">{member.performanceRating ? member.performanceRating.toFixed(1) : "5.0"}</span>
                <span className="text-gray-400">/ 5.0 rating</span>
              </div>
              <button
                type="button"
                onClick={() => handleUpdateRating(member.id, member.performanceRating || 5.0)}
                className="text-[10px] text-[#DF9B28] hover:text-amber-800 font-bold cursor-pointer"
              >
                Log Feedback
              </button>
            </div>
          </div>
        ))}
      </div>

      {/* ONBOARD STAFF MODAL */}
      {showStaffModal && (
        <div className="fixed inset-0 bg-[#211308]/80 backdrop-blur-xs flex items-center justify-center p-4 z-50">
          <div className="w-full max-w-lg rounded-2xl bg-white p-6 border border-[#EFEBE4] relative shadow-2xl text-[#2D1F13]">
            <div className="flex justify-between items-center mb-4 border-b border-[#EFEBE4] pb-2">
              <h3 className="text-lg font-display font-bold text-[#2D1F13]">Onboard Staff Member</h3>
              <button
                type="button"
                onClick={() => setShowStaffModal(false)}
                className="p-1 text-gray-400 hover:text-gray-700 cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleStaffSubmit} className="space-y-4">
              <div>
                <label className="text-[10px] font-mono text-gray-500 uppercase block mb-1">Full Operator Name *</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Liam Neeson"
                  value={staffForm.name}
                  onChange={(e) => setStaffForm({ ...staffForm, name: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl bg-[#FAF8F5] border border-[#EFEBE4] text-xs text-[#2D1F13] font-semibold focus:outline-none focus:border-[#DF9B28]/40"
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="text-[10px] font-mono text-gray-500 uppercase block mb-1">Operator Role Title</label>
                  <select
                    value={staffForm.role}
                    onChange={(e) => setStaffForm({ ...staffForm, role: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl bg-[#FAF8F5] border border-[#EFEBE4] text-xs text-[#2D1F13] font-semibold focus:outline-none"
                  >
                    <option value="Lead Event Coordinator">Lead Event Coordinator</option>
                    <option value="Senior DJ & AV Tech">Senior DJ & AV Tech</option>
                    <option value="Master of Ceremonies">Master of Ceremonies</option>
                    <option value="Hospitality Manager">Hospitality Manager</option>
                    <option value="Warehouse Stock Operator">Warehouse Stock Operator</option>
                    <option value="Decor & Rigging Specialist">Decor & Rigging Specialist</option>
                  </select>
                </div>
                <div>
                  <label className="text-[10px] font-mono text-gray-500 uppercase block mb-1">Direct Phone *</label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. +92 312 3456789"
                    value={staffForm.phone}
                    onChange={(e) => setStaffForm({ ...staffForm, phone: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl bg-[#FAF8F5] border border-[#EFEBE4] text-xs text-[#2D1F13] font-semibold focus:outline-none"
                  />
                </div>
              </div>

              <div>
                <label className="text-[10px] font-mono text-gray-500 uppercase block mb-1">Monthly Salary (PKR) *</label>
                <input
                  type="number"
                  required
                  value={staffForm.salary}
                  onChange={(e) => setStaffForm({ ...staffForm, salary: parseFloat(e.target.value) || 0 })}
                  className="w-full px-3 py-2 rounded-xl bg-[#FAF8F5] border border-[#EFEBE4] text-xs text-[#2D1F13] font-semibold focus:outline-none"
                />
              </div>

              <div className="flex justify-end gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => setShowStaffModal(false)}
                  className="px-4 py-2 text-xs text-gray-500 hover:text-[#2D1F13] font-bold cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 text-xs font-semibold text-white bg-[#211308] rounded-xl hover:bg-[#2D1F13] transition-colors cursor-pointer"
                >
                  Confirm Onboarding
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* EDIT STAFF MODAL */}
      {editingStaff && (
        <div className="fixed inset-0 bg-[#211308]/80 backdrop-blur-xs flex items-center justify-center p-4 z-50">
          <div className="w-full max-w-lg rounded-2xl bg-white p-6 border border-[#EFEBE4] relative shadow-2xl text-[#2D1F13]">
            <div className="flex justify-between items-center mb-4 border-b border-[#EFEBE4] pb-2">
              <h3 className="text-lg font-display font-bold text-[#2D1F13]">Edit Operator Profile</h3>
              <button
                type="button"
                onClick={() => setEditingStaff(null)}
                className="p-1 text-gray-400 hover:text-gray-700 cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleEditSubmit} className="space-y-4">
              <div>
                <label className="text-[10px] font-mono text-gray-500 uppercase block mb-1">Full Operator Name *</label>
                <input
                  type="text"
                  required
                  value={editingStaff.name}
                  onChange={(e) => setEditingStaff({ ...editingStaff, name: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl bg-[#FAF8F5] border border-[#EFEBE4] text-xs text-[#2D1F13] font-semibold focus:outline-none focus:border-[#DF9B28]/40"
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="text-[10px] font-mono text-gray-500 uppercase block mb-1">Operator Role Title</label>
                  <select
                    value={editingStaff.role}
                    onChange={(e) => setEditingStaff({ ...editingStaff, role: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl bg-[#FAF8F5] border border-[#EFEBE4] text-xs text-[#2D1F13] font-semibold focus:outline-none"
                  >
                    <option value="Lead Event Coordinator">Lead Event Coordinator</option>
                    <option value="Senior DJ & AV Tech">Senior DJ & AV Tech</option>
                    <option value="Master of Ceremonies">Master of Ceremonies</option>
                    <option value="Hospitality Manager">Hospitality Manager</option>
                    <option value="Warehouse Stock Operator">Warehouse Stock Operator</option>
                    <option value="Decor & Rigging Specialist">Decor & Rigging Specialist</option>
                  </select>
                </div>
                <div>
                  <label className="text-[10px] font-mono text-gray-500 uppercase block mb-1">Direct Phone *</label>
                  <input
                    type="text"
                    required
                    value={editingStaff.phone}
                    onChange={(e) => setEditingStaff({ ...editingStaff, phone: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl bg-[#FAF8F5] border border-[#EFEBE4] text-xs text-[#2D1F13] font-semibold focus:outline-none"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="text-[10px] font-mono text-gray-500 uppercase block mb-1">Monthly Salary (PKR) *</label>
                  <input
                    type="number"
                    required
                    value={editingStaff.salary}
                    onChange={(e) => setEditingStaff({ ...editingStaff, salary: parseFloat(e.target.value) || 0 })}
                    className="w-full px-3 py-2 rounded-xl bg-[#FAF8F5] border border-[#EFEBE4] text-xs text-[#2D1F13] font-semibold focus:outline-none"
                  />
                </div>
                <div>
                  <label className="text-[10px] font-mono text-gray-500 uppercase block mb-1">Performance Rating (1.0 - 5.0)</label>
                  <input
                    type="number"
                    step="0.1"
                    min="1.0"
                    max="5.0"
                    value={editingStaff.performanceRating || 5.0}
                    onChange={(e) => setEditingStaff({ ...editingStaff, performanceRating: parseFloat(e.target.value) || 5.0 })}
                    className="w-full px-3 py-2 rounded-xl bg-[#FAF8F5] border border-[#EFEBE4] text-xs text-[#2D1F13] font-semibold focus:outline-none"
                  />
                </div>
              </div>

              <div className="flex justify-end gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => setEditingStaff(null)}
                  className="px-4 py-2 text-xs text-gray-500 hover:text-[#2D1F13] font-bold cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 text-xs font-semibold text-white bg-[#211308] rounded-xl hover:bg-[#2D1F13] transition-colors cursor-pointer"
                >
                  Save Changes
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
