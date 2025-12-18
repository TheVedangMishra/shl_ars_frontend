"use client";

import React, { useState, useEffect, useRef } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Send, Bot, User, Sparkles, ExternalLink, Download, FileText, ChevronRight } from "lucide-react";

export default function ClientDashboard({ top5: initialTop5 }: { top5?: any[] | null }) {
  const backendVar = (process.env.NEXT_PUBLIC_BACKEND_URL || "http://localhost:8000").replace(/\/$/, "");
  const [messages, setMessages] = useState<{ role: "user" | "assistant"; text: string; ts?: string; results?: any[] }[]>([]);
  const [input, setInput] = useState("");
  const [top5, setTop5] = useState<any[] | null>(initialTop5 ?? null);
  const [analysisError, setAnalysisError] = useState<string | null>(null);
  const [isTyping, setIsTyping] = useState(false);
  const scrollRef = useRef<HTMLDivElement>(null);

  // Auto-scroll to bottom of chat
  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages, isTyping]);

  // Load initial analysis if not provided via SSR
  useEffect(() => {
    if (initialTop5) return;
    (async () => {
      try {
        const res = await fetch(`${backendVar}/api/analysis`);
        const data = await res.json();
        if (!res.ok) {
          setAnalysisError(data?.error || 'Failed to load analysis');
          return;
        }
        setTop5(data.top5 || data.results || []);
      } catch (e: any) {
        setAnalysisError("Backend not connected");
      }
    })();
  }, [initialTop5, backendVar]);

  async function handleSend() {
    if (!input.trim()) return;
    const text = input.trim();
    const t = new Date().toISOString();

    setMessages((m) => [...m, { role: "user", text, ts: t }]);
    setInput("");
    setIsTyping(true);

    try {
      const res = await fetch(`${backendVar}/api/recommend`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ query: text, top_k: 5 }),
      });
      const data = await res.json();

      setIsTyping(false);

      if (!res.ok) throw new Error(data?.detail || 'server-error');

      const results = data.recommended_assessments || data.results || [];

      setMessages((m) => [...m, {
        role: "assistant",
        text: results.length ? `I found ${results.length} relevant assessments for your request.` : "I couldn't find any specific assessments matching that query.",
        ts: new Date().toISOString(),
        results
      }]);

    } catch (e: any) {
      setIsTyping(false);
      setMessages((m) => [...m, { role: "assistant", text: "I'm having trouble connecting to the server. Please ensure the backend is running.", ts: new Date().toISOString() }]);
    }
  }

  return (
    <div className="min-h-screen pt-4 pb-4 px-4 sm:px-6 lg:px-8 flex flex-col items-center justify-center">
      <div className="w-full max-w-[1600px] h-[90vh] grid grid-cols-1 lg:grid-cols-12 gap-6">

        {/* Left Panel: Dataset / Top Picks with Glass Effect */}
        <motion.section
          initial={{ opacity: 0, x: -20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.5 }}
          className="col-span-1 lg:col-span-4 flex flex-col glass-panel rounded-3xl overflow-hidden border border-white/20 dark:border-white/5 bg-white/40 dark:bg-black/40 backdrop-blur-xl shadow-2xl"
        >
          <div className="p-6 border-b border-white/20 dark:border-white/5 bg-white/10 dark:bg-white/5">
            <h2 className="text-2xl font-bold font-heading flex items-center gap-2">
              <Sparkles className="w-5 h-5 text-indigo-500" />
              Featured Assessments
            </h2>
            <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">Top picks from the current catalogue</p>
          </div>

          <div className="flex-1 overflow-y-auto p-4 space-y-3 custom-scrollbar">
            {analysisError ? (
              <div className="p-4 rounded-xl bg-red-50 dark:bg-red-900/20 text-red-600 dark:text-red-400 text-sm border border-red-100 dark:border-red-900/30">
                {analysisError}
              </div>
            ) : !top5 ? (
              <div className="space-y-3">
                {[1, 2, 3].map(i => (
                  <div key={i} className="h-24 rounded-xl bg-slate-200/50 dark:bg-slate-800/50 animate-pulse" />
                ))}
              </div>
            ) : (
              top5.map((item: any, i: number) => (
                <motion.div
                  key={i}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: i * 0.1 }}
                  className="group p-4 rounded-xl bg-white/50 dark:bg-white/5 hover:bg-white/80 dark:hover:bg-white/10 border border-white/20 dark:border-white/5 transition-all duration-300 hover:shadow-lg cursor-pointer"
                >
                  <div className="flex justify-between items-start mb-2">
                    <span className="text-xs font-bold px-2 py-1 rounded-full bg-indigo-100 dark:bg-indigo-900/30 text-indigo-600 dark:text-indigo-400">
                      #{i + 1}
                    </span>
                    <a href={`${backendVar}/api/download`} target="_blank" className="text-slate-400 hover:text-indigo-500 transition-colors">
                      <Download className="w-4 h-4" />
                    </a>
                  </div>
                  <h3 className="font-semibold text-slate-800 dark:text-slate-100 line-clamp-1">{item.assessment_name || item.name}</h3>
                  <p className="text-xs text-slate-500 dark:text-slate-400 mt-1 line-clamp-2">{item.description}</p>
                </motion.div>
              ))
            )}
          </div>
        </motion.section>

        {/* Right Panel: Intelligent Chat */}
        <motion.section
          initial={{ opacity: 0, x: 20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.5, delay: 0.2 }}
          className="col-span-1 lg:col-span-8 flex flex-col glass-panel rounded-3xl overflow-hidden border border-white/20 dark:border-white/5 bg-white/60 dark:bg-black/60 backdrop-blur-2xl shadow-2xl"
        >
          {/* Header */}
          <div className="p-6 border-b border-white/20 dark:border-white/5 flex justify-between items-center bg-white/20 dark:bg-white/5">
            <div>
              <h1 className="text-2xl font-bold font-heading">AI Consultant</h1>
              <p className="text-sm text-slate-500 dark:text-slate-400">Describe your ideal candidate profile</p>
            </div>
            <div className="px-3 py-1 rounded-full bg-green-100 dark:bg-green-900/30 text-green-700 dark:text-green-400 text-xs font-medium flex items-center gap-2">
              <span className="w-2 h-2 rounded-full bg-green-500 animate-pulse" />
              System Active
            </div>
          </div>

          {/* Chat Area */}
          <div className="flex-1 overflow-y-auto p-6 space-y-6 custom-scrollbar scroll-smooth" ref={scrollRef}>
            {messages.length === 0 && (
              <div className="h-full flex flex-col items-center justify-center text-center opacity-50">
                <Sparkles className="w-16 h-16 text-indigo-300 mb-4" />
                <p className="text-lg font-medium">Ready to help you hire.</p>
                <p className="text-sm">Try "Looking for a Python Developer with React skills"</p>
              </div>
            )}

            <AnimatePresence>
              {messages.map((m, i) => (
                <motion.div
                  key={i}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  className={`flex ${m.role === 'user' ? 'justify-end' : 'justify-start'}`}
                >
                  <div className={`flex gap-4 max-w-[85%] ${m.role === 'user' ? 'flex-row-reverse' : 'flex-row'}`}>
                    <div className={`w-10 h-10 rounded-full flex items-center justify-center shrink-0 ${m.role === 'user' ? 'bg-indigo-600 text-white' : 'bg-emerald-600 text-white shadow-lg'}`}>
                      {m.role === 'user' ? <User className="w-5 h-5" /> : <Bot className="w-5 h-5" />}
                    </div>

                    <div className="space-y-2">
                      <div className={`p-4 rounded-2xl shadow-sm ${m.role === 'user' ? 'bg-indigo-600 text-white rounded-br-none' : 'bg-white dark:bg-slate-800 border border-slate-100 dark:border-slate-700 rounded-bl-none'}`}>
                        <p className={`text-sm leading-relaxed ${m.role === 'user' ? 'text-white' : 'text-slate-700 dark:text-slate-200'}`}>{m.text}</p>
                      </div>

                      {/* Results Cards */}
                      {m.results && (
                        <>
                          <div className="grid grid-cols-1 md:grid-cols-2 gap-3 mt-3">
                            {m.results.map((res: any, idx: number) => (
                              <motion.div
                                key={idx}
                                initial={{ opacity: 0, scale: 0.95 }}
                                animate={{ opacity: 1, scale: 1 }}
                                transition={{ delay: idx * 0.1 }}
                                className="p-4 rounded-xl bg-white/80 dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700 hover:border-indigo-500/50 hover:shadow-md transition-all group"
                              >
                                <div className="flex justify-between items-start">
                                  <h4 className="font-semibold text-slate-800 dark:text-slate-100 text-sm line-clamp-1" title={res.assessment_name}>{res.assessment_name}</h4>
                                  <ExternalLink className="w-3 h-3 text-slate-400 group-hover:text-indigo-500" />
                                </div>
                                <div className="mt-2 flex flex-wrap gap-2">
                                  <span className="px-2 py-0.5 rounded text-[10px] uppercase font-bold tracking-wider bg-slate-100 dark:bg-slate-700 text-slate-500 dark:text-slate-400">
                                    {res.test_type || "Test"}
                                  </span>
                                  {res.duration && (
                                    <span className="px-2 py-0.5 rounded text-[10px] bg-slate-100 dark:bg-slate-700 text-slate-500 dark:text-slate-400">
                                      {res.duration}
                                    </span>
                                  )}
                                </div>
                                <p className="text-xs text-slate-500 dark:text-slate-400 mt-2 line-clamp-2">
                                  {res.description}
                                </p>
                                <a
                                  href={res.url || '#'}
                                  target="_blank"
                                  rel="noreferrer"
                                  className="mt-3 block w-full text-center py-1.5 rounded-lg bg-indigo-50 dark:bg-indigo-900/20 text-indigo-600 dark:text-indigo-400 text-xs font-semibold hover:bg-indigo-100 dark:hover:bg-indigo-900/40 transition-colors"
                                >
                                  View Details
                                </a>
                              </motion.div>
                            ))}
                          </div>
                          {m.results && m.results.length > 0 && (
                            <div className="mt-3 flex justify-end">
                              <button
                                onClick={() => {
                                  const headers = ['Assessment Name', 'Type', 'Duration', 'Description', 'URL'];
                                  const rows = m.results?.map((r: any) => [
                                    `"${(r.assessment_name || '').replace(/"/g, '""')}"`,
                                    `"${(r.test_type || '').replace(/"/g, '""')}"`,
                                    `"${(r.duration || '').replace(/"/g, '""')}"`,
                                    `"${(r.description || '').replace(/"/g, '""')}"`,
                                    `"${(r.url || '').replace(/"/g, '""')}"`
                                  ]);
                                  if (!rows) return;
                                  const csvContent = [headers.join(','), ...rows.map((r: any[]) => r.join(','))].join('\n');
                                  const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
                                  const url = URL.createObjectURL(blob);
                                  const link = document.createElement('a');
                                  link.setAttribute('href', url);
                                  link.setAttribute('download', `shl_recommendations_${new Date().toISOString().slice(0, 10)}.csv`);
                                  link.style.visibility = 'hidden';
                                  document.body.appendChild(link);
                                  link.click();
                                  document.body.removeChild(link);
                                }}
                                className="flex items-center gap-2 px-3 py-1.5 text-xs font-medium text-emerald-600 bg-emerald-50 hover:bg-emerald-100 rounded-lg transition-colors border border-emerald-200"
                              >
                                <Download className="w-3 h-3" />
                                Export CSV
                              </button>
                            </div>
                          )}
                        </>
                      )}

                      <div className="text-[10px] text-slate-400 opacity-70 px-1">
                        {new Date(m.ts!).toLocaleTimeString()}
                      </div>
                    </div>
                  </div>
                </motion.div>
              ))}

              {isTyping && (
                <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="flex justify-start">
                  <div className="flex gap-4">
                    <div className="w-10 h-10 rounded-full bg-emerald-600 text-white flex items-center justify-center shrink-0">
                      <Bot className="w-5 h-5" />
                    </div>
                    <div className="bg-white dark:bg-slate-800 p-4 rounded-2xl rounded-bl-none border border-slate-100 dark:border-slate-700 flex items-center gap-1">
                      <span className="w-2 h-2 rounded-full bg-slate-400 animate-bounce" />
                      <span className="w-2 h-2 rounded-full bg-slate-400 animate-bounce delay-100" />
                      <span className="w-2 h-2 rounded-full bg-slate-400 animate-bounce delay-200" />
                    </div>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>

          {/* Input Area */}
          <div className="p-4 bg-white/40 dark:bg-black/20 border-t border-white/20 dark:border-white/5">
            <div className="relative flex items-center gap-2 max-w-4xl mx-auto">
              <input
                value={input}
                onChange={(e) => setInput(e.target.value)}
                onKeyDown={(e) => e.key === "Enter" && handleSend()}
                placeholder="Ex: Senior Data Scientist with Python and NLP expertise..."
                className="w-full pl-5 pr-14 py-4 rounded-2xl bg-white dark:bg-slate-900 border-0 shadow-lg ring-1 ring-slate-200 dark:ring-slate-800 focus:ring-2 focus:ring-indigo-500 focus:outline-none transition-all placeholder:text-slate-400"
              />
              <button
                onClick={handleSend}
                disabled={!input.trim()}
                className="absolute right-2 p-2.5 rounded-xl bg-indigo-600 text-white hover:bg-indigo-700 disabled:opacity-50 disabled:cursor-not-allowed transition-all shadow-md hover:shadow-lg active:scale-95"
              >
                <Send className="w-5 h-5" />
              </button>
            </div>
            <p className="text-center text-xs text-slate-400 mt-3">
              AI-powered search. Results may vary based on description clarity.
            </p>
          </div>
        </motion.section>
      </div >
    </div >
  );
}
