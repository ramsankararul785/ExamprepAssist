import React, { useState, useRef, useEffect } from "react";
import { DoubtMessage } from "../types";
import { MessageSquare, Send, BookOpen, User, HelpCircle, Loader2, RefreshCw, Trash2, ArrowUpRight } from "lucide-react";
import { renderMarkdown } from "./NotesSummarizer";

// Offline FAQ Repository
const OFFLINE_FAQs = {
  "Python Programming": [
    {
      question: "What is the difference between list and tuple in Python?",
      answer: "**Lists** are mutable, which means you can edit, add, or delete elements after creation. They are written with square brackets `[]`. \n\n**Tuples** are immutable, which means once they are created, their contents cannot be changed. They are written with parentheses `()` and are generally faster and safer for write-protected data."
    },
    {
      question: "What does __init__ do in Python classes?",
      answer: "The `__init__` method is the constructor for a Python class. It is automatically triggered when a new object or instance of the class is created. It allows the class to initialize its local attributes (e.g., `self.name = name`)."
    },
    {
      question: "What is list comprehension in Python?",
      answer: "List comprehension is a highly concise, elegant syntactic way to instantiate lists from existing collections or iterables. E.g., `[x**2 for x in range(10) if x % 2 == 0]` evaluates to squares of even numbers from 0 to 9."
    }
  ],
  "Database Systems (DBMS)": [
    {
      question: "What is a primary key vs. foreign key?",
      answer: "- A **Primary Key** is a designated column (or composite set of columns) that uniquely identifies each distinct row in a table. It cannot contain NULL values and must enforce unique constraints. \n- A **Foreign Key** is a column in one database table that references the Primary Key in another table, creating a relational link and enforcing referential integrity bounds."
    },
    {
      question: "What are ACID properties in DBMS?",
      answer: "ACID stands for:\n* **Atomicity**: The entire transaction completes successfully or none of it is applied ('all or nothing').\n* **Consistency**: A transaction takes the database from one valid schema state to another valid schema state.\n* **Isolation**: Concurrent execution of transactions leaves the database in the exact same state as if executed sequentially.\n* **Durability**: Once a transaction completes and commits, its changes survive system crashes or power failures."
    }
  ],
  "Operating Systems": [
    {
      question: "What is Virtual Memory?",
      answer: "Virtual memory is a memory management abstraction layer that maps application virtual addresses to physical RAM addresses. It allows executing programs to run even when RAM is heavily constrained, by swapping pages between physical memory and backing disk storage dynamically."
    },
    {
      question: "What is the difference between a process and a thread?",
      answer: "- A **Process** is a fully independent executing program allocated with its own discrete address space and operating system resources (e.g., handles, file systems).\n- A **Thread** is a lightweight scheduled execution thread under a parent process. Multiple threads share memory address spaces and sockets, making communication extremely rapid but requiring precise thread synchronization lock safety."
    }
  ]
};

export default function DoubtSolver() {
  const [messages, setMessages] = useState<DoubtMessage[]>(() => {
    const saved = localStorage.getItem("exam_prep_doubt_chat");
    return saved ? JSON.parse(saved) : [];
  });
  const [input, setInput] = useState("");
  const [subject, setSubject] = useState("Python Programming");
  const [loading, setLoading] = useState(false);
  const [activeFaqDomain, setActiveFaqDomain] = useState<keyof typeof OFFLINE_FAQs>("Python Programming");
  const [expandedFaqIndex, setExpandedFaqIndex] = useState<number | null>(null);

  const messagesEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    localStorage.setItem("exam_prep_doubt_chat", JSON.stringify(messages));
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  const handleSendMessage = async (customQuery?: string) => {
    const textToSend = (customQuery || input).trim();
    if (!textToSend) return;

    if (!customQuery) {
      setInput("");
    }

    const newUserMessage: DoubtMessage = {
      id: Date.now().toString(),
      role: "user",
      text: textToSend,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    };

    setMessages((prev) => [...prev, newUserMessage]);
    setLoading(true);

    try {
      // Gather previous conversation history for context
      const chatHistoryForApi = messages.map(m => ({
        role: m.role,
        parts: [{ text: m.text }]
      }));

      const response = await fetch("/api/ai/doubt", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          prompt: textToSend,
          subject: subject,
          history: chatHistoryForApi
        })
      });

      if (!response.ok) {
        throw new Error("Could not reach tutor AI engine.");
      }

      const data = await response.json();
      
      const newAiMessage: DoubtMessage = {
        id: (Date.now() + 1).toString(),
        role: "model",
        text: data.answer || "I parsed your doubt but encountered an empty response. Try phrasing it slightly differently!",
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
      };

      setMessages((prev) => [...prev, newAiMessage]);
    } catch (err: any) {
      console.error(err);
      
      // Simulating a helpful local response fallback
      const fallbackMsg: DoubtMessage = {
        id: (Date.now() + 1).toString(),
        role: "model",
        text: `### 📚 Offline Study Help
I'm currently running in local backup mode because I couldn't reach the AI server. 

Here is what you can do:
1. Double check that your AI Studio configuration in the sidebar is correct.
2. Select one of the pre-vetted **Subject FAQs** on the right to learn core principles instantly!
3. Check your connection and try resubmitting your query.`,
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
      };
      setMessages((prev) => [...prev, fallbackMsg]);
    } finally {
      setLoading(false);
    }
  };

  const handleClearChat = () => {
    setMessages([]);
    localStorage.removeItem("exam_prep_doubt_chat");
  };

  const handleUseFaq = (faqQuestion: string) => {
    setInput(faqQuestion);
    // Auto-scroll or focus input
  };

  const handleAskFaqDirectly = (faqQuestion: string) => {
    handleSendMessage(faqQuestion);
  };

  return (
    <div className="space-y-8 font-sans">
      <div className="page-header">
        <h1 className="text-3xl font-heading font-bold text-slate-100 flex items-center gap-2">
          <MessageSquare className="text-emerald-400" />
          AI Doubt Solver
        </h1>
        <p className="text-slate-400 text-sm">
          Discuss technical questions with an expert tutor or review pre-vetted curriculum questions offline.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Chat Solver Left Panel */}
        <div className="lg:col-span-8 flex flex-col h-[600px] bg-slate-900/40 border border-slate-850 rounded-xl overflow-hidden shadow-md">
          {/* Header Controls */}
          <div className="bg-slate-950 p-4 border-b border-slate-850 flex items-center justify-between">
            <div className="flex items-center gap-3">
              <span className="w-2.5 h-2.5 rounded-full bg-emerald-500 animate-pulse"></span>
              <div>
                <h3 className="text-sm font-semibold text-slate-200">Active Study Session</h3>
                <p className="text-[10px] text-slate-500">Academic AI Copilot active</p>
              </div>
            </div>

            <div className="flex items-center gap-3">
              <select
                value={subject}
                onChange={(e) => setSubject(e.target.value)}
                className="bg-slate-900 border border-slate-800 text-xs text-slate-300 rounded px-2 py-1 focus:outline-none focus:border-indigo-500"
              >
                <option value="Python Programming">Python Focus</option>
                <option value="Database Systems (DBMS)">DBMS Focus</option>
                <option value="Operating Systems">OS Focus</option>
                <option value="General Science">General Science</option>
              </select>

              {messages.length > 0 && (
                <button
                  onClick={handleClearChat}
                  className="p-1 text-slate-500 hover:text-red-400 hover:bg-red-500/10 rounded transition-colors"
                  title="Clear Chat Logs"
                >
                  <Trash2 size={14} />
                </button>
              )}
            </div>
          </div>

          {/* Messages Wrapper */}
          <div className="flex-1 overflow-y-auto p-4 space-y-4 bg-slate-950/25">
            {messages.length === 0 ? (
              <div className="h-full flex flex-col items-center justify-center text-center p-8 text-slate-500 space-y-3">
                <div className="p-4 rounded-full bg-slate-900 border border-slate-850 text-slate-700">
                  <MessageSquare size={36} />
                </div>
                <div className="space-y-1">
                  <p className="text-sm font-semibold text-slate-400">Ask the Tutor Anything</p>
                  <p className="text-xs text-slate-500 max-w-sm leading-relaxed">
                    Type a math proof, programming algorithm, SQL join problem, or OS architectural doubt below. The tutor organizes explanations with code logs and study tips.
                  </p>
                </div>
              </div>
            ) : (
              <div className="space-y-4">
                {messages.map((m) => {
                  const isUser = m.role === "user";
                  return (
                    <div
                      key={m.id}
                      className={`flex gap-3 max-w-[85%] ${isUser ? "ml-auto flex-row-reverse" : "mr-auto"}`}
                    >
                      <div className={`w-8 h-8 rounded-lg shrink-0 flex items-center justify-center text-xs font-bold border ${
                        isUser 
                          ? "bg-emerald-500/10 border-emerald-500/20 text-emerald-400" 
                          : "bg-indigo-500/10 border-indigo-500/20 text-indigo-400"
                      }`}>
                        {isUser ? <User size={14} /> : <BookOpen size={14} />}
                      </div>

                      <div className={`p-4 rounded-xl shadow-sm text-sm border space-y-1 ${
                        isUser 
                          ? "bg-emerald-950/20 border-emerald-500/15 text-slate-200" 
                          : "bg-slate-900/60 border-slate-850 text-slate-300"
                      }`}>
                        <div className="markdown-body leading-relaxed text-left font-sans">
                          {isUser ? m.text : renderMarkdown(m.text)}
                        </div>
                        <span className="block text-[9px] text-slate-600 text-right font-mono mt-1">
                          {m.timestamp}
                        </span>
                      </div>
                    </div>
                  );
                })}

                {loading && (
                  <div className="flex gap-3 max-w-[80%] mr-auto items-center">
                    <div className="w-8 h-8 rounded-lg bg-indigo-500/10 border border-indigo-500/20 text-indigo-400 flex items-center justify-center text-xs">
                      <Loader2 className="animate-spin" size={14} />
                    </div>
                    <span className="text-xs text-slate-500 italic animate-pulse">Tutor is analyzing your problem and composing guidance...</span>
                  </div>
                )}
                <div ref={messagesEndRef}></div>
              </div>
            )}
          </div>

          {/* Form sending controls */}
          <div className="p-4 bg-slate-950/80 border-t border-slate-850">
            <form
              onSubmit={(e) => {
                e.preventDefault();
                handleSendMessage();
              }}
              className="flex gap-2"
            >
              <input
                type="text"
                value={input}
                onChange={(e) => setInput(e.target.value)}
                placeholder="Ask your doubt (e.g. explain how ACID isolation is enforced)..."
                disabled={loading}
                className="flex-1 bg-slate-950 border border-slate-850 focus:border-emerald-500/50 focus:outline-none rounded-lg px-4 py-2.5 text-sm text-slate-200 placeholder-slate-650 transition-colors"
              />
              <button
                type="submit"
                disabled={loading || !input.trim()}
                className="bg-emerald-500 hover:bg-emerald-600 disabled:bg-emerald-800 disabled:opacity-40 text-slate-950 font-bold px-4 py-2.5 rounded-lg transition-colors flex items-center justify-center shrink-0"
              >
                <Send size={15} />
              </button>
            </form>
          </div>
        </div>

        {/* FAQs Right panel */}
        <div className="lg:col-span-4 space-y-4 flex flex-col">
          <div className="bg-slate-900/40 border border-slate-800 rounded-xl p-5 shadow-md flex-1">
            <h3 className="text-base font-heading font-bold text-slate-200 mb-2 flex items-center gap-1.5">
              <HelpCircle size={16} className="text-indigo-400" />
              Subject FAQs (Offline)
            </h3>
            <p className="text-[11px] text-slate-500 mb-4 leading-relaxed">
              Instantly study baseline questions on foundational core disciplines offline.
            </p>

            <div className="space-y-4">
              <div className="space-y-1">
                <label className="text-[10px] font-semibold uppercase tracking-wider text-slate-500">FAQ Domain</label>
                <select
                  value={activeFaqDomain}
                  onChange={(e) => {
                    setActiveFaqDomain(e.target.value as any);
                    setExpandedFaqIndex(null);
                  }}
                  className="w-full bg-slate-950 border border-slate-850 text-slate-300 focus:border-emerald-500 focus:outline-none rounded-lg p-2 text-xs"
                >
                  {Object.keys(OFFLINE_FAQs).map((domain) => (
                    <option key={domain} value={domain}>
                      {domain}
                    </option>
                  ))}
                </select>
              </div>

              <div className="space-y-2 max-h-[360px] overflow-y-auto pr-1">
                {OFFLINE_FAQs[activeFaqDomain].map((faq, idx) => {
                  const isExpanded = expandedFaqIndex === idx;

                  return (
                    <div
                      key={idx}
                      className="border border-slate-850 rounded-lg overflow-hidden bg-slate-950/20 hover:border-slate-800 transition-colors"
                    >
                      <button
                        onClick={() => setExpandedFaqIndex(isExpanded ? null : idx)}
                        className="w-full text-left p-3 text-xs font-semibold text-slate-300 hover:text-slate-100 flex items-center justify-between gap-2"
                      >
                        <span className="leading-snug">❓ {faq.question}</span>
                        <span className="text-[10px] text-slate-500 shrink-0 font-bold">
                          {isExpanded ? "▲" : "▼"}
                        </span>
                      </button>

                      {isExpanded && (
                        <div className="p-3 border-t border-slate-850/80 bg-slate-950/40 text-xs space-y-2">
                          <div className="text-slate-400 leading-relaxed font-sans">
                            {renderMarkdown(faq.answer)}
                          </div>

                          <div className="flex items-center gap-3 mt-3 border-t border-slate-900/60 pt-2 pb-0.5">
                            <button
                              onClick={() => handleUseFaq(faq.question)}
                              className="flex items-center gap-1 text-[10px] font-extrabold text-slate-500 hover:text-slate-300 transition-colors cursor-pointer"
                            >
                              <span>Copy to Input Box</span>
                              <ArrowUpRight size={10} />
                            </button>
                            <span className="text-slate-800 text-[10px]">•</span>
                            <button
                              onClick={() => handleAskFaqDirectly(faq.question)}
                              className="flex items-center gap-1 text-[10px] font-extrabold text-emerald-400 hover:text-emerald-300 transition-colors cursor-pointer"
                            >
                              <span>Ask AI Tutor Directly</span>
                              <ArrowUpRight size={10} />
                            </button>
                          </div>
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
