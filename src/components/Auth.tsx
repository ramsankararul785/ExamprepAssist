import React, { useState } from "react";
import { Student } from "../types";
import { 
  GraduationCap, 
  ArrowRight, 
  Lock, 
  Mail, 
  User, 
  ShieldCheck, 
  Sparkles, 
  BookOpen, 
  BrainCircuit, 
  Calendar, 
  Award, 
  MessageSquare 
} from "lucide-react";
import { motion, AnimatePresence } from "motion/react";

interface AuthProps {
  onLoginSuccess: (student: Student) => void;
}

export default function Auth({ onLoginSuccess }: AuthProps) {
  const [isLogin, setIsLogin] = useState(true);
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setSuccess("");

    if (!email || !password || (!isLogin && !name)) {
      setError("Please fill in all fields.");
      return;
    }

    const studentsStr = localStorage.getItem("exam_prep_students") || "[]";
    const students: Array<{ name: string; email: string; password: string; id: string }> = JSON.parse(studentsStr);

    if (isLogin) {
      const user = students.find((s) => s.email.toLowerCase() === email.toLowerCase() && s.password === password);
      if (user) {
        onLoginSuccess({
          id: user.id,
          name: user.name,
          email: user.email,
        });
      } else {
        // Mock fallback check so the user can easily log in if no databases are populated yet!
        if (email === "demo@example.com" && password === "password") {
          onLoginSuccess({
            id: "demo-user",
            name: "Jane Doe",
            email: "demo@example.com",
          });
          return;
        }
        setError("Invalid email or password. Try 'demo@example.com' with 'password'!");
      }
    } else {
      const exists = students.some((s) => s.email.toLowerCase() === email.toLowerCase());
      if (exists) {
        setError("This email is already registered.");
        return;
      }

      if (password.length < 6) {
        setError("Password must be at least 6 characters.");
        return;
      }

      const newStudent = {
        id: "student_" + Date.now(),
        name: name.trim(),
        email: email.trim(),
        password,
      };

      students.push(newStudent);
      localStorage.setItem("exam_prep_students", JSON.stringify(students));
      setSuccess("Account created successfully! Switching to sign in...");
      setTimeout(() => {
        setIsLogin(true);
        setName("");
        setPassword("");
      }, 1500);
    }
  };

  const featureHighlights = [
    {
      icon: Calendar,
      title: "Intelligent Study Planner",
      desc: "Receive customized study schedules based on your target exams and availability.",
      color: "text-emerald-400"
    },
    {
      icon: BookOpen,
      title: "AI Notes Summarizer",
      desc: "Convert text, PDFs, or educational images into structured academic study guides.",
      color: "text-indigo-400"
    },
    {
      icon: Award,
      title: "100% Customized Quizzes",
      desc: "Instantly compile multiple-choice assessments on any custom academic topic.",
      color: "text-emerald-400"
    },
    {
      icon: MessageSquare,
      title: "AI Doubt Solver",
      desc: "Get instant conceptual clarity on tough formulas, topics, or tricky homework problems.",
      color: "text-indigo-400"
    }
  ];

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 flex flex-col lg:grid lg:grid-cols-12 relative overflow-hidden">
      {/* Absolute graphic layout backdrops */}
      <div className="absolute top-0 right-0 w-[600px] h-[600px] bg-indigo-500/5 rounded-full blur-3xl pointer-events-none"></div>
      <div className="absolute bottom-0 left-0 w-[600px] h-[600px] bg-emerald-500/5 rounded-full blur-3xl pointer-events-none"></div>

      {/* Left side: Premium informational banner */}
      <div className="hidden lg:flex lg:col-span-5 bg-slate-900/40 border-r border-slate-900 flex-col justify-between p-12 relative z-10">
        <div className="space-y-8">
          <div className="flex items-center gap-3">
            <div className="p-2.5 rounded-2xl bg-emerald-500/10 border border-emerald-500/20 text-emerald-400">
              <GraduationCap size={28} />
            </div>
            <div>
              <span className="text-xl font-heading font-extrabold tracking-tight bg-gradient-to-r from-emerald-400 via-teal-400 to-indigo-400 bg-clip-text text-transparent">
                ExamPrep AI
              </span>
              <p className="text-[10px] text-slate-500 font-bold uppercase tracking-wider">
                Intelligent Study Suite
              </p>
            </div>
          </div>

          <div className="space-y-4">
            <h2 className="text-3xl font-heading font-extrabold tracking-tight text-slate-100 leading-tight">
              Unlock Your Highest <br />
              Academic Performance
            </h2>
            <p className="text-sm text-slate-400 leading-relaxed font-sans">
              Experience a modern, completely AI-powered environment built for fast retention, organized tracking, and active recall.
            </p>
          </div>

          <div className="space-y-4 pt-4">
            {featureHighlights.map((feat, idx) => {
              const Icon = feat.icon;
              return (
                <motion.div 
                  key={idx}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: idx * 0.1 }}
                  className="flex gap-4 p-3.5 rounded-2xl bg-slate-950/40 border border-slate-900 hover:border-slate-850 transition-colors"
                >
                  <div className={`p-2 rounded-xl bg-slate-900 border border-slate-800 ${feat.color} shrink-0 h-10 w-10 flex items-center justify-center`}>
                    <Icon size={18} />
                  </div>
                  <div className="space-y-0.5">
                    <h4 className="text-xs font-bold text-slate-200">{feat.title}</h4>
                    <p className="text-[11px] text-slate-500 leading-relaxed font-medium">{feat.desc}</p>
                  </div>
                </motion.div>
              );
            })}
          </div>
        </div>

        <div className="pt-6 border-t border-slate-900 flex items-center justify-between text-xs text-slate-500">
          <span>Powered by Gemini 3.5 Flash</span>
          <span>ExamPrep AI v2.1</span>
        </div>
      </div>

      {/* Right side: Clean, interactive floating credentials form */}
      <div className="flex-1 lg:col-span-7 flex items-center justify-center p-6 sm:p-12 relative z-10">
        <div className="w-full max-w-md space-y-8">
          <div className="text-center lg:hidden">
            <div className="inline-flex items-center justify-center w-14 h-14 rounded-2xl bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 mb-4">
              <GraduationCap size={32} />
            </div>
            <h1 className="text-3xl font-heading font-extrabold tracking-tight bg-gradient-to-r from-emerald-400 via-teal-400 to-indigo-400 bg-clip-text text-transparent">
              ExamPrep AI
            </h1>
            <p className="text-xs text-slate-400 mt-1 font-sans">
              Your high-performance intelligent study companion
            </p>
          </div>

          <motion.div 
            initial={{ opacity: 0, scale: 0.98 }}
            animate={{ opacity: 1, scale: 1 }}
            className="bg-slate-900 border border-slate-850 rounded-3xl p-8 shadow-2xl shadow-indigo-500/5 relative overflow-hidden"
          >
            {/* Top Navigation Tabs */}
            <div className="flex border-b border-slate-800 mb-6">
              <button
                onClick={() => {
                  setIsLogin(true);
                  setError("");
                  setSuccess("");
                }}
                className={`flex-1 pb-3 text-sm font-bold tracking-wide transition-all cursor-pointer ${
                  isLogin ? "text-emerald-400 border-b-2 border-emerald-500" : "text-slate-500 hover:text-slate-300"
                }`}
              >
                Sign In
              </button>
              <button
                onClick={() => {
                  setIsLogin(false);
                  setError("");
                  setSuccess("");
                }}
                className={`flex-1 pb-3 text-sm font-bold tracking-wide transition-all cursor-pointer ${
                  !isLogin ? "text-emerald-400 border-b-2 border-emerald-500" : "text-slate-500 hover:text-slate-300"
                }`}
              >
                Create Account
              </button>
            </div>

            {/* Credential Forms */}
            <form onSubmit={handleSubmit} className="space-y-5">
              <AnimatePresence mode="wait">
                {error && (
                  <motion.div 
                    initial={{ opacity: 0, y: -5 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -5 }}
                    className="bg-red-500/10 border border-red-500/20 text-red-400 p-3.5 rounded-xl text-xs leading-relaxed font-sans font-medium"
                  >
                    {error}
                  </motion.div>
                )}
                {success && (
                  <motion.div 
                    initial={{ opacity: 0, y: -5 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -5 }}
                    className="bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 p-3.5 rounded-xl text-xs leading-relaxed font-sans font-medium"
                  >
                    {success}
                  </motion.div>
                )}
              </AnimatePresence>

              <AnimatePresence mode="popLayout">
                {!isLogin && (
                  <motion.div 
                    initial={{ opacity: 0, height: 0, y: -10 }}
                    animate={{ opacity: 1, height: "auto", y: 0 }}
                    exit={{ opacity: 0, height: 0, y: -10 }}
                    className="space-y-1.5 overflow-hidden"
                  >
                    <label className="text-xs font-bold uppercase tracking-wider text-slate-400">Full Name</label>
                    <div className="relative">
                      <User className="absolute left-3.5 top-3.5 h-4 w-4 text-slate-500" />
                      <input
                        type="text"
                        value={name}
                        onChange={(e) => setName(e.target.value)}
                        placeholder="John Doe"
                        className="w-full bg-slate-950 border border-slate-800 focus:border-emerald-500/50 focus:outline-none rounded-xl py-3 pl-11 pr-4 text-sm text-slate-200 placeholder-slate-650 transition-colors"
                      />
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>

              <div className="space-y-1.5">
                <label className="text-xs font-bold uppercase tracking-wider text-slate-400">Email Address</label>
                <div className="relative">
                  <Mail className="absolute left-3.5 top-3.5 h-4 w-4 text-slate-500" />
                  <input
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="name@example.com"
                    className="w-full bg-slate-950 border border-slate-800 focus:border-emerald-500/50 focus:outline-none rounded-xl py-3 pl-11 pr-4 text-sm text-slate-200 placeholder-slate-650 transition-colors"
                  />
                </div>
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-bold uppercase tracking-wider text-slate-400">Password</label>
                <div className="relative">
                  <Lock className="absolute left-3.5 top-3.5 h-4 w-4 text-slate-500" />
                  <input
                    type="password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="••••••••"
                    className="w-full bg-slate-950 border border-slate-800 focus:border-emerald-500/50 focus:outline-none rounded-xl py-3 pl-11 pr-4 text-sm text-slate-200 placeholder-slate-650 transition-colors"
                  />
                </div>
              </div>

              <button
                type="submit"
                className="w-full flex items-center justify-center gap-2 bg-emerald-500 hover:bg-emerald-600 text-slate-950 font-bold py-3 px-4 rounded-xl transition-all shadow-lg shadow-emerald-500/10 hover:shadow-emerald-500/20 active:scale-[0.98] cursor-pointer"
              >
                <span>{isLogin ? "Sign In to Workspace" : "Register Account"}</span>
                <ArrowRight size={16} />
              </button>
            </form>

            {isLogin && (
              <div className="mt-6 pt-6 border-t border-slate-850 text-center">
                <div className="inline-flex items-center gap-2 text-xs text-slate-500">
                  <ShieldCheck size={14} className="text-emerald-500 shrink-0" />
                  <span>Demo Access: <b>demo@example.com</b> / <b>password</b></span>
                </div>
              </div>
            )}
          </motion.div>
        </div>
      </div>
    </div>
  );
}
