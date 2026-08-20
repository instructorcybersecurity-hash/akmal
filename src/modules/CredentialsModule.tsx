import React, { useState, useEffect } from "react";
import { 
  ShieldCheck, 
  User, 
  Lock, 
  KeyRound, 
  RefreshCw, 
  AlertTriangle,
  CheckCircle,
  HelpCircle,
  UserCheck,
  FileKey,
  Database,
  Trash2,
  Plus,
  UserPlus,
  X,
  Edit
} from "lucide-react";
import { Role } from "../types";

interface SystemUser {
  id: string;
  name: string;
  email: string;
  role: Role;
  phone?: string;
  status: string;
  password?: string;
  recoveryQuestion?: string;
  recoveryAnswer?: string;
  recoveryKey?: string;
}

interface CredentialsModuleProps {
  onTriggerToast: (msg: string, type?: "success" | "info" | "error") => void;
}

export default function CredentialsModule({ onTriggerToast }: CredentialsModuleProps) {
  const [users, setUsers] = useState<SystemUser[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedUser, setSelectedUser] = useState<SystemUser | null>(null);
  
  // Form states for updating credentials
  const [userName, setUserName] = useState("");
  const [userEmail, setUserEmail] = useState("");
  const [userPhone, setUserPhone] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [recoveryQuestion, setRecoveryQuestion] = useState("");
  const [recoveryAnswer, setRecoveryAnswer] = useState("");
  const [recoveryKey, setRecoveryKey] = useState("");
  const [userRole, setUserRole] = useState<Role>("STAFF");

  // Create user modal state
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [newUserData, setNewUserData] = useState({
    name: "",
    email: "",
    password: "password123",
    phone: "",
    role: "STAFF" as Role
  });

  // Security policy mock states
  const [policies, setPolicies] = useState({
    minLength: 8,
    requireNumbers: true,
    requireSpecial: false,
    lockoutAttempts: 5,
    sessionTimeout: 15
  });

  // Fetch users from server on mount
  const fetchUsers = async () => {
    try {
      setLoading(true);
      const res = await fetch("/api/users");
      if (res.ok) {
        const data = await res.json();
        setUsers(data);
        if (data.length > 0 && !selectedUser) {
          setSelectedUser(data[0]);
          loadUserForm(data[0]);
        }
      }
    } catch (err) {
      console.error("Error fetching system users:", err);
      onTriggerToast("Failed to fetch system credentials registry.", "error");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchUsers();
  }, []);

  const loadUserForm = (user: SystemUser) => {
    setUserName(user.name);
    setUserEmail(user.email);
    setUserPhone(user.phone || "");
    setNewPassword("");
    setRecoveryQuestion(user.recoveryQuestion || "What is your primary school?");
    setRecoveryAnswer(user.recoveryAnswer || "");
    setRecoveryKey(user.recoveryKey || "");
    setUserRole(user.role);
  };

  const handleUserSelect = (user: SystemUser) => {
    setSelectedUser(user);
    loadUserForm(user);
  };

  const generateRandomKey = () => {
    const randomHex = Math.floor(100000 + Math.random() * 900000).toString();
    setRecoveryKey(`HAPP-SEC-${randomHex}`);
  };

  const handleDeleteUser = async (id: string) => {
    if (!confirm("Are you sure you want to permanently delete this user credential from the database?")) return;
    try {
      const res = await fetch(`/api/users/${id}`, { method: "DELETE" });
      if (res.ok) {
        onTriggerToast("User credential permanently deleted from database.", "success");
        const remaining = users.filter((u) => u.id !== id);
        setUsers(remaining);
        if (selectedUser?.id === id) {
          if (remaining.length > 0) {
            setSelectedUser(remaining[0]);
            loadUserForm(remaining[0]);
          } else {
            setSelectedUser(null);
          }
        }
      } else {
        onTriggerToast("Failed to delete user credential.", "error");
      }
    } catch (err) {
      onTriggerToast("Error deleting user credential.", "error");
    }
  };

  const handleCreateUser = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newUserData.name || !newUserData.email) {
      onTriggerToast("Please fill in Name and Email.", "error");
      return;
    }
    try {
      const res = await fetch("/api/auth/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(newUserData)
      });
      if (res.ok) {
        const created = await res.json();
        onTriggerToast(`Operator credential "${created.user.name}" onboarded!`, "success");
        setShowCreateModal(false);
        setNewUserData({ name: "", email: "", password: "password123", phone: "", role: "STAFF" });
        await fetchUsers();
      } else {
        const data = await res.json();
        onTriggerToast(data.error || "Failed to onboard credential.", "error");
      }
    } catch {
      onTriggerToast("Server communication error.", "error");
    }
  };

  const handleUpdateCredentials = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedUser) return;

    if (newPassword && newPassword.length < policies.minLength) {
      onTriggerToast(`Password must be at least ${policies.minLength} characters.`, "error");
      return;
    }

    try {
      const payload: any = {
        name: userName,
        email: userEmail,
        phone: userPhone,
        role: userRole,
        recoveryQuestion,
        recoveryAnswer,
        recoveryKey
      };

      if (newPassword) {
        payload.password = newPassword;
      }

      const res = await fetch(`/api/users/${selectedUser.id}/credentials`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload)
      });

      if (res.ok) {
        const updatedUser = await res.json();
        onTriggerToast(`Credentials & profile updated for ${updatedUser.name}!`, "success");
        setNewPassword("");
        setUsers(users.map(u => u.id === updatedUser.id ? updatedUser : u));
        setSelectedUser(updatedUser);
      } else {
        onTriggerToast("Failed to update credentials on server.", "error");
      }
    } catch (err) {
      console.error(err);
      onTriggerToast("Server communications error.", "error");
    }
  };

  return (
    <div className="space-y-6 text-[#2D1F13]">
      {/* Header banner */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <h2 className="text-2xl font-display font-bold text-[#2D1F13] tracking-tight flex items-center gap-2">
            <ShieldCheck className="w-6 h-6 text-[#DF9B28]" />
            Operator Credentials & Security Hub
          </h2>
          <p className="text-xs text-gray-500">Manage administrator accounts, edit profiles, reset passwords, and remove operator credentials from database</p>
        </div>

        <div className="flex items-center gap-3">
          <button
            onClick={() => setShowCreateModal(true)}
            className="flex items-center gap-2 px-4 py-2 rounded-xl bg-[#211308] hover:bg-[#2D1F13] text-xs font-semibold text-white transition-all shadow-md cursor-pointer"
          >
            <UserPlus className="w-4 h-4 text-[#DF9B28]" />
            Onboard New Credential
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* Left Column: Registered Users Directory */}
        <div className="lg:col-span-1 space-y-4">
          <div className="bg-white rounded-2xl border border-[#EFEBE4] p-4 shadow-sm">
            <div className="flex justify-between items-center mb-3">
              <h3 className="text-xs font-mono text-gray-400 font-bold uppercase tracking-wider">Operator Personnel</h3>
              <span className="text-[10px] font-mono text-[#DF9B28] font-bold">{users.length} Active</span>
            </div>
            
            {loading ? (
              <div className="space-y-2 py-4 animate-pulse">
                <div className="h-10 bg-gray-100 rounded-xl" />
                <div className="h-10 bg-gray-100 rounded-xl" />
                <div className="h-10 bg-gray-100 rounded-xl" />
              </div>
            ) : (
              <div className="space-y-2">
                {users.map((u) => {
                  const isSelected = selectedUser?.id === u.id;
                  return (
                    <div
                      key={u.id}
                      className={`p-2.5 rounded-xl border transition-all flex items-center justify-between ${
                        isSelected 
                          ? "bg-[#FAF8F5] border-[#DF9B28] shadow-xs" 
                          : "bg-white border-[#EFEBE4] hover:bg-gray-50"
                      }`}
                    >
                      <button
                        type="button"
                        onClick={() => handleUserSelect(u)}
                        className="flex-1 text-left flex items-center gap-3 cursor-pointer min-w-0"
                      >
                        <div className="w-8 h-8 rounded-lg bg-[#211308] flex items-center justify-center text-xs text-[#DF9B28] font-bold flex-shrink-0">
                          {u.name.split(" ").map(w => w[0]).join("")}
                        </div>
                        <div className="flex-1 min-w-0">
                          <p className="text-xs font-bold truncate text-[#2D1F13]">{u.name}</p>
                          <p className="text-[10px] font-mono text-gray-400 truncate">{u.role.replace("_", " ")}</p>
                        </div>
                      </button>

                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          handleDeleteUser(u.id);
                        }}
                        className="p-1.5 rounded-lg bg-rose-50 hover:bg-rose-100 text-rose-600 border border-rose-200 cursor-pointer flex-shrink-0 ml-2"
                        title="Delete Operator Credential"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  );
                })}
              </div>
            )}
          </div>

          {/* Security policy summary */}
          <div className="bg-white rounded-2xl border border-[#EFEBE4] p-5 shadow-sm space-y-4">
            <div className="flex items-center gap-2">
              <KeyRound className="w-4 h-4 text-[#DF9B28]" />
              <h4 className="text-xs font-mono uppercase font-bold text-[#2D1F13]">Global Security Policy</h4>
            </div>

            <div className="space-y-3 text-xs">
              <div className="flex justify-between items-center">
                <span className="text-gray-500 font-medium">Min Password Length:</span>
                <select 
                  value={policies.minLength}
                  onChange={(e) => setPolicies({ ...policies, minLength: parseInt(e.target.value) })}
                  className="bg-[#FAF8F5] border border-[#EFEBE4] rounded px-1.5 py-0.5 text-[10px] font-mono font-bold"
                >
                  <option value={6}>6 Chars</option>
                  <option value={8}>8 Chars</option>
                  <option value={10}>10 Chars</option>
                </select>
              </div>

              <div className="flex justify-between items-center">
                <span className="text-gray-500 font-medium">Password Numbers:</span>
                <input 
                  type="checkbox" 
                  checked={policies.requireNumbers}
                  onChange={(e) => setPolicies({ ...policies, requireNumbers: e.target.checked })}
                  className="rounded border-[#EFEBE4] text-[#DF9B28] focus:ring-0"
                />
              </div>

              <div className="flex justify-between items-center">
                <span className="text-gray-500 font-medium">Failed Lockout Limit:</span>
                <select 
                  value={policies.lockoutAttempts}
                  onChange={(e) => setPolicies({ ...policies, lockoutAttempts: parseInt(e.target.value) })}
                  className="bg-[#FAF8F5] border border-[#EFEBE4] rounded px-1.5 py-0.5 text-[10px] font-mono font-bold"
                >
                  <option value={3}>3 Attempts</option>
                  <option value={5}>5 Attempts</option>
                  <option value={10}>10 Attempts</option>
                </select>
              </div>

              <div className="flex justify-between items-center">
                <span className="text-gray-500 font-medium">Inactive Timeout:</span>
                <span className="font-mono text-[10px] text-gray-400">15 mins</span>
              </div>
            </div>
          </div>
        </div>

        {/* Right Columns: Editing Form & Configuration */}
        <div className="lg:col-span-2 space-y-6">
          {selectedUser ? (
            <div className="bg-white rounded-2xl border border-[#EFEBE4] p-6 shadow-sm">
              <div className="flex items-center justify-between border-b border-[#EFEBE4] pb-4 mb-6">
                <div>
                  <span className="text-[9px] font-mono text-[#DF9B28] font-bold uppercase tracking-widest block">Selected Credentials Profile</span>
                  <h3 className="text-base font-bold text-[#2D1F13]">{selectedUser.name}</h3>
                </div>
                <span className="px-2.5 py-0.5 rounded text-[10px] font-mono font-bold bg-[#FAF8F5] border border-[#EFEBE4]">
                  {selectedUser.id}
                </span>
              </div>

              <form onSubmit={handleUpdateCredentials} className="space-y-5">
                
                {/* Operator Profile Details */}
                <div className="p-4 bg-[#FAF8F5] rounded-xl border border-[#EFEBE4] space-y-3">
                  <h4 className="text-xs font-mono font-bold text-[#2D1F13] flex items-center gap-1.5 uppercase">
                    <User className="w-4 h-4 text-[#DF9B28]" />
                    Operator Profile Information
                  </h4>
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                    <div>
                      <label className="text-[10px] font-mono text-gray-500 uppercase block mb-1 font-bold">Full Name *</label>
                      <input
                        type="text"
                        required
                        value={userName}
                        onChange={(e) => setUserName(e.target.value)}
                        className="w-full px-3 py-2 text-xs rounded-lg border border-[#EFEBE4] bg-white text-[#2D1F13] font-bold focus:outline-none focus:border-[#DF9B28]"
                      />
                    </div>
                    <div>
                      <label className="text-[10px] font-mono text-gray-500 uppercase block mb-1 font-bold">Email Address *</label>
                      <input
                        type="email"
                        required
                        value={userEmail}
                        onChange={(e) => setUserEmail(e.target.value)}
                        className="w-full px-3 py-2 text-xs rounded-lg border border-[#EFEBE4] bg-white text-[#2D1F13] font-mono focus:outline-none focus:border-[#DF9B28]"
                      />
                    </div>
                    <div>
                      <label className="text-[10px] font-mono text-gray-500 uppercase block mb-1 font-bold">Phone Contact</label>
                      <input
                        type="text"
                        value={userPhone}
                        onChange={(e) => setUserPhone(e.target.value)}
                        placeholder="+92 300 0000000"
                        className="w-full px-3 py-2 text-xs rounded-lg border border-[#EFEBE4] bg-white text-[#2D1F13] font-mono focus:outline-none focus:border-[#DF9B28]"
                      />
                    </div>
                  </div>
                </div>

                {/* Password reset section */}
                <div className="p-4 bg-[#FAF8F5] rounded-xl border border-[#EFEBE4] space-y-3">
                  <h4 className="text-xs font-mono font-bold text-amber-900 flex items-center gap-1.5">
                    <Lock className="w-3.5 h-3.5 text-[#DF9B28]" />
                    Set New Password
                  </h4>
                  <p className="text-[10px] text-gray-500 leading-snug">
                    Enter a new security password for this operator below. If left blank, the operator's current password will remain unchanged.
                  </p>
                  <div>
                    <input
                      type="password"
                      placeholder="Enter new strong password"
                      value={newPassword}
                      onChange={(e) => setNewPassword(e.target.value)}
                      className="w-full px-3 py-2 text-xs rounded-lg border border-[#EFEBE4] bg-white text-[#2D1F13] font-mono focus:outline-none focus:border-[#DF9B28]/40"
                    />
                  </div>
                </div>

                {/* Password recovery fields */}
                <div className="space-y-4">
                  <h4 className="text-xs font-mono font-bold text-[#2D1F13] uppercase tracking-wider flex items-center gap-1.5">
                    <HelpCircle className="w-4 h-4 text-[#DF9B28]" />
                    Emergency Password Recovery Parameters
                  </h4>
                  <p className="text-[10px] text-gray-500">
                    Define the security credentials that will allow this operator to regain dashboard access if they forget their password.
                  </p>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <label className="text-[10px] font-mono text-gray-400 uppercase block mb-1 font-bold">Security Question</label>
                      <select
                        value={recoveryQuestion}
                        onChange={(e) => setRecoveryQuestion(e.target.value)}
                        className="w-full px-3 py-2 text-xs rounded-lg border border-[#EFEBE4] bg-[#FAF8F5] text-[#2D1F13] focus:outline-none font-semibold"
                      >
                        <option value="What is your primary school?">What is your primary school?</option>
                        <option value="What was the brand of your first car?">What was the brand of your first car?</option>
                        <option value="What is your mother's maiden name?">What is your mother's maiden name?</option>
                        <option value="What city were you born in?">What city were you born in?</option>
                        <option value="What is the name of your first pet?">What is the name of your first pet?</option>
                      </select>
                    </div>

                    <div>
                      <label className="text-[10px] font-mono text-gray-400 uppercase block mb-1 font-bold">Answer Security Check *</label>
                      <input
                        type="text"
                        required
                        placeholder="Secret verification answer"
                        value={recoveryAnswer}
                        onChange={(e) => setRecoveryAnswer(e.target.value)}
                        className="w-full px-3 py-2 text-xs rounded-lg border border-[#EFEBE4] bg-[#FAF8F5] text-[#2D1F13] font-semibold focus:outline-none focus:border-[#DF9B28]/40"
                      />
                    </div>
                  </div>

                  {/* Backup recovery license keys */}
                  <div className="p-4 rounded-xl border border-dashed border-[#EFEBE4] bg-white flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
                    <div className="space-y-1">
                      <h5 className="text-xs font-bold text-[#2D1F13] flex items-center gap-1">
                        <FileKey className="w-4 h-4 text-[#DF9B28]" />
                        Generate Emergency Bypass Key
                      </h5>
                      <p className="text-[10px] text-gray-400 max-w-sm">
                        This token can bypass all security questions to unlock this admin account immediately. Keep it stored in a safe, physical vault.
                      </p>
                    </div>

                    <div className="flex gap-2 w-full md:w-auto">
                      <input
                        type="text"
                        readOnly
                        placeholder="No key generated"
                        value={recoveryKey}
                        className="px-3 py-1.5 text-xs bg-[#FAF8F5] border border-[#EFEBE4] rounded-lg font-mono text-[#2D1F13] w-full md:w-40 font-bold"
                      />
                      <button
                        type="button"
                        onClick={generateRandomKey}
                        className="px-3 py-1.5 bg-[#211308] text-white hover:bg-[#2D1F13] font-bold rounded-lg text-[10px] flex items-center gap-1 cursor-pointer transition-colors whitespace-nowrap"
                      >
                        <RefreshCw className="w-3 h-3 text-[#DF9B28]" />
                        Gen
                      </button>
                    </div>
                  </div>
                </div>

                {/* Role management */}
                <div>
                  <label className="text-[10px] font-mono text-gray-400 uppercase block mb-1 font-bold">Authorized System Role</label>
                  <select
                    value={userRole}
                    onChange={(e) => setUserRole(e.target.value as Role)}
                    className="w-full px-3 py-2 text-xs rounded-lg border border-[#EFEBE4] bg-[#FAF8F5] text-[#2D1F13] focus:outline-none font-bold"
                  >
                    <option value="SUPER_ADMIN">SUPER ADMIN (Full root access)</option>
                    <option value="EVENT_MANAGER">EVENT MANAGER (Sales, CRM, Vendors & Staff)</option>
                    <option value="ACCOUNTANT">ACCOUNTANT (Invoices, Ledgers & Payroll)</option>
                    <option value="INVENTORY_MANAGER">INVENTORY MANAGER (Warehouse Stock items)</option>
                    <option value="STAFF">STAFF (Checklist items & Timelines)</option>
                  </select>
                </div>

                {/* Submitting & Action Buttons Row */}
                <div className="flex justify-between items-center pt-4 border-t border-[#EFEBE4]">
                  <button
                    type="button"
                    onClick={() => handleDeleteUser(selectedUser.id)}
                    className="px-4 py-2 rounded-xl bg-rose-50 hover:bg-rose-100 text-rose-700 text-xs font-bold border border-rose-200 cursor-pointer flex items-center gap-1.5 transition-colors"
                  >
                    <Trash2 className="w-4 h-4 text-rose-600" />
                    Delete Credential from DB
                  </button>

                  <button
                    type="submit"
                    className="px-6 py-2.5 rounded-xl bg-[#211308] hover:bg-[#2D1F13] text-xs font-bold text-[#DF9B28] transition-colors flex items-center gap-2 shadow cursor-pointer"
                  >
                    <UserCheck className="w-4 h-4 text-[#DF9B28]" />
                    Save Credential Parameters
                  </button>
                </div>

              </form>
            </div>
          ) : (
            <div className="h-64 flex flex-col items-center justify-center border border-[#EFEBE4] rounded-2xl bg-white text-center">
              <AlertTriangle className="w-8 h-8 text-[#DF9B28]/60 mb-2" />
              <p className="text-xs font-bold text-[#2D1F13]">No Operator Selected</p>
              <p className="text-[10px] text-gray-400 mt-1">Please select an operator profile from the left registry panel.</p>
            </div>
          )}
        </div>

      </div>

      {/* ONBOARD NEW OPERATOR MODAL */}
      {showCreateModal && (
        <div className="fixed inset-0 bg-[#211308]/80 backdrop-blur-xs flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-2xl max-w-md w-full p-6 shadow-2xl border border-[#EFEBE4] relative space-y-4 animate-in fade-in zoom-in duration-200">
            <div className="flex justify-between items-center border-b border-[#EFEBE4] pb-3">
              <div className="flex items-center gap-2">
                <UserPlus className="w-5 h-5 text-[#DF9B28]" />
                <h3 className="text-base font-bold text-[#2D1F13]">Onboard New Operator</h3>
              </div>
              <button
                onClick={() => setShowCreateModal(false)}
                className="p-1 hover:bg-gray-100 rounded-lg text-gray-500 transition-colors"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleCreateUser} className="space-y-4 text-xs">
              <div>
                <label className="block text-xs font-semibold text-gray-700 mb-1">Operator Full Name *</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Tariq Abbasi"
                  value={newUserData.name}
                  onChange={(e) => setNewUserData({ ...newUserData, name: e.target.value })}
                  className="w-full p-2.5 rounded-xl border border-gray-200 focus:outline-none focus:ring-2 focus:ring-[#DF9B28]"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-gray-700 mb-1">Email Address (Login ID) *</label>
                <input
                  type="email"
                  required
                  placeholder="e.g. tariq@happenings.pk"
                  value={newUserData.email}
                  onChange={(e) => setNewUserData({ ...newUserData, email: e.target.value })}
                  className="w-full p-2.5 rounded-xl border border-gray-200 focus:outline-none focus:ring-2 focus:ring-[#DF9B28]"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-gray-700 mb-1">Initial Password *</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. password123"
                  value={newUserData.password}
                  onChange={(e) => setNewUserData({ ...newUserData, password: e.target.value })}
                  className="w-full p-2.5 rounded-xl border border-gray-200 focus:outline-none focus:ring-2 focus:ring-[#DF9B28] font-mono"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-gray-700 mb-1">Phone Contact</label>
                <input
                  type="text"
                  placeholder="+92 300 0000000"
                  value={newUserData.phone}
                  onChange={(e) => setNewUserData({ ...newUserData, phone: e.target.value })}
                  className="w-full p-2.5 rounded-xl border border-gray-200 focus:outline-none focus:ring-2 focus:ring-[#DF9B28]"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-gray-700 mb-1">System Access Role</label>
                <select
                  value={newUserData.role}
                  onChange={(e) => setNewUserData({ ...newUserData, role: e.target.value as Role })}
                  className="w-full p-2.5 rounded-xl border border-gray-200 focus:outline-none focus:ring-2 focus:ring-[#DF9B28] font-bold"
                >
                  <option value="SUPER_ADMIN">SUPER ADMIN (Full root access)</option>
                  <option value="EVENT_MANAGER">EVENT MANAGER (Sales, CRM, Vendors & Staff)</option>
                  <option value="ACCOUNTANT">ACCOUNTANT (Invoices, Ledgers & Payroll)</option>
                  <option value="INVENTORY_MANAGER">INVENTORY MANAGER (Warehouse Stock items)</option>
                  <option value="STAFF">STAFF (Checklist items & Timelines)</option>
                </select>
              </div>

              <div className="flex justify-end gap-3 pt-3 border-t border-[#EFEBE4]">
                <button
                  type="button"
                  onClick={() => setShowCreateModal(false)}
                  className="px-4 py-2 text-xs font-medium text-gray-600 hover:bg-gray-100 rounded-xl"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2.5 bg-[#211308] text-[#DF9B28] font-bold text-xs rounded-xl hover:bg-[#211308]/90 transition-all cursor-pointer shadow-md flex items-center gap-1.5"
                >
                  <UserPlus className="w-4 h-4 text-[#DF9B28]" />
                  Save & Save Operator
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
