import React, { useState, useEffect } from "react";
import { Student, StudyPlan, QuizResult, SavedNote, Flashcard } from "./types";
import Auth from "./components/Auth";
import Dashboard from "./components/Dashboard";
import StudyPlanner from "./components/StudyPlanner";
import NotesSummarizer from "./components/NotesSummarizer";
import QuizGenerator from "./components/QuizGenerator";
import DoubtSolver from "./components/DoubtSolver";
import PerformanceAnalytics from "./components/PerformanceAnalytics";
import PomodoroTimer from "./components/PomodoroTimer";
import Flashcards from "./components/Flashcards";

import {
  GraduationCap,
  LayoutDashboard,
  Calendar,
  BookOpen,
  Award,
  Clock,
  Layers,
  MessageSquare,
  TrendingUp,
  LogOut,
  Menu,
  X,
  Github,
  Book,
} from "lucide-react";

export default function App() {
  const [student, setStudent] = useState<Student | null>(null);
  const [activeTab, setActiveTab] = useState("Dashboard");
  const [sidebarOpen, setSidebarOpen] = useState(false);

  // Persistence States
  const [plans, setPlans] = useState<StudyPlan[]>([]);
  const [quizResults, setQuizResults] = useState<QuizResult[]>([]);
  const [notes, setNotes] = useState<SavedNote[]>([]);
  const [flashcards, setFlashcards] = useState<Flashcard[]>([]);

  // Load user from storage on mount
  useEffect(() => {
    const savedUser = localStorage.getItem("exam_prep_active_student");
    if (savedUser) {
      setStudent(JSON.parse(savedUser));
    }
  }, []);

  // Fetch local records whenever student logs in or switches
  useEffect(() => {
    if (!student) return;

    const studentId = student.id;

    // 1. Study Plans
    const savedPlans = localStorage.getItem(`exam_prep_plans_${studentId}`);
    setPlans(savedPlans ? JSON.parse(savedPlans) : []);

    // 2. Quiz attempts
    const savedQuizzes = localStorage.getItem(`exam_prep_quizzes_${studentId}`);
    setQuizResults(savedQuizzes ? JSON.parse(savedQuizzes) : []);

    // 3. Saved summaries
    const savedNotes = localStorage.getItem(`exam_prep_notes_${studentId}`);
    setNotes(savedNotes ? JSON.parse(savedNotes) : []);

    // 4. Saved Flashcards
    const savedFlashcards = localStorage.getItem(`exam_prep_flashcards_${studentId}`);
    setFlashcards(savedFlashcards ? JSON.parse(savedFlashcards) : []);
  }, [student]);

  // Handle saving stats back to localStorage
  const savePlans = (newPlans: StudyPlan[]) => {
    if (!student) return;
    setPlans(newPlans);
    localStorage.setItem(`exam_prep_plans_${student.id}`, JSON.stringify(newPlans));
  };

  const saveQuizzes = (newQuizzes: QuizResult[]) => {
    if (!student) return;
    setQuizResults(newQuizzes);
    localStorage.setItem(`exam_prep_quizzes_${student.id}`, JSON.stringify(newQuizzes));
  };

  const saveNotes = (newNotes: SavedNote[]) => {
    if (!student) return;
    setNotes(newNotes);
    localStorage.setItem(`exam_prep_notes_${student.id}`, JSON.stringify(newNotes));
  };

  const saveFlashcards = (newFlashcards: Flashcard[]) => {
    if (!student) return;
    setFlashcards(newFlashcards);
    localStorage.setItem(`exam_prep_flashcards_${student.id}`, JSON.stringify(newFlashcards));
  };

  // Helper actions
  const handleLoginSuccess = (studentData: Student) => {
    setStudent(studentData);
    localStorage.setItem("exam_prep_active_student", JSON.stringify(studentData));
    setActiveTab("Dashboard");
  };

  const handleSignOut = () => {
    setStudent(null);
    localStorage.removeItem("exam_prep_active_student");
    setActiveTab("Dashboard");
    setSidebarOpen(false);
  };

  const handleCreatePlan = (subject: string, examDate: string, totalHours: number, rawTasks: any[]) => {
    const formattedTasks = rawTasks.map((t, index) => ({
      id: `${Date.now()}_task_${index}`,
      day: t.day || (index + 1),
      task: t.task || (typeof t === "string" ? t : ""),
      stage: t.stage || "Daily Focus",
      status: "Pending" as const,
    }));

    const newPlan: StudyPlan = {
      id: `${Date.now()}`,
      subject,
      examDate,
      totalHours,
      tasks: formattedTasks,
    };

    savePlans([newPlan, ...plans]);
  };

  const handleToggleTask = (planId: string, taskId: string) => {
    const updatedPlans = plans.map((p) => {
      if (p.id === planId) {
        return {
          ...p,
          tasks: p.tasks.map((t) => {
            if (t.id === taskId) {
              return { ...t, status: t.status === "Completed" ? "Pending" : "Completed" };
            }
            return t;
          }),
        };
      }
      return p;
    });
    savePlans(updatedPlans);
  };

  const handleDeletePlan = (planId: string) => {
    const updatedPlans = plans.filter((p) => p.id !== planId);
    savePlans(updatedPlans);
  };

  const handleSaveQuizResult = (subjectName: string, scorePct: number, total: number, correct: number) => {
    const newResult: QuizResult = {
      id: `${Date.now()}`,
      subject: subjectName,
      score: scorePct,
      date: new Date().toLocaleDateString([], { month: "short", day: "numeric", hour: "2-digit", minute: "2-digit" }),
      totalQuestions: total,
      correctAnswers: correct,
    };

    saveQuizzes([newResult, ...quizResults]);
  };

  const handleSaveNote = (subjectName: string, summaryText: string) => {
    const newNote: SavedNote = {
      id: `${Date.now()}`,
      subject: subjectName,
      summary: summaryText,
      date: new Date().toLocaleDateString([], { month: "short", day: "numeric", year: "numeric" }),
    };

    saveNotes([newNote, ...notes]);
  };

  const handleDeleteNote = (noteId: string) => {
    const updatedNotes = notes.filter((n) => n.id !== noteId);
    saveNotes(updatedNotes);
  };

  if (!student) {
    return <Auth onLoginSuccess={handleLoginSuccess} />;
  }

  // Sidebar Tabs Config
  const navigationItems = [
    { id: "Dashboard", label: "Dashboard", icon: LayoutDashboard },
    { id: "Planner", label: "Study Planner", icon: Calendar },
    { id: "Notes", label: "Notes Summarizer", icon: BookOpen },
    { id: "Quiz", label: "Quiz Generator", icon: Award },
    { id: "Timer", label: "Focus Timer", icon: Clock },
    { id: "Flashcards", label: "Recall Flashcards", icon: Layers },
    { id: "Doubt", label: "AI Doubt Solver", icon: MessageSquare },
    { id: "Analytics", label: "Performance Analytics", icon: TrendingUp },
  ];

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 font-sans flex flex-col md:flex-row relative">
      {/* Sidebar background meshes */}
      <div className="absolute top-0 right-0 w-[500px] h-[500px] bg-indigo-500/5 rounded-full blur-3xl pointer-events-none"></div>

      {/* Responsive mobile header bar */}
      <div className="md:hidden w-full bg-slate-900 border-b border-slate-800 p-4 flex items-center justify-between z-30 sticky top-0">
        <div className="flex items-center gap-2">
          <GraduationCap className="text-emerald-400 h-6 w-6" />
          <span className="text-lg font-heading font-extrabold tracking-tight bg-gradient-to-r from-emerald-400 to-indigo-400 bg-clip-text text-transparent">
            ExamPrep AI
          </span>
        </div>
        <button
          onClick={() => setSidebarOpen(!sidebarOpen)}
          className="p-1 rounded bg-slate-950 border border-slate-850 text-slate-400 hover:text-slate-100 transition-colors"
        >
          {sidebarOpen ? <X size={20} /> : <Menu size={20} />}
        </button>
      </div>

      {/* Main navigation drawer */}
      <aside
        className={`fixed md:sticky top-0 md:top-0 left-0 h-[calc(100vh-60px)] md:h-screen w-64 bg-slate-900/60 backdrop-blur-xl border-r border-slate-900/80 p-5 flex flex-col justify-between z-20 transition-all duration-300 transform ${
          sidebarOpen ? "translate-x-0" : "-translate-x-full md:translate-x-0"
        }`}
      >
        <div className="space-y-6">
          {/* Main visual brand header */}
          <div className="hidden md:flex items-center gap-2.5 pb-4 border-b border-slate-850">
            <div className="p-2 rounded-xl bg-emerald-500/10 border border-emerald-500/20 text-emerald-400">
              <GraduationCap size={22} />
            </div>
            <div className="flex flex-col">
              <span className="text-base font-heading font-extrabold tracking-tight bg-gradient-to-r from-emerald-400 to-indigo-400 bg-clip-text text-transparent">
                ExamPrep AI
              </span>
              <span className="text-[10px] text-slate-500 font-semibold uppercase tracking-wider">
                Study Copilot
              </span>
            </div>
          </div>

          {/* Connected User Profile Card */}
          <div className="bg-slate-950/60 border border-slate-850 p-4 rounded-xl space-y-1">
            <div className="text-xs font-bold text-slate-500 uppercase tracking-widest">Active Scholar</div>
            <div className="text-sm font-semibold text-slate-200 truncate">{student.name}</div>
            <div className="text-[10px] text-slate-500 truncate">{student.email}</div>
          </div>

          {/* Sidebar menu navigation */}
          <nav className="space-y-1">
            {navigationItems.map((item) => {
              const Icon = item.icon;
              const isSelected = activeTab === item.id;

              return (
                <button
                  key={item.id}
                  onClick={() => {
                    setActiveTab(item.id);
                    setSidebarOpen(false);
                  }}
                  className={`w-full flex items-center gap-3 px-3.5 py-2.5 rounded-lg text-xs font-semibold tracking-wide transition-all ${
                    isSelected
                      ? "bg-emerald-500/10 border border-emerald-500/20 text-emerald-400"
                      : "text-slate-400 border border-transparent hover:bg-slate-950/50 hover:text-slate-200"
                  }`}
                >
                  <Icon size={16} />
                  <span>{item.label}</span>
                </button>
              );
            })}
          </nav>
        </div>

        {/* Footer trigger and credit links */}
        <div className="space-y-4 pt-4 border-t border-slate-850">
          <button
            onClick={handleSignOut}
            className="w-full flex items-center justify-center gap-2 py-2 border border-slate-800 hover:border-slate-750 bg-slate-950 hover:bg-slate-900 rounded-lg text-xs font-semibold text-slate-400 hover:text-red-400 transition-colors"
          >
            <LogOut size={13} />
            <span>Sign Out Session</span>
          </button>
        </div>
      </aside>

      {/* Backdrop overlay for small screen menus */}
      {sidebarOpen && (
        <div
          onClick={() => setSidebarOpen(false)}
          className="fixed inset-0 bg-slate-950/60 backdrop-blur-sm z-10 md:hidden"
        ></div>
      )}

      {/* Primary viewport wrapper */}
      <main className="flex-1 p-4 sm:p-8 max-w-5xl mx-auto w-full min-h-[calc(100vh-60px)] md:min-h-screen">
        {activeTab === "Dashboard" && (
          <Dashboard
            studentName={student.name}
            plans={plans}
            quizResults={quizResults}
            notes={notes}
            flashcards={flashcards}
            onNavigate={(id) => {
              // Convert tab click names from KPI shortcuts
              const map: Record<string, string> = {
                quiz: "Quiz",
                analytics: "Analytics",
                planner: "Planner",
                notes: "Notes",
              };
              setActiveTab(map[id] || "Dashboard");
            }}
            onToggleTask={handleToggleTask}
          />
        )}
        {activeTab === "Planner" && (
          <StudyPlanner
            plans={plans}
            onCreatePlan={handleCreatePlan}
            onToggleTask={handleToggleTask}
            onDeletePlan={handleDeletePlan}
          />
        )}
        {activeTab === "Notes" && (
          <NotesSummarizer notes={notes} onSaveNote={handleSaveNote} onDeleteNote={handleDeleteNote} />
        )}
        {activeTab === "Quiz" && (
          <QuizGenerator quizResults={quizResults} onSaveQuizResult={handleSaveQuizResult} />
        )}
        {activeTab === "Timer" && <PomodoroTimer />}
        {activeTab === "Flashcards" && (
          <Flashcards cards={flashcards} onSaveCards={saveFlashcards} />
        )}
        {activeTab === "Doubt" && <DoubtSolver />}
        {activeTab === "Analytics" && (
          <PerformanceAnalytics
            quizResults={quizResults}
            onNavigate={(tabName) => {
              if (tabName.includes("Quiz")) {
                setActiveTab("Quiz");
              }
            }}
          />
        )}
      </main>
    </div>
  );
}
