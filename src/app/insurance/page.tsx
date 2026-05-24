"use client";

import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { ShieldAlert, ShieldCheck, Loader2, CreditCard, ArrowRight } from "lucide-react";
import { useRouter } from "next/navigation";

export default function InsurancePage() {
  const router = useRouter();
  const [status, setStatus] = useState<"loading" | "active" | "expired">("loading");
  const [patientData, setPatientData] = useState<any>(null);

  useEffect(() => {
    const data = JSON.parse(sessionStorage.getItem("medpass_patient") || "{}");
    setPatientData(data);

    // Simulate backend insurance check
    const checkInsurance = async () => {
      await new Promise(r => setTimeout(r, 2500));
      
      // Mock logic: randomly decide if active or expired, but favor active for demo
      const isActive = Math.random() > 0.2;
      setStatus(isActive ? "active" : "expired");

      // Save to session
      sessionStorage.setItem("medpass_patient", JSON.stringify({
        ...data,
        insuranceStatus: isActive ? "Active" : "Expired/None"
      }));
    };

    checkInsurance();
  }, []);

  return (
    <div className="flex flex-col items-center justify-center w-full max-w-xl gap-8">
      <motion.div 
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        className="text-center space-y-4"
      >
        <div className="mx-auto w-16 h-16 bg-blue-100 dark:bg-blue-900/30 text-blue-600 dark:text-blue-400 rounded-full flex items-center justify-center mb-4">
          <CreditCard className="w-8 h-8" />
        </div>
        <h1 className="text-4xl font-bold text-slate-900 dark:text-white">Insurance Check</h1>
      </motion.div>

      <motion.div 
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ delay: 0.1 }}
        className="glass-card w-full p-8 flex flex-col items-center justify-center min-h-[300px]"
      >
        {status === "loading" && (
          <div className="flex flex-col items-center gap-6">
            <Loader2 className="w-16 h-16 text-blue-500 animate-spin" />
            <p className="text-xl font-medium text-slate-700 dark:text-slate-300 animate-pulse">
              Querying National Provider Network...
            </p>
            <p className="text-slate-500 text-sm">Verifying coverage for {patientData?.name || "Patient"}</p>
          </div>
        )}

        {status === "active" && (
          <motion.div 
            initial={{ scale: 0.8, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            className="flex flex-col items-center gap-6 text-center"
          >
            <div className="w-24 h-24 bg-green-100 dark:bg-green-900/30 rounded-full flex items-center justify-center">
              <ShieldCheck className="w-12 h-12 text-green-600 dark:text-green-400" />
            </div>
            <div>
              <h2 className="text-3xl font-bold text-slate-800 dark:text-slate-100 mb-2">Coverage Active</h2>
              <p className="text-slate-600 dark:text-slate-400">
                Your primary health insurance is active and verified.
              </p>
            </div>
            <button 
              onClick={() => router.push("/confirmation")}
              className="mt-4 flex items-center gap-2 bg-primary-600 hover:bg-primary-500 text-white px-8 py-4 rounded-xl font-medium transition-all shadow-lg hover:-translate-y-1"
            >
              Generate Ticket <ArrowRight className="w-5 h-5" />
            </button>
          </motion.div>
        )}

        {status === "expired" && (
          <motion.div 
            initial={{ scale: 0.8, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            className="flex flex-col items-center gap-6 text-center"
          >
            <div className="w-24 h-24 bg-orange-100 dark:bg-orange-900/30 rounded-full flex items-center justify-center">
              <ShieldAlert className="w-12 h-12 text-orange-600 dark:text-orange-400" />
            </div>
            <div>
              <h2 className="text-3xl font-bold text-slate-800 dark:text-slate-100 mb-2">Coverage Not Found</h2>
              <p className="text-slate-600 dark:text-slate-400">
                We couldn't verify active insurance. You will be billed as self-pay.
              </p>
            </div>
            <button 
              onClick={() => router.push("/confirmation")}
              className="mt-4 flex items-center gap-2 bg-primary-600 hover:bg-primary-500 text-white px-8 py-4 rounded-xl font-medium transition-all shadow-lg hover:-translate-y-1"
            >
              Acknowledge & Generate Ticket <ArrowRight className="w-5 h-5" />
            </button>
          </motion.div>
        )}
      </motion.div>
    </div>
  );
}
