import React, { useState } from "react";
import { 
  Lock, 
  Unlock, 
  Mail, 
  KeyRound, 
  HelpCircle, 
  ArrowLeft, 
  CheckCircle2, 
  ShieldAlert,
  Sliders,
  Eye,
  EyeOff
} from "lucide-react";
import HappeningsLogo from "./HappeningsLogo";

interface LoginScreenProps {
  systemSettings?: any;
  onLoginSuccess: (user: any) => void;
  onTriggerToast: (msg: string, type?: "success" | "info" | "error") => void;
}

export default function LoginScreen({ systemSettings, onLoginSuccess, onTriggerToast }: LoginScreenProps) {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  
  // Recovery wizard states
  const [isRecovering, setIsRecovering] = useState(false);
  const [recoveryStep, setRecoveryStep] = useState<1 | 2 | 3>(1);
  const [recoveryEmail, setRecoveryEmail] = useState("");
  const [userToRecover, setUserToRecover] = useState<{ id: string; recoveryQuestion: string } | null>(null);
  const [recoveryAnswer, setRecoveryAnswer] = useState("");
  const [recoveryKey, setRecoveryKey] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");

  const handleLoginSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email || !password) {
      onTriggerToast("Please fill in both email and password.", "error");
      return;
    }

    try {
      setLoading(true);
      const res = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password })
      });

      if (res.ok) {
        const data = await res.json();
        onTriggerToast(`Authenticated as ${data.user.name}! Welcome back.`, "success");
        onLoginSuccess(data.user);
      } else {
        const errData = await res.json();
        onTriggerToast(errData.error || "Authentication failed.", "error");
      }
    } catch (err) {
      console.error(err);
      onTriggerToast("Server connection error during login.", "error");
    } finally {
      setLoading(false);
    }
  };

  // Step 1: Submit email to fetch security question
  const handleRecoveryEmailSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!recoveryEmail) return;

    try {
      setLoading(true);
      const res = await fetch("/api/auth/forgot", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: recoveryEmail })
      });

      if (res.ok) {
        const data = await res.json();
        setUserToRecover(data);
        setRecoveryStep(2);
        onTriggerToast("User security profile retrieved. Please answer security challenge.", "info");
      } else {
        const errData = await res.json();
        onTriggerToast(errData.error || "Email not found in database.", "error");
      }
    } catch (err) {
      console.error(err);
      onTriggerToast("Communication error.", "error");
    } finally {
      setLoading(false);
    }
  };

  // Step 2: Submit answer or bypass key to verify
  const handleChallengeSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!recoveryAnswer && !recoveryKey) {
      onTriggerToast("Please provide either your security answer or recovery key.", "error");
      return;
    }

    try {
      setLoading(true);
      const res = await fetch("/api/auth/verify-recovery", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          email: recoveryEmail,
          answer: recoveryAnswer,
          recoveryKey: recoveryKey
        })
      });

      if (res.ok) {
        setRecoveryStep(3);
        onTriggerToast("Credentials verified. You may now reset your password.", "success");
      } else {
        const errData = await res.json();
        onTriggerToast(errData.error || "Invalid security challenge credentials.", "error");
      }
    } catch (err) {
      console.error(err);
      onTriggerToast("Communication error.", "error");
    } finally {
      setLoading(false);
    }
  };

  // Step 3: Set new password
  const handlePasswordResetSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newPassword || !confirmPassword) return;

    if (newPassword !== confirmPassword) {
      onTriggerToast("Passwords do not match.", "error");
      return;
    }

    if (newPassword.length < 6) {
      onTriggerToast("Password must be at least 6 characters.", "error");
      return;
    }

    try {
      setLoading(true);
      const res = await fetch("/api/auth/reset-password", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          userId: userToRecover?.id,
          newPassword
        })
      });

      if (res.ok) {
        onTriggerToast("Your password has been successfully reset! You can now log in.", "success");
        // Reset states and return to login
        setIsRecovering(false);
        setRecoveryStep(1);
        setRecoveryEmail("");
        setUserToRecover(null);
        setRecoveryAnswer("");
        setRecoveryKey("");
        setNewPassword("");
        setConfirmPassword("");
        setEmail(recoveryEmail); // Autofill email for convenience
      } else {
        onTriggerToast("Failed to reset password. Please try again.", "error");
      }
    } catch (err) {
      console.error(err);
      onTriggerToast("Communication error.", "error");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#FAF8F5] text-[#2D1F13] flex flex-col justify-center items-center p-4">
      
      {/* Container card */}
      <div className="w-full max-w-md bg-white rounded-2xl border border-[#EFEBE4] p-8 shadow-xl relative overflow-hidden transition-all duration-300">
        <div className="absolute top-0 right-0 w-64 h-64 bg-gradient-to-br from-[#DF9B28]/10 to-transparent blur-3xl -z-10 rounded-full" />
        
        {/* Logo and Brand Title */}
        <div className="flex flex-col items-center text-center mb-8">
          {systemSettings?.logoUrl ? (
            <img src={systemSettings.logoUrl} alt="Logo" className="h-14 w-auto object-contain mb-2" />
          ) : (
            <HappeningsLogo size={56} />
          )}
          <h1 className="text-xl font-display font-extrabold text-[#2D1F13] mt-2 leading-tight">
            {systemSettings?.appName || "Happenings ERP"}
          </h1>
          <span className="text-[10px] font-mono text-[#DF9B28] uppercase font-bold tracking-widest mt-1">
            {systemSettings?.welcomeMessage || "Welcome Admin & Operations Team"}
          </span>
        </div>

        {!isRecovering ? (
          /* Standard Login Form */
          <form onSubmit={handleLoginSubmit} className="space-y-5">
            <div>
              <label className="text-[10px] font-mono text-gray-400 uppercase font-bold block mb-1">
                Operator Email address
              </label>
              <div className="relative">
                <Mail className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                <input
                  type="email"
                  required
                  placeholder="e.g. abbasiy539@gmail.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-[#FAF8F5] border border-[#EFEBE4] text-xs text-[#2D1F13] font-semibold focus:outline-none focus:border-[#DF9B28]/40"
                />
              </div>
            </div>

            <div>
              <div className="flex justify-between items-center mb-1">
                <label className="text-[10px] font-mono text-gray-400 uppercase font-bold">
                  Access Password
                </label>
                <button
                  type="button"
                  onClick={() => setIsRecovering(true)}
                  className="text-[10px] text-[#DF9B28] hover:text-amber-800 font-bold transition-colors cursor-pointer"
                >
                  Forgot password?
                </button>
              </div>

              <div className="relative">
                <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                <input
                  type={showPassword ? "text" : "password"}
                  required
                  placeholder="••••••••••••"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="w-full pl-10 pr-10 py-2.5 rounded-xl bg-[#FAF8F5] border border-[#EFEBE4] text-xs text-[#2D1F13] font-semibold focus:outline-none focus:border-[#DF9B28]/40"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600 cursor-pointer"
                >
                  {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full py-2.5 rounded-xl bg-[#211308] hover:bg-[#2D1F13] text-white text-xs font-semibold transition-all shadow-md flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50 mt-2"
            >
              {loading ? (
                <div className="w-4 h-4 rounded-full border-2 border-white/30 border-t-white animate-spin" />
              ) : (
                <>
                  <Unlock className="w-4 h-4 text-[#DF9B28]" />
                  Verify & Unlock Console
                </>
              )}
            </button>
          </form>
        ) : (
          /* Forgot Password / Recovery Wizard */
          <div className="space-y-5">
            <div className="flex items-center gap-2 border-b border-[#EFEBE4] pb-3 mb-2">
              <button
                type="button"
                onClick={() => {
                  setIsRecovering(false);
                  setRecoveryStep(1);
                  setUserToRecover(null);
                }}
                className="p-1 hover:bg-gray-100 rounded-lg text-gray-500 cursor-pointer"
              >
                <ArrowLeft className="w-4 h-4" />
              </button>
              <div className="flex-1">
                <h3 className="text-xs font-mono font-bold text-amber-950 uppercase tracking-wide">
                  Credentials Recovery Wizard
                </h3>
                <p className="text-[10px] text-gray-400">Step {recoveryStep} of 3</p>
              </div>
            </div>

            {/* STEP 1: ENTER EMAIL */}
            {recoveryStep === 1 && (
              <form onSubmit={handleRecoveryEmailSubmit} className="space-y-4">
                <p className="text-[11px] text-gray-500 leading-relaxed">
                  Enter your registered operator email. We will fetch your pre-configured security question challenge to verify your identity.
                </p>
                <div>
                  <label className="text-[10px] font-mono text-gray-400 uppercase font-bold block mb-1">
                    Registered Email address
                  </label>
                  <div className="relative">
                    <Mail className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                    <input
                      type="email"
                      required
                      placeholder="e.g. abbasiy539@gmail.com"
                      value={recoveryEmail}
                      onChange={(e) => setRecoveryEmail(e.target.value)}
                      className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-[#FAF8F5] border border-[#EFEBE4] text-xs text-[#2D1F13] font-semibold focus:outline-none"
                    />
                  </div>
                </div>

                <button
                  type="submit"
                  disabled={loading}
                  className="w-full py-2.5 rounded-xl bg-[#211308] hover:bg-[#2D1F13] text-white text-xs font-semibold shadow flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50"
                >
                  {loading ? (
                    <div className="w-4 h-4 rounded-full border-2 border-white/30 border-t-white animate-spin" />
                  ) : (
                    <>
                      <span>Next Step: Security Question</span>
                      <ChevronRight />
                    </>
                  )}
                </button>
              </form>
            )}

            {/* STEP 2: ANSWER CHALLENGE OR KEY */}
            {recoveryStep === 2 && userToRecover && (
              <form onSubmit={handleChallengeSubmit} className="space-y-5">
                <div className="p-3 bg-[#FAF8F5] border border-[#EFEBE4] rounded-xl">
                  <span className="text-[9px] font-mono text-[#DF9B28] uppercase font-bold block mb-1">
                    Security Question Challenge:
                  </span>
                  <p className="text-xs font-bold text-[#2D1F13]">
                    {userToRecover.recoveryQuestion}
                  </p>
                </div>

                <div>
                  <label className="text-[10px] font-mono text-gray-400 uppercase font-bold block mb-1">
                    Your Challenge Answer
                  </label>
                  <input
                    type="text"
                    required={!recoveryKey}
                    placeholder="Provide your secret recovery answer"
                    value={recoveryAnswer}
                    onChange={(e) => setRecoveryAnswer(e.target.value)}
                    className="w-full px-3 py-2.5 rounded-xl bg-[#FAF8F5] border border-[#EFEBE4] text-xs text-[#2D1F13] font-semibold focus:outline-none focus:border-[#DF9B28]/40"
                  />
                </div>

                <div className="relative flex py-2 items-center">
                  <div className="flex-grow border-t border-[#EFEBE4]" />
                  <span className="flex-shrink mx-4 text-[9px] font-mono text-gray-400 font-bold uppercase">OR USE BYPASS KEY</span>
                  <div className="flex-grow border-t border-[#EFEBE4]" />
                </div>

                <div>
                  <label className="text-[10px] font-mono text-gray-400 uppercase font-bold block mb-1">
                    Emergency Bypass License Key
                  </label>
                  <input
                    type="text"
                    required={!recoveryAnswer}
                    placeholder="e.g. HAPP-SEC-XXXXXX"
                    value={recoveryKey}
                    onChange={(e) => setRecoveryKey(e.target.value)}
                    className="w-full px-3 py-2.5 rounded-xl bg-[#FAF8F5] border border-[#EFEBE4] text-xs text-[#2D1F13] font-mono font-bold focus:outline-none focus:border-[#DF9B28]/40"
                  />
                  <p className="text-[9px] text-gray-400 mt-1">
                    Admins can manage/view these keys inside the operator credentials configuration dashboard.
                  </p>
                </div>

                <button
                  type="submit"
                  disabled={loading}
                  className="w-full py-2.5 rounded-xl bg-[#211308] hover:bg-[#2D1F13] text-white text-xs font-semibold shadow flex items-center justify-center gap-2 cursor-pointer"
                >
                  {loading ? (
                    <div className="w-4 h-4 rounded-full border-2 border-white/30 border-t-white animate-spin" />
                  ) : (
                    <>
                      <span>Next Step: Reset Password</span>
                      <ChevronRight />
                    </>
                  )}
                </button>
              </form>
            )}

            {/* STEP 3: RESET PASSWORD */}
            {recoveryStep === 3 && (
              <form onSubmit={handlePasswordResetSubmit} className="space-y-4">
                <div className="p-3 bg-emerald-50 border border-emerald-100 rounded-xl flex items-center gap-2.5 text-xs text-emerald-800">
                  <CheckCircle2 className="w-5 h-5 text-emerald-600 flex-shrink-0" />
                  <span>Identity verified successfully. Define your new password credentials below.</span>
                </div>

                <div>
                  <label className="text-[10px] font-mono text-gray-400 uppercase font-bold block mb-1">
                    Define New Strong Password
                  </label>
                  <input
                    type="password"
                    required
                    placeholder="Min 6 characters"
                    value={newPassword}
                    onChange={(e) => setNewPassword(e.target.value)}
                    className="w-full px-3 py-2.5 rounded-xl bg-[#FAF8F5] border border-[#EFEBE4] text-xs font-mono focus:outline-none"
                  />
                </div>

                <div>
                  <label className="text-[10px] font-mono text-gray-400 uppercase font-bold block mb-1">
                    Confirm Access Password
                  </label>
                  <input
                    type="password"
                    required
                    placeholder="Re-enter password"
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    className="w-full px-3 py-2.5 rounded-xl bg-[#FAF8F5] border border-[#EFEBE4] text-xs font-mono focus:outline-none"
                  />
                </div>

                <button
                  type="submit"
                  disabled={loading}
                  className="w-full py-2.5 rounded-xl bg-[#211308] hover:bg-[#2D1F13] text-white text-xs font-semibold shadow flex items-center justify-center gap-2 cursor-pointer"
                >
                  {loading ? (
                    <div className="w-4 h-4 rounded-full border-2 border-white/30 border-t-white animate-spin" />
                  ) : (
                    <>
                      <KeyRound className="w-4 h-4 text-[#DF9B28]" />
                      <span>Confirm New Password</span>
                    </>
                  )}
                </button>
              </form>
            )}
          </div>
        )}

      </div>

      {/* Clean Security Notice & Footer */}
      <div className="mt-6 text-center text-xs text-gray-400 max-w-md leading-relaxed space-y-1">
        <p className="font-medium">Happenings Events ERP • Secure Operator Authentication Console</p>
        <p className="text-[10px] text-gray-400">
          {systemSettings?.footerText || "Official Happenings Events Co. (Pvt) Ltd. ERP"}
        </p>
      </div>

    </div>
  );
}

function ChevronRight() {
  return (
    <svg className="w-3.5 h-3.5 text-[#DF9B28]" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
      <path strokeLinecap="round" strokeLinejoin="round" d="M9 5l7 7-7 7" />
    </svg>
  );
}
