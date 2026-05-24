"use client";

import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { QrCode, CheckCircle2, Ticket, MapPin, Clock, Phone, RefreshCcw, Loader2, Navigation, UserCircle } from "lucide-react";
import { useRouter } from "next/navigation";

export default function ConfirmationPage() {
  const router = useRouter();
  const [ticketData, setTicketData] = useState<any>(null);
  const [isGenerating, setIsGenerating] = useState(true);
  const [patientData, setPatientData] = useState<any>(null);

  useEffect(() => {
    const generateTicket = async () => {
      const data = JSON.parse(sessionStorage.getItem("medpass_patient") || "{}");
      setPatientData(data);

      try {
        const res = await fetch("/api/ticket", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(data)
        });
        
        const responseData = await res.json();
        
        if (responseData.success) {
          setTicketData(responseData.data);
        } else {
          console.error("Failed to generate ticket");
        }
      } catch (err) {
        console.error(err);
      } finally {
        setIsGenerating(false);
      }
    };

    generateTicket();
  }, []);

  const resetKiosk = () => {
    sessionStorage.removeItem("medpass_patient");
    router.push("/");
  };

  if (isGenerating) {
    return (
      <div className="flex flex-col items-center justify-center w-full max-w-xl min-h-[50vh] gap-6">
        <Loader2 className="w-16 h-16 text-primary-500 animate-spin" />
        <h2 className="text-2xl font-bold text-slate-800 dark:text-slate-100 animate-pulse">
          Generating your Digital Token...
        </h2>
      </div>
    );
  }

  return (
    <div className="flex flex-col items-center justify-center w-full max-w-4xl gap-8 pb-8 mt-12">
      <motion.div 
        initial={{ opacity: 0, scale: 0.9 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ type: "spring", stiffness: 200, damping: 20 }}
        className="w-full glass-card overflow-hidden"
      >
        <div className="bg-primary-600 text-white p-6 text-center relative overflow-hidden">
          <div className="absolute top-0 left-0 w-full h-full bg-primary-500 opacity-20 transform -skew-y-12 translate-y-12 pointer-events-none"></div>
          <CheckCircle2 className="w-12 h-12 mx-auto mb-2 relative z-10 text-primary-100" />
          <h1 className="text-3xl font-bold relative z-10">You're Registered!</h1>
          <p className="text-primary-100 mt-1 relative z-10 text-sm">
            A WhatsApp notification has been sent to your registered number.
          </p>
        </div>

        <div className="p-6 md:p-8 flex flex-col md:flex-row gap-8 items-start">
          
          <div className="flex-1 space-y-6 w-full">
            <div>
              <p className="text-sm text-slate-500 dark:text-slate-400 uppercase tracking-wider font-semibold">Patient</p>
              <p className="text-2xl font-bold text-slate-900 dark:text-white">{patientData?.name || "Patient"}</p>
            </div>
            
            <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
              <div className="bg-slate-50 dark:bg-slate-800/50 p-4 rounded-xl border border-slate-100 dark:border-slate-700">
                <p className="text-xs text-slate-500 dark:text-slate-400 flex items-center gap-1 mb-1">
                  <Ticket className="w-4 h-4" /> Token
                </p>
                <p className="text-2xl font-bold text-primary-600 dark:text-primary-400">
                  #{ticketData?.ticketNumber || "X"}
                </p>
              </div>
              
              <div className="bg-slate-50 dark:bg-slate-800/50 p-4 rounded-xl border border-slate-100 dark:border-slate-700">
                <p className="text-xs text-slate-500 dark:text-slate-400 flex items-center gap-1 mb-1">
                  <UserCircle className="w-4 h-4" /> Wait
                </p>
                <p className="text-2xl font-bold text-slate-800 dark:text-slate-200">
                  {ticketData?.queuePosition || 0} <span className="text-sm font-normal text-slate-500">in line</span>
                </p>
              </div>

              <div className="bg-slate-50 dark:bg-slate-800/50 p-4 rounded-xl border border-slate-100 dark:border-slate-700 col-span-2 md:col-span-1">
                <p className="text-xs text-slate-500 dark:text-slate-400 flex items-center gap-1 mb-1">
                  <Clock className="w-4 h-4" /> Est. Time
                </p>
                <p className="text-2xl font-bold text-slate-800 dark:text-slate-200">
                  {ticketData?.estimatedWaitMins || 0} <span className="text-sm font-normal text-slate-500">mins</span>
                </p>
              </div>
            </div>

            <div className="space-y-4 pt-4 border-t border-slate-200 dark:border-slate-700">
              <div className="flex items-start gap-3">
                <div className="bg-teal-100 dark:bg-teal-900/30 p-2 rounded-lg shrink-0">
                   <UserCircle className="w-6 h-6 text-teal-600 dark:text-teal-400" />
                </div>
                <div>
                   <p className="text-sm text-slate-500 dark:text-slate-400">Assigned Doctor</p>
                   <p className="font-semibold text-lg text-slate-900 dark:text-white">{ticketData?.assignedDoctor || "Available Doctor"}</p>
                   <p className="text-sm text-slate-600 dark:text-slate-300">{ticketData?.department || "General Medicine"}</p>
                </div>
              </div>
              
              <div className="flex items-start gap-3">
                <div className="bg-primary-100 dark:bg-primary-900/30 p-2 rounded-lg shrink-0">
                   <MapPin className="w-6 h-6 text-primary-600 dark:text-primary-400" />
                </div>
                <div>
                   <p className="text-sm text-slate-500 dark:text-slate-400">Location</p>
                   <p className="font-semibold text-lg text-slate-900 dark:text-white">Room {ticketData?.roomNumber || "---"}</p>
                   <p className="text-sm text-slate-600 dark:text-slate-300">Follow the path on the right.</p>
                </div>
              </div>
            </div>
          </div>

          <div className="w-full md:w-[350px] flex flex-col items-center p-6 bg-slate-50 dark:bg-slate-800/80 rounded-2xl border border-slate-200 dark:border-slate-700 shrink-0">
            <h3 className="font-semibold text-slate-800 dark:text-slate-200 mb-4 flex items-center gap-2">
              <Navigation className="w-5 h-5 text-primary-500" /> Indoor Navigation
            </h3>
            
            {/* Animated SVG Map */}
            <div className="w-full h-48 bg-slate-200 dark:bg-slate-900 rounded-xl mb-4 relative overflow-hidden border border-slate-300 dark:border-slate-700 shadow-inner">
               <svg viewBox="0 0 400 200" className="w-full h-full">
                  {/* Base Lobby */}
                  <rect x="20" y="80" width="80" height="60" rx="8" fill="currentColor" className="text-slate-300 dark:text-slate-800" />
                  <text x="60" y="115" textAnchor="middle" className="text-xs fill-slate-500 dark:fill-slate-400 font-bold">LOBBY</text>
                  
                  {/* Dynamic Path Logic */}
                  {(() => {
                    const room = ticketData?.roomNumber || "000";
                    const floor = room.charAt(0);
                    
                    let destX = 280, destY = 80;
                    let pathD = `M 100 110 L 280 110`; // default straight
                    
                    if (floor === "3") { // Cardiology (301)
                      destY = 20;
                      pathD = `M 100 110 L 220 110 L 220 50 L 280 50`;
                    } else if (floor === "4") { // Neurology (405)
                      destY = 140;
                      pathD = `M 100 110 L 180 110 L 180 170 L 280 170`;
                    } else if (floor === "1") { // Ortho (112)
                      destY = 80;
                      pathD = `M 100 110 L 280 110`;
                    } else if (floor === "2") { // Gen Med (204)
                      destY = 50;
                      pathD = `M 100 110 L 160 110 L 160 80 L 280 80`;
                    }

                    return (
                      <>
                        <rect x={destX} y={destY} width="100" height="60" rx="8" fill="currentColor" className="text-primary-200 dark:text-primary-900/50 border border-primary-500" />
                        <text x={destX + 50} y={destY + 30} textAnchor="middle" className="text-[10px] fill-primary-700 dark:fill-primary-300 font-bold">ROOM {room}</text>
                        
                        {/* Background Path */}
                        <path d={pathD} fill="none" stroke="currentColor" strokeWidth="16" className="text-slate-300 dark:text-slate-700" strokeLinecap="round" strokeLinejoin="round" />
                        <path d={pathD} fill="none" stroke="currentColor" strokeWidth="12" className="text-slate-100 dark:text-slate-900" strokeLinecap="round" strokeLinejoin="round" />
                        
                        {/* Animated Path Line */}
                        <path d={pathD} fill="none" stroke="#0ea5e9" strokeWidth="4" strokeDasharray="10 10" strokeLinecap="round" strokeLinejoin="round">
                           <animate attributeName="stroke-dashoffset" from="40" to="0" dur="1s" repeatCount="indefinite" />
                        </path>
                        
                        {/* Blinking Destination Dot */}
                        <circle cx={destX} cy={destY + 30} r="6" fill="#0ea5e9">
                           <animate attributeName="opacity" values="1;0.3;1" dur="1.5s" repeatCount="indefinite" />
                        </circle>
                      </>
                    );
                  })()}
                  <circle cx="100" cy="110" r="6" fill="#f59e0b" />
               </svg>
            </div>
            
            <div className="flex items-center gap-4 w-full">
              <div className="bg-white p-2 rounded-lg shadow-sm border border-slate-200 shrink-0">
                <QrCode className="w-16 h-16 text-slate-900" />
              </div>
              <div className="flex-1 text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
                Scan this QR code with your phone camera to open live 3D directions to Room {ticketData?.roomNumber}.
              </div>
            </div>
          </div>
          
        </div>
      </motion.div>

      <motion.button 
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 0.5 }}
        onClick={resetKiosk}
        className="flex items-center gap-2 text-slate-500 hover:text-slate-700 dark:text-slate-400 dark:hover:text-slate-200 transition-colors font-medium px-8 py-4 rounded-full hover:bg-slate-100 dark:bg-slate-900/50 border border-transparent hover:border-slate-200 dark:hover:border-slate-800"
      >
        <RefreshCcw className="w-4 h-4" /> Done & Return to Welcome Screen
      </motion.button>
    </div>
  );
}
