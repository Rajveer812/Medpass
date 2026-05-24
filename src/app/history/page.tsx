"use client";

import { useState, useRef, useCallback } from "react";
import Webcam from "react-webcam";
import { motion } from "framer-motion";
import { Camera, Upload, ArrowRight, Loader2, FileText, CheckCircle2, SkipForward } from "lucide-react";
import { useRouter } from "next/navigation";

export default function HistoryPage() {
  const router = useRouter();
  const webcamRef = useRef<Webcam>(null);
  
  const [imageSrc, setImageSrc] = useState<string | null>(null);
  const [isProcessing, setIsProcessing] = useState(false);
  const [scanComplete, setScanComplete] = useState(false);
  const [summary, setSummary] = useState<string | null>(null);

  const capture = useCallback(() => {
    if (webcamRef.current) {
      const src = webcamRef.current.getScreenshot();
      setImageSrc(src);
    }
  }, [webcamRef]);

  const retake = () => {
    setImageSrc(null);
    setScanComplete(false);
    setSummary(null);
  };

  const skip = () => {
    router.push("/triage");
  };

  const processImage = async (base64: string) => {
    setIsProcessing(true);
    try {
      const response = await fetch('/api/ocr-history', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ imageBase64: base64 }),
      });
      const data = await response.json();
      
      if (data.success) {
        setSummary(data.data.summary);
        
        // Save to session
        const patientData = JSON.parse(sessionStorage.getItem('medpass_patient') || "{}");
        sessionStorage.setItem('medpass_patient', JSON.stringify({
          ...patientData,
          medicalHistorySummary: data.data.summary
        }));
        
        setScanComplete(true);
      } else {
        alert("Failed to extract details. Please try again or skip.");
        retake();
      }
    } catch (error) {
      console.error("Error processing document", error);
      alert("Error connecting to server.");
      retake();
    } finally {
      setIsProcessing(false);
    }
  };

  const handleConfirm = () => {
    if (imageSrc && !scanComplete) processImage(imageSrc);
    else if (scanComplete) router.push("/triage");
  };

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setImageSrc(reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  return (
    <div className="flex flex-col items-center justify-center w-full max-w-4xl gap-8">
      <motion.div 
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        className="text-center space-y-4"
      >
        <div className="mx-auto w-16 h-16 bg-blue-100 dark:bg-blue-900/30 text-blue-600 dark:text-blue-400 rounded-full flex items-center justify-center mb-4">
          <FileText className="w-8 h-8" />
        </div>
        <h1 className="text-4xl font-bold text-slate-900 dark:text-white">Past Medical Records</h1>
        <p className="text-slate-600 dark:text-slate-400 text-lg">
          Do you have an old prescription or discharge summary? Scan it to provide context to your doctor.
        </p>
      </motion.div>

      {/* Prominent Top Skip Button */}
      {!scanComplete && (
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="w-full max-w-2xl flex justify-end px-4 -mb-4 z-10">
          <button 
            onClick={skip}
            className="flex items-center gap-2 bg-slate-200 hover:bg-slate-300 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-900 dark:text-white px-6 py-3 rounded-full font-bold transition-all shadow-lg border-2 border-slate-300 dark:border-slate-600"
          >
            Skip - I don't have records
            <SkipForward className="w-5 h-5" />
          </button>
        </motion.div>
      )}

      <motion.div 
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ delay: 0.1 }}
        className="glass-card w-full p-8 flex flex-col items-center gap-6"
      >
        {scanComplete ? (
          <div className="flex flex-col items-center justify-center py-8 space-y-6 text-center max-w-2xl">
            <motion.div 
              initial={{ scale: 0 }}
              animate={{ scale: 1 }}
              transition={{ type: "spring", stiffness: 200, damping: 10 }}
            >
              <CheckCircle2 className="w-20 h-20 text-teal-500" />
            </motion.div>
            <h2 className="text-2xl font-bold text-slate-800 dark:text-slate-100">Document Processed</h2>
            
            <div className="bg-slate-50 dark:bg-slate-800/50 p-6 rounded-xl border border-slate-200 dark:border-slate-700 text-left w-full relative">
               <div className="absolute top-0 right-0 -mt-3 -mr-3 bg-primary-500 text-white text-xs px-3 py-1 rounded-full font-semibold shadow-sm">AI Summary</div>
               <p className="text-slate-700 dark:text-slate-300 italic">"{summary}"</p>
            </div>

            <button 
              onClick={() => router.push("/triage")}
              className="flex items-center justify-center gap-2 bg-primary-600 hover:bg-primary-500 text-white px-8 py-4 rounded-xl font-medium transition-all shadow-lg hover:-translate-y-1 w-full sm:w-auto"
            >
              Proceed to Triage
              <ArrowRight className="w-5 h-5" />
            </button>
          </div>
        ) : (
          <>
            <div className="relative w-full max-w-2xl aspect-[4/3] bg-slate-900 rounded-2xl overflow-hidden shadow-inner border-4 border-slate-200 dark:border-slate-800">
              {!imageSrc ? (
                <>
                  <Webcam
                    audio={false}
                    ref={webcamRef}
                    screenshotFormat="image/jpeg"
                    className="w-full h-full object-cover"
                    videoConstraints={{ facingMode: "environment" }}
                  />
                  <div className="absolute inset-0 pointer-events-none border-2 border-white/20 m-8 rounded-xl border-dashed"></div>
                  <div className="absolute bottom-4 left-0 right-0 flex justify-center opacity-70">
                    <span className="bg-black/50 text-white px-4 py-1 rounded-full text-sm">Align document within frame</span>
                  </div>
                </>
              ) : (
                <img src={imageSrc} alt="Captured Doc" className="w-full h-full object-contain bg-black" />
              )}
              
              {isProcessing && (
                <div className="absolute inset-0 bg-slate-900/80 backdrop-blur-sm flex flex-col items-center justify-center z-10">
                  <Loader2 className="w-12 h-12 text-primary-500 animate-spin mb-4" />
                  <p className="text-white font-medium text-lg">Extracting Data with Vision AI...</p>
                </div>
              )}
            </div>

            <div className="flex flex-col sm:flex-row gap-4 w-full justify-center mt-4 flex-wrap">
              {!imageSrc ? (
                <>
                  {/* Skip button moved to top of page */}
                  <button 
                    onClick={capture}
                    className="flex-1 max-w-[200px] flex items-center justify-center gap-2 bg-primary-600 hover:bg-primary-500 text-white px-6 py-3 rounded-xl font-medium transition-all shadow-lg hover:-translate-y-1"
                  >
                    <Camera className="w-5 h-5" />
                    Scan Document
                  </button>
                  <label className="flex-1 max-w-[200px] flex items-center justify-center gap-2 bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-800 dark:text-slate-200 px-6 py-3 rounded-xl font-medium transition-all cursor-pointer shadow-sm hover:-translate-y-1">
                    <Upload className="w-5 h-5" />
                    Upload File
                    <input type="file" accept="image/*" className="hidden" onChange={handleFileUpload} />
                  </label>
                </>
              ) : (
                <>
                  <button 
                    onClick={retake}
                    disabled={isProcessing}
                    className="flex-1 max-w-[200px] flex items-center justify-center gap-2 bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-800 dark:text-slate-200 px-6 py-4 rounded-xl font-medium transition-all shadow-sm disabled:opacity-50"
                  >
                    Retake
                  </button>
                  <button 
                    onClick={handleConfirm}
                    disabled={isProcessing}
                    className="flex-1 max-w-[200px] flex items-center justify-center gap-2 bg-primary-600 hover:bg-primary-500 text-white px-6 py-4 rounded-xl font-medium transition-all shadow-lg disabled:opacity-50 hover:-translate-y-1"
                  >
                    Analyze Record
                    <ArrowRight className="w-5 h-5" />
                  </button>
                </>
              )}
            </div>
          </>
        )}
      </motion.div>
    </div>
  );
}
