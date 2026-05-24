"use client";

import { useState, useRef, useCallback } from "react";
import Webcam from "react-webcam";
import { motion } from "framer-motion";
import { Camera, Upload, ArrowRight, Loader2, CheckCircle2 } from "lucide-react";
import { useRouter } from "next/navigation";

export default function ScanPage() {
  const router = useRouter();
  const webcamRef = useRef<Webcam>(null);
  
  const [isCapturing, setIsCapturing] = useState(false);
  const [imageSrc, setImageSrc] = useState<string | null>(null);
  const [isProcessing, setIsProcessing] = useState(false);
  const [scanComplete, setScanComplete] = useState(false);
  const [extractedData, setExtractedData] = useState<any>(null);

  const capture = useCallback(() => {
    if (webcamRef.current) {
      const imageSrc = webcamRef.current.getScreenshot();
      setImageSrc(imageSrc);
    }
  }, [webcamRef]);

  const retake = () => {
    setImageSrc(null);
    setScanComplete(false);
    setExtractedData(null);
  };

  const processImage = async (base64: string) => {
    setIsProcessing(true);
    try {
      const response = await fetch('/api/ocr', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ imageBase64: base64 }),
      });
      const data = await response.json();
      
      if (data.success) {
        setExtractedData(data.data);
        sessionStorage.setItem('medpass_patient', JSON.stringify(data.data));
        setScanComplete(true);
        setTimeout(() => {
          router.push('/verify');
        }, 2000);
      } else {
        alert("Failed to extract details from ID. Please try again.");
        retake();
      }
    } catch (error) {
      console.error("Error processing image", error);
      alert("Error connecting to server. Please try again.");
      retake();
    } finally {
      setIsProcessing(false);
    }
  };

  const handleConfirm = () => {
    if (imageSrc) processImage(imageSrc);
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
        <h1 className="text-4xl font-bold text-slate-900 dark:text-white">Scan Your ID</h1>
        <p className="text-slate-600 dark:text-slate-400 text-lg">
          Please place your Aadhaar or Gov ID in front of the camera or upload a clear photo.
        </p>
      </motion.div>

      <motion.div 
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ delay: 0.1 }}
        className="glass-card w-full p-8 flex flex-col items-center gap-6"
      >
        {scanComplete ? (
          <div className="flex flex-col items-center justify-center py-12 space-y-4 text-center">
            <motion.div 
              initial={{ scale: 0 }}
              animate={{ scale: 1 }}
              transition={{ type: "spring", stiffness: 200, damping: 10 }}
            >
              <CheckCircle2 className="w-24 h-24 text-teal-500" />
            </motion.div>
            <h2 className="text-3xl font-bold text-slate-800 dark:text-slate-100">ID Verified Successfully</h2>
            <p className="text-lg text-slate-600 dark:text-slate-400">
              Welcome, <span className="font-semibold text-primary-600 dark:text-primary-400">{extractedData?.name}</span>.
            </p>
            <p className="text-slate-500 text-sm">Proceeding to next step...</p>
          </div>
        ) : (
          <>
            <div className="relative w-full max-w-2xl aspect-video bg-slate-900 rounded-2xl overflow-hidden shadow-inner border-4 border-slate-200 dark:border-slate-800">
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
                    <span className="bg-black/50 text-white px-4 py-1 rounded-full text-sm">Align ID within frame</span>
                  </div>
                </>
              ) : (
                <img src={imageSrc} alt="Captured ID" className="w-full h-full object-cover" />
              )}
              
              {isProcessing && (
                <div className="absolute inset-0 bg-slate-900/80 backdrop-blur-sm flex flex-col items-center justify-center z-10">
                  <Loader2 className="w-12 h-12 text-primary-500 animate-spin mb-4" />
                  <p className="text-white font-medium text-lg">Extracting Details with Vision API...</p>
                </div>
              )}
            </div>

            <div className="flex flex-col sm:flex-row gap-4 w-full justify-center mt-4">
              {!imageSrc ? (
                <>
                  <button 
                    onClick={capture}
                    className="flex-1 max-w-[200px] flex items-center justify-center gap-2 bg-primary-600 hover:bg-primary-500 text-white px-6 py-4 rounded-xl font-medium transition-all shadow-lg hover:-translate-y-1"
                  >
                    <Camera className="w-5 h-5" />
                    Capture Photo
                  </button>
                  <label className="flex-1 max-w-[200px] flex items-center justify-center gap-2 bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-800 dark:text-slate-200 px-6 py-4 rounded-xl font-medium transition-all cursor-pointer shadow-sm hover:-translate-y-1">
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
                    className="flex-1 max-w-[200px] flex items-center justify-center gap-2 bg-primary-600 hover:bg-primary-500 text-white px-6 py-4 rounded-xl font-medium transition-all shadow-lg disabled:opacity-50"
                  >
                    Confirm & Proceed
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
