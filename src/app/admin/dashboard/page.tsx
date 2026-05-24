"use client";

import { useEffect, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { AlertTriangle, Activity, CheckCircle2, Clock, MapPin, Users, HeartPulse } from "lucide-react";

export default function AdminDashboard() {
  const [tickets, setTickets] = useState<any[]>([]);
  const [emergencyAlert, setEmergencyAlert] = useState<any | null>(null);

  const fetchTickets = async () => {
    try {
      const res = await fetch("/api/admin/tickets");
      const data = await res.json();
      if (data.success) {
        setTickets(data.data);
        checkEmergency(data.data);
      }
    } catch (e) {
      console.error("Failed to fetch tickets", e);
    }
  };

  useEffect(() => {
    fetchTickets(); // Initial fetch
    // Poll every 3 seconds to get live data from the Kiosk securely without frontend Firebase keys!
    const interval = setInterval(fetchTickets, 3000);
    return () => clearInterval(interval);
  }, []);

  const checkEmergency = (currentTickets: any[]) => {
    // Find the most recent emergency that is still WAITING
    const emergencies = currentTickets.filter(t => t.triage?.emergencyPriorityScore >= 4 && t.status === "WAITING");
    if (emergencies.length > 0) {
      // Only set it if it's a NEW emergency (or if no current emergency is showing)
      if (!emergencyAlert || emergencies[0].id !== emergencyAlert.id) {
        setEmergencyAlert(emergencies[0]);
        // Play alert sound
        const audio = new Audio("https://cdn.pixabay.com/download/audio/2022/03/10/audio_c8b8f7253d.mp3?filename=emergency-alarm-with-reverb-29431.mp3");
        audio.volume = 0.5;
        audio.play().catch(e => console.log("Audio autoplay blocked", e));
      }
    } else {
      setEmergencyAlert(null);
    }
  };

  const dismissAlert = () => {
    setEmergencyAlert(null);
  };

  const markAttended = (id: string) => {
    // In a real database, we would send a PATCH request to /api/admin/tickets
    // For this simulation, we update the UI state locally
    setTickets(prev => prev.map(t => t.id === id ? { ...t, status: "ATTENDING" } : t));
    if (emergencyAlert && emergencyAlert.id === id) {
      setEmergencyAlert(null);
    }
  };

  const waitingCount = tickets.filter(t => t.status === "WAITING").length;

  return (
    <div className={`min-h-screen w-full transition-colors duration-500 ${emergencyAlert ? 'bg-red-950' : 'bg-slate-900'} text-slate-100 p-6 flex flex-col`}>
      
      {/* Header */}
      <header className="flex justify-between items-center mb-8 border-b border-slate-700 pb-4">
        <div className="flex items-center gap-3">
          <HeartPulse className={`w-8 h-8 ${emergencyAlert ? 'text-red-500 animate-pulse' : 'text-teal-400'}`} />
          <h1 className="text-2xl font-bold tracking-wider uppercase">Live OPD Station</h1>
        </div>
        <div className="flex gap-6">
          <div className="flex items-center gap-2">
            <Users className="w-5 h-5 text-slate-400" />
            <span className="font-semibold">{waitingCount} Waiting</span>
          </div>
          <div className="flex items-center gap-2">
            <span className="flex h-3 w-3 relative">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-green-400 opacity-75"></span>
              <span className="relative inline-flex rounded-full h-3 w-3 bg-green-500"></span>
            </span>
            <span className="text-sm text-green-400 font-medium">System Online</span>
          </div>
        </div>
      </header>

      {/* Emergency Overlay */}
      <AnimatePresence>
        {emergencyAlert && (
          <motion.div 
            initial={{ opacity: 0, y: -50 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.9 }}
            className="bg-red-600 border border-red-400 rounded-2xl p-6 mb-8 shadow-[0_0_50px_rgba(220,38,38,0.5)] flex items-center justify-between"
          >
            <div className="flex items-start gap-4">
              <AlertTriangle className="w-12 h-12 text-white animate-bounce" />
              <div>
                <h2 className="text-2xl font-black text-white uppercase tracking-wider">Priority 1 Alert: Immediate Attention Required</h2>
                <p className="text-red-100 text-lg mt-1">
                  <strong>Patient:</strong> {emergencyAlert.name} | 
                  <strong> Symptoms:</strong> {emergencyAlert.triage?.symptomsSummary}
                </p>
                <div className="flex gap-4 mt-3 text-red-50 font-medium">
                  <span className="bg-red-800/50 px-3 py-1 rounded">Token: #{emergencyAlert.ticketNumber}</span>
                  <span className="bg-red-800/50 px-3 py-1 rounded">Dept: {emergencyAlert.department}</span>
                </div>
              </div>
            </div>
            <button 
              onClick={dismissAlert}
              className="bg-white text-red-700 px-6 py-3 rounded-xl font-bold hover:bg-red-50 transition-colors shadow-lg"
            >
              Acknowledge
            </button>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Main Table */}
      <div className="bg-slate-800/50 border border-slate-700 rounded-2xl overflow-hidden flex-1 shadow-2xl">
        <div className="grid grid-cols-7 gap-4 p-4 bg-slate-800 font-semibold text-slate-400 text-sm uppercase tracking-wider border-b border-slate-700">
          <div className="col-span-1">Token</div>
          <div className="col-span-1">Patient</div>
          <div className="col-span-2">AI Triage Summary</div>
          <div className="col-span-1">Location</div>
          <div className="col-span-1">Status</div>
          <div className="col-span-1 text-right">Actions</div>
        </div>
        
        <div className="divide-y divide-slate-700/50">
          <AnimatePresence>
            {tickets.map((t) => (
              <motion.div 
                key={t.id}
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                layout
                className={`grid grid-cols-7 gap-4 p-5 items-center transition-colors hover:bg-slate-700/30 ${
                  t.status === 'WAITING' && t.triage?.emergencyPriorityScore >= 4 ? 'bg-red-900/20' : ''
                }`}
              >
                <div className="col-span-1 font-mono text-xl font-bold text-teal-400">
                  #{t.ticketNumber}
                </div>
                <div className="col-span-1">
                  <div className="font-semibold text-slate-200 text-lg">{t.name}</div>
                  <div className="text-xs text-slate-500">
                    {new Date(t.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                  </div>
                </div>
                <div className="col-span-2 pr-4">
                  <div className="text-sm text-slate-300 line-clamp-2">
                    {t.triage?.symptomsSummary || "No symptoms recorded."}
                  </div>
                  {t.triage?.emergencyPriorityScore && (
                    <div className="mt-2 flex gap-1">
                       {Array.from({length: 5}).map((_, i) => (
                         <div key={i} className={`w-2 h-2 rounded-full ${i < t.triage.emergencyPriorityScore ? (t.triage.emergencyPriorityScore >= 4 ? 'bg-red-500' : 'bg-amber-500') : 'bg-slate-700'}`} />
                       ))}
                    </div>
                  )}
                </div>
                <div className="col-span-1">
                  <div className="font-medium text-slate-300 flex items-center gap-1.5"><MapPin className="w-3.5 h-3.5"/> Room {t.roomNumber}</div>
                  <div className="text-xs text-slate-500">{t.assignedDoctor}</div>
                </div>
                <div className="col-span-1">
                  <span className={`px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wider flex w-max items-center gap-1.5 ${
                    t.status === 'WAITING' ? 'bg-amber-500/20 text-amber-400 border border-amber-500/30' : 'bg-green-500/20 text-green-400 border border-green-500/30'
                  }`}>
                    {t.status === 'WAITING' ? <Clock className="w-3 h-3"/> : <Activity className="w-3 h-3"/>}
                    {t.status}
                  </span>
                </div>
                <div className="col-span-1 text-right flex justify-end">
                  {t.status === "WAITING" ? (
                    <button 
                      onClick={() => markAttended(t.id)}
                      className="text-xs bg-teal-600 hover:bg-teal-500 text-white px-3 py-2 rounded-lg font-medium transition-colors"
                    >
                      Mark Attended
                    </button>
                  ) : (
                    <span className="text-xs text-slate-500 font-medium">Done</span>
                  )}
                </div>
              </motion.div>
            ))}
          </AnimatePresence>
          {tickets.length === 0 && (
             <div className="p-12 text-center text-slate-500">No active tickets in queue.</div>
          )}
        </div>
      </div>
    </div>
  );
}
