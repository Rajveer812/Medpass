"use client";

import { motion } from "framer-motion";
import { ArrowRight, Activity, Clock, ShieldCheck } from "lucide-react";
import Link from "next/link";

export default function WelcomePage() {
  return (
    <div className="flex flex-col items-center justify-center w-full max-w-5xl gap-12 text-center h-full min-h-[80vh]">
      <motion.div 
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.7 }}
        className="flex items-center gap-3 bg-white/50 dark:bg-slate-900/50 backdrop-blur-md px-6 py-2 rounded-full border border-primary-200 dark:border-primary-900/50 shadow-sm"
      >
        <Activity className="w-5 h-5 text-primary-500" />
        <span className="text-sm font-semibold tracking-wide text-primary-700 dark:text-primary-300 uppercase">
          Zero-Wait OPD Kiosk
        </span>
      </motion.div>

      <motion.div
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 0.8, delay: 0.1 }}
        className="space-y-6"
      >
        <h1 className="text-5xl md:text-7xl font-bold tracking-tight text-slate-900 dark:text-white">
          Welcome to <span className="text-transparent bg-clip-text bg-gradient-to-r from-primary-500 to-blue-600">MedPass</span>
        </h1>
        <p className="text-xl md:text-2xl text-slate-600 dark:text-slate-400 max-w-2xl mx-auto font-light leading-relaxed">
          Your fast, secure, and AI-powered check-in experience. Skip the line and get the care you need.
        </p>
      </motion.div>

      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.7, delay: 0.3 }}
      >
        <Link href="/scan">
          <button className="group relative flex items-center gap-4 bg-primary-600 hover:bg-primary-500 text-white px-10 py-5 rounded-full text-2xl font-medium transition-all shadow-xl hover:shadow-primary-500/25 hover:-translate-y-1 overflow-hidden">
            <span className="relative z-10">Tap to Start</span>
            <ArrowRight className="w-6 h-6 relative z-10 group-hover:translate-x-1 transition-transform" />
            <div className="absolute inset-0 bg-gradient-to-r from-primary-600 to-teal-400 opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
          </button>
        </Link>
      </motion.div>

      <motion.div 
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ duration: 1, delay: 0.6 }}
        className="grid grid-cols-1 md:grid-cols-3 gap-6 mt-8 w-full max-w-3xl"
      >
        {[
          { icon: Clock, title: "Instant Check-in", desc: "No queues or paperwork" },
          { icon: ShieldCheck, title: "Secure & Private", desc: "Zero-storage policy" },
          { icon: Activity, title: "AI Triage", desc: "Smart symptom analysis" }
        ].map((feature, i) => (
          <div key={i} className="glass rounded-2xl p-6 flex flex-col items-center gap-3 text-center transition-transform hover:scale-105">
            <div className="bg-primary-100 dark:bg-primary-900/30 p-3 rounded-xl text-primary-600 dark:text-primary-400">
              <feature.icon className="w-6 h-6" />
            </div>
            <h3 className="font-semibold text-slate-800 dark:text-slate-200">{feature.title}</h3>
            <p className="text-sm text-slate-500 dark:text-slate-400">{feature.desc}</p>
          </div>
        ))}
      </motion.div>
    </div>
  );
}
