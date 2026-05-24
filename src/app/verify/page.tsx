"use client";

import { useState, useEffect } from "react";
import { motion } from "framer-motion";
import { ShieldCheck, UserCheck, ArrowRight, Loader2, Lock } from "lucide-react";
import { useRouter } from "next/navigation";

export default function VerifyPage() {
  const router = useRouter();
  const [patientData, setPatientData] = useState<any>(null);
  const [aadhaar, setAadhaar] = useState("");
  const [isVerifying, setIsVerifying] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    const data = sessionStorage.getItem("medpass_patient");
    if (data) {
      const parsed = JSON.parse(data);
      setPatientData(parsed);
      if (parsed.idNumber && parsed.idNumber !== "Unknown") {
        setAadhaar(parsed.idNumber.replace(/\D/g, ""));
      }
    }
  }, []);

  const handleVerify = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");

    if (aadhaar.length !== 12) {
      setError("Please enter a valid 12-digit Aadhaar number.");
      return;
    }

    setIsVerifying(true);

    try {
      const res = await fetch("/api/verify-aadhaar", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ 
          aadhaarNumber: aadhaar,
          name: patientData?.name,
          dob: patientData?.dob
        }),
      });

      const data = await res.json();

      if (data.success) {
        // Update session storage but DO NOT save the Aadhaar number (Zero-Storage Policy)
        sessionStorage.setItem("medpass_patient", JSON.stringify({
          ...patientData,
          kycVerified: true,
          patientRefId: data.data.patientRefId
        }));
        
        router.push("/history");
      } else {
        setError(data.error || "Verification failed.");
      }
    } catch (err) {
      setError("Network error. Please try again.");
    } finally {
      setIsVerifying(false);
    }
  };

  const handleAadhaarChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const val = e.target.value.replace(/\D/g, "");
    if (val.length <= 12) setAadhaar(val);
  };

  // Mask Aadhaar for display
  const maskedAadhaar = aadhaar.length === 12 
    ? `XXXX-XXXX-${aadhaar.slice(8)}`
    : aadhaar;

  return (
    <div className="flex flex-col items-center justify-center w-full max-w-2xl gap-8">
      <motion.div 
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        className="text-center space-y-4"
      >
        <div className="mx-auto w-16 h-16 bg-primary-100 dark:bg-primary-900/30 text-primary-600 dark:text-primary-400 rounded-full flex items-center justify-center mb-4">
          <ShieldCheck className="w-8 h-8" />
        </div>
        <h1 className="text-4xl font-bold text-slate-900 dark:text-white">Identity Verification</h1>
        <p className="text-slate-600 dark:text-slate-400">
          Confirm your details and perform secure e-KYC.
        </p>
      </motion.div>

      <motion.form 
        onSubmit={handleVerify}
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ delay: 0.1 }}
        className="glass-card w-full p-8 space-y-6"
      >
        {patientData && (
          <div className="bg-slate-50 dark:bg-slate-800/50 p-4 rounded-xl space-y-2 border border-slate-200 dark:border-slate-700">
            <div className="flex items-center gap-2 text-slate-500 dark:text-slate-400 text-sm font-medium mb-2">
              <UserCheck className="w-4 h-4" /> Extracted from ID
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <p className="text-xs text-slate-400">Name</p>
                <p className="font-semibold text-slate-800 dark:text-slate-200">{patientData.name}</p>
              </div>
              <div>
                <p className="text-xs text-slate-400">Date of Birth</p>
                <p className="font-semibold text-slate-800 dark:text-slate-200">{patientData.dob}</p>
              </div>
            </div>
          </div>
        )}

        <div className="space-y-2">
          <label className="block text-sm font-medium text-slate-700 dark:text-slate-300">
            Aadhaar Number
          </label>
          <div className="relative">
            <input
              type="text"
              value={isVerifying ? maskedAadhaar : aadhaar}
              onChange={handleAadhaarChange}
              placeholder="Enter 12-digit Aadhaar"
              disabled={isVerifying}
              className="w-full bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 rounded-xl px-4 py-3 pl-10 focus:ring-2 focus:ring-primary-500 focus:border-transparent outline-none transition-all text-slate-900 dark:text-white disabled:opacity-70"
            />
            <Lock className="w-5 h-5 text-slate-400 absolute left-3 top-3.5" />
          </div>
          <p className="text-xs text-slate-500 mt-2 flex items-center gap-1">
            <Lock className="w-3 h-3" /> We maintain a strict zero-storage policy. This number is securely verified and immediately discarded.
          </p>
          {error && <p className="text-red-500 text-sm mt-2">{error}</p>}
        </div>

        <button 
          type="submit"
          disabled={isVerifying || aadhaar.length !== 12}
          className="w-full flex items-center justify-center gap-2 bg-primary-600 hover:bg-primary-500 text-white px-6 py-4 rounded-xl font-medium transition-all shadow-lg hover:-translate-y-1 disabled:opacity-50 disabled:hover:translate-y-0"
        >
          {isVerifying ? (
            <>
              <Loader2 className="w-5 h-5 animate-spin" />
              Verifying with Sandbox...
            </>
          ) : (
            <>
              Verify & Continue
              <ArrowRight className="w-5 h-5" />
            </>
          )}
        </button>
      </motion.form>
    </div>
  );
}
