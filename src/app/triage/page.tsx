"use client";

import { useState, useEffect, useRef } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Send, Mic, Loader2, Bot, User, Activity, CheckCircle } from "lucide-react";
import { useRouter } from "next/navigation";

type Message = {
  role: "user" | "assistant";
  content: string;
};

export default function TriagePage() {
  const router = useRouter();
  const [messages, setMessages] = useState<Message[]>([
    { role: "assistant", content: "Hello! I am the MedPass Triage Assistant. Could you please describe your primary symptom or reason for visiting today?" }
  ]);
  const [input, setInput] = useState("");
  const [isTyping, setIsTyping] = useState(false);
  const [isRecording, setIsRecording] = useState(false);
  const [isFinished, setIsFinished] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  
  // MediaRecorder refs
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const audioChunksRef = useRef<Blob[]>([]);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, isTyping]);

  const handleSend = async (text: string) => {
    if (!text.trim() || isFinished) return;

    const userMessage: Message = { role: "user", content: text };
    const newMessages = [...messages, userMessage];
    setMessages(newMessages);
    setInput("");
    setIsTyping(true);

    try {
      const res = await fetch("/api/triage", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ messages: newMessages }),
      });
      const data = await res.json();

      if (data.isFinal) {
        // Parse the JSON output
        try {
          // Sometimes Gemini wraps in ```json ... ``` despite instructions. Clean it.
          const cleanJson = data.content.replace(/```json/g, '').replace(/```/g, '').trim();
          const parsedTicket = JSON.parse(cleanJson);
          
          setIsFinished(true);
          
          // Save ticket to session storage
          const currentData = JSON.parse(sessionStorage.getItem("medpass_patient") || "{}");
          sessionStorage.setItem("medpass_patient", JSON.stringify({
            ...currentData,
            triage: parsedTicket
          }));

          setMessages(prev => [...prev, { 
            role: "assistant", 
            content: "Thank you. I have recorded your symptoms. We will now proceed to check your insurance status." 
          }]);

          setTimeout(() => {
            router.push("/insurance");
          }, 3000);

        } catch (e) {
          console.error("Failed to parse Gemini JSON output", e, data.content);
          setMessages(prev => [...prev, { role: "assistant", content: "I encountered an error processing your triage. Please try again or ask the receptionist." }]);
        }
      } else {
        setMessages(prev => [...prev, { role: "assistant", content: data.content }]);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setIsTyping(false);
    }
  };

  const toggleRecording = async () => {
    if (isRecording) {
      mediaRecorderRef.current?.stop();
      setIsRecording(false);
    } else {
      try {
        const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
        const mediaRecorder = new MediaRecorder(stream);
        mediaRecorderRef.current = mediaRecorder;
        audioChunksRef.current = [];

        mediaRecorder.ondataavailable = (e) => {
          if (e.data.size > 0) audioChunksRef.current.push(e.data);
        };

        mediaRecorder.onstop = async () => {
          const audioBlob = new Blob(audioChunksRef.current, { type: 'audio/webm' });
          const reader = new FileReader();
          reader.readAsDataURL(audioBlob);
          reader.onloadend = async () => {
            const base64AudioMessage = reader.result;
            setIsTyping(true); // show loader
            const res = await fetch('/api/speech', {
              method: 'POST',
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify({ audioBase64: base64AudioMessage })
            });
            const data = await res.json();
            setIsTyping(false);
            if (data.success && data.text) {
              handleSend(data.text);
            }
          };
        };

        mediaRecorder.start();
        setIsRecording(true);
      } catch (err) {
        console.error("Microphone access denied", err);
        alert("Microphone access is required to use voice input.");
      }
    }
  };

  return (
    <div className="flex flex-col items-center justify-center w-full max-w-4xl h-[85vh] gap-4">
      <div className="flex items-center gap-3 bg-white/50 dark:bg-slate-900/50 backdrop-blur-md px-6 py-3 rounded-full border border-primary-200 dark:border-primary-900/50 shadow-sm">
        <Activity className="w-6 h-6 text-primary-500" />
        <span className="text-lg font-bold tracking-wide text-primary-700 dark:text-primary-300">
          AI Triage Assistant
        </span>
      </div>

      <div className="flex-1 w-full glass-card overflow-hidden flex flex-col relative">
        {/* Chat Area */}
        <div className="flex-1 overflow-y-auto p-6 space-y-6">
          <AnimatePresence>
            {messages.map((msg, i) => (
              <motion.div
                key={i}
                initial={{ opacity: 0, y: 10, scale: 0.95 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                className={`flex gap-4 ${msg.role === "user" ? "justify-end" : "justify-start"}`}
              >
                {msg.role === "assistant" && (
                  <div className="w-10 h-10 rounded-full bg-primary-100 dark:bg-primary-900/50 flex items-center justify-center shrink-0">
                    <Bot className="w-6 h-6 text-primary-600 dark:text-primary-400" />
                  </div>
                )}
                <div className={`px-5 py-4 rounded-2xl max-w-[80%] text-[15px] leading-relaxed shadow-sm ${
                  msg.role === "user" 
                    ? "bg-primary-600 text-white rounded-tr-sm" 
                    : "bg-white dark:bg-slate-800 text-slate-800 dark:text-slate-200 border border-slate-100 dark:border-slate-700 rounded-tl-sm"
                }`}>
                  {msg.content}
                </div>
                {msg.role === "user" && (
                  <div className="w-10 h-10 rounded-full bg-slate-200 dark:bg-slate-700 flex items-center justify-center shrink-0">
                    <User className="w-6 h-6 text-slate-600 dark:text-slate-300" />
                  </div>
                )}
              </motion.div>
            ))}
          </AnimatePresence>

          {isTyping && (
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="flex gap-4">
              <div className="w-10 h-10 rounded-full bg-primary-100 dark:bg-primary-900/50 flex items-center justify-center shrink-0">
                <Loader2 className="w-6 h-6 text-primary-600 dark:text-primary-400 animate-spin" />
              </div>
              <div className="px-5 py-4 rounded-2xl bg-white dark:bg-slate-800 border border-slate-100 dark:border-slate-700 rounded-tl-sm flex items-center gap-2">
                <span className="w-2 h-2 bg-primary-400 rounded-full animate-bounce"></span>
                <span className="w-2 h-2 bg-primary-400 rounded-full animate-bounce delay-100"></span>
                <span className="w-2 h-2 bg-primary-400 rounded-full animate-bounce delay-200"></span>
              </div>
            </motion.div>
          )}
          
          {isFinished && (
            <motion.div initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }} className="flex justify-center my-6">
              <div className="bg-green-100 dark:bg-green-900/30 text-green-700 dark:text-green-400 px-6 py-3 rounded-full flex items-center gap-2 border border-green-200 dark:border-green-800 shadow-sm">
                <CheckCircle className="w-5 h-5" />
                <span className="font-medium">Triage Complete. Proceeding...</span>
              </div>
            </motion.div>
          )}
          <div ref={messagesEndRef} />
        </div>

        {/* Input Area */}
        <div className="p-4 bg-white/50 dark:bg-slate-900/50 backdrop-blur-md border-t border-slate-200/50 dark:border-slate-700/50">
          <form 
            onSubmit={(e) => { e.preventDefault(); handleSend(input); }}
            className="relative flex items-center gap-3"
          >
            <button
              type="button"
              onClick={toggleRecording}
              disabled={isFinished || isTyping}
              className={`p-4 rounded-full transition-all shadow-sm flex items-center justify-center shrink-0 ${
                isRecording 
                  ? "bg-red-500 text-white animate-pulse" 
                  : "bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700"
              }`}
            >
              <Mic className="w-6 h-6" />
            </button>
            
            <input
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              disabled={isFinished || isTyping || isRecording}
              placeholder={isRecording ? "Listening..." : "Type your symptoms here..."}
              className="flex-1 bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 rounded-full px-6 py-4 focus:ring-2 focus:ring-primary-500 outline-none text-slate-800 dark:text-white shadow-inner disabled:opacity-50"
            />
            
            <button
              type="submit"
              disabled={!input.trim() || isFinished || isTyping}
              className="p-4 rounded-full bg-primary-600 hover:bg-primary-500 text-white transition-all shadow-md disabled:opacity-50 flex items-center justify-center shrink-0 hover:-translate-y-0.5"
            >
              <Send className="w-6 h-6" />
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}
