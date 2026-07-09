import React, { useState } from "react";
import { StudyPlan, QuizResult, SavedNote, Flashcard } from "../types";
import { BookOpen, HelpCircle, CheckSquare, Award, Plus, ArrowRight, GraduationCap, Sparkles, RotateCw, Layers } from "lucide-react";

interface DashboardProps {
  studentName: string;
  plans: StudyPlan[];
  quizResults: QuizResult[];
  notes: SavedNote[];
  flashcards: Flashcard[];
  onNavigate: (tab: string) => void;
  onToggleTask: (planId: string, taskId: string) => void;
}

export default function Dashboard({
  studentName,
  plans,
  quizResults,
  notes,
  flashcards,
  onNavigate,
  onToggleTask,
}: DashboardProps) {
  const [dashboardCardIdx, setDashboardCardIdx] = useState(0);
  const [dashboardFlipped, setDashboardFlipped] = useState(false);

  // Compute analytics
  const totalQuizzes = quizResults.length;
  const avgScore = totalQuizzes
    ? Math.round(quizResults.reduce((acc, curr) => acc + curr.score, 0) / totalQuizzes)
    : 0;

  // Count pending tasks across all study plans
  const totalTasks = plans.reduce((acc, curr) => acc + curr.tasks.length, 0);
  const completedTasks = plans.reduce(
    (acc, curr) => acc + curr.tasks.filter((t) => t.status === "Completed").length,
    0
  );
  const pendingTasks = totalTasks - completedTasks;

  const savedNotesCount = notes.length;

  // Get next 5 pending tasks
  const upcomingTasks = plans
    .flatMap((p) =>
      p.tasks
          .filter((t) => t.status === "Pending")
          .map((t) => ({
            planId: p.id,
            subject: p.subject,
            ...t,
          }))
    )
    .slice(0, 5);

  // Recent 4 quiz attempts
  const recentQuizzes = [...quizResults]
    .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime())
    .slice(0, 4);

  return (
    <div className="space-y-6 font-sans">
      {/* 12-Column Bento Grid Container */}
      <div className="grid grid-cols-12 gap-6">
        
        {/* Welcome Banner: col-span-12 lg:col-span-8 */}
        <div className="col-span-12 lg:col-span-8 overflow-hidden rounded-3xl border border-slate-800 bg-gradient-to-br from-slate-900 via-slate-900 to-indigo-950 p-6 sm:p-8 shadow-xl relative flex flex-col justify-between group">
          <div className="absolute right-4 bottom-0 translate-y-1/6 opacity-[0.06] text-indigo-400 pointer-events-none group-hover:scale-105 transition-transform duration-500">
            <GraduationCap size={220} />
          </div>
          <div className="relative z-10 space-y-3">
            <div className="inline-flex items-center gap-1.5 bg-indigo-500/10 border border-indigo-500/20 text-indigo-400 text-xs font-bold px-3 py-1 rounded-full uppercase tracking-wider">
              <Sparkles size={12} className="animate-pulse" />
              <span>Study Engine Active</span>
            </div>
            <h1 className="text-3xl sm:text-4xl font-heading font-bold text-slate-100 tracking-tight leading-none">
              Welcome, {studentName || "Scholar"}
            </h1>
            <p className="text-slate-400 text-xs sm:text-sm leading-relaxed max-w-xl">
              Optimize study schedules, evaluate subject knowledge using adaptive AI-generated quizzes, and consult the Doubt Solver to master complex topics instantly.
            </p>
          </div>
        </div>

        {/* Active Recall Booster Box: col-span-12 lg:col-span-4 */}
        <div className="col-span-12 lg:col-span-4 bg-slate-900 border border-slate-800 rounded-3xl p-6 shadow-xl relative overflow-hidden flex flex-col justify-between group hover:border-slate-700/80 transition-all duration-300">
          <div className="space-y-3 h-full flex flex-col justify-between w-full">
            <div className="flex items-center justify-between">
              <span className="text-[10px] text-indigo-400 font-extrabold uppercase tracking-widest flex items-center gap-1.5">
                <Layers size={11} className="animate-pulse" />
                Active Recall Booster
              </span>
              <span className="text-[10px] text-slate-500 font-mono font-bold">
                {flashcards.length > 0 ? `${(dashboardCardIdx % flashcards.length) + 1}/${flashcards.length}` : "0/0"}
              </span>
            </div>

            {flashcards.length === 0 ? (
              <div className="my-auto py-2 space-y-2">
                <h3 className="text-sm font-heading font-bold text-slate-200">
                  Boost Exam Memory
                </h3>
                <p className="text-xs text-slate-400 leading-relaxed">
                  Active recall is proven to double memory retention. Create study cards to practice here instantly!
                </p>
                <button
                  onClick={() => onNavigate("flashcards")}
                  className="mt-2 text-xs font-bold text-emerald-400 hover:text-emerald-300 flex items-center gap-1 transition-colors cursor-pointer"
                >
                  Construct first deck <ArrowRight size={12} />
                </button>
              </div>
            ) : (
              <div className="my-auto py-2 space-y-2 flex-1 flex flex-col justify-center">
                <div 
                  onClick={() => setDashboardFlipped(!dashboardFlipped)}
                  className="bg-slate-950/50 hover:bg-slate-950 border border-slate-850 hover:border-slate-800 transition-all p-4 rounded-2xl cursor-pointer min-h-[110px] flex flex-col justify-center relative group/card select-none"
                >
                  {!dashboardFlipped ? (
                    <div className="space-y-1">
                      <span className="text-[9px] text-indigo-500 font-bold uppercase tracking-wider font-mono">Concept Query</span>
                      <p className="text-xs text-slate-200 font-bold leading-relaxed line-clamp-3">
                        {flashcards[dashboardCardIdx % flashcards.length]?.front}
                      </p>
                    </div>
                  ) : (
                    <div className="space-y-1">
                      <span className="text-[9px] text-emerald-500 font-bold uppercase tracking-wider font-mono">Answer Analysis</span>
                      <p className="text-xs text-slate-300 font-semibold leading-relaxed line-clamp-3 whitespace-pre-line">
                        {flashcards[dashboardCardIdx % flashcards.length]?.back}
                      </p>
                    </div>
                  )}
                  <span className="absolute bottom-2 right-3 text-[8px] text-slate-650 font-mono flex items-center gap-1 opacity-0 group-hover/card:opacity-100 transition-opacity">
                    <RotateCw size={8} className="animate-spin-slow" /> Click to flip
                  </span>
                </div>

                <div className="flex gap-2 pt-1">
                  <button
                    onClick={() => {
                      setDashboardFlipped(false);
                      setDashboardCardIdx((prev) => (prev + 1) % flashcards.length);
                    }}
                    className="flex-1 bg-slate-950 hover:bg-slate-900 border border-slate-850 text-[10px] font-bold py-2 rounded-xl text-slate-400 hover:text-slate-200 transition-all cursor-pointer text-center"
                  >
                    Next Concept
                  </button>
                  <button
                    onClick={() => onNavigate("flashcards")}
                    className="bg-indigo-500/10 hover:bg-indigo-500/20 border border-indigo-500/20 text-indigo-400 text-[10px] font-bold px-3 py-2 rounded-xl transition-all cursor-pointer"
                    title="Go to Deck"
                  >
                    Go to Deck
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>

        {/* KPI 1: Quizzes Completed */}
        <button
          onClick={() => onNavigate("quiz")}
          className="col-span-12 sm:col-span-6 lg:col-span-3 group text-left p-6 rounded-3xl border border-slate-800 bg-slate-900/40 hover:bg-slate-900/80 transition-all duration-300 hover:border-emerald-500/30 hover:-translate-y-0.5 shadow-md flex items-center justify-between"
        >
          <div className="space-y-2">
            <span className="text-[11px] font-bold uppercase tracking-wider text-slate-500">Quizzes Completed</span>
            <div className="text-3xl font-heading font-extrabold text-slate-100 group-hover:text-emerald-400 transition-colors">
              {totalQuizzes}
            </div>
            <span className="text-xs text-slate-400 flex items-center gap-1 group-hover:text-slate-300">
              Quiz Generator <ArrowRight size={12} />
            </span>
          </div>
          <div className="p-3 rounded-2xl bg-emerald-500/10 text-emerald-400 group-hover:scale-105 transition-transform duration-300">
            <Award size={20} />
          </div>
        </button>

        {/* KPI 2: Average Score */}
        <button
          onClick={() => onNavigate("analytics")}
          className="col-span-12 sm:col-span-6 lg:col-span-3 group text-left p-6 rounded-3xl border border-slate-800 bg-slate-900/40 hover:bg-slate-900/80 transition-all duration-300 hover:border-indigo-500/30 hover:-translate-y-0.5 shadow-md flex items-center justify-between"
        >
          <div className="space-y-2">
            <span className="text-[11px] font-bold uppercase tracking-wider text-slate-500">Average Score</span>
            <div className="text-3xl font-heading font-extrabold text-slate-100 group-hover:text-indigo-400 transition-colors">
              {avgScore}%
            </div>
            <span className="text-xs text-slate-400 flex items-center gap-1 group-hover:text-slate-300">
              Performance logs <ArrowRight size={12} />
            </span>
          </div>
          <div className="p-3 rounded-2xl bg-indigo-500/10 text-indigo-400 group-hover:scale-105 transition-transform duration-300">
            <HelpCircle size={20} />
          </div>
        </button>

        {/* KPI 3: Pending Tasks */}
        <button
          onClick={() => onNavigate("planner")}
          className="col-span-12 sm:col-span-6 lg:col-span-3 group text-left p-6 rounded-3xl border border-slate-800 bg-slate-900/40 hover:bg-slate-900/80 transition-all duration-300 hover:border-amber-500/30 hover:-translate-y-0.5 shadow-md flex items-center justify-between"
        >
          <div className="space-y-2">
            <span className="text-[11px] font-bold uppercase tracking-wider text-slate-500">Pending Tasks</span>
            <div className="text-3xl font-heading font-extrabold text-slate-100 group-hover:text-amber-400 transition-colors">
              {pendingTasks}
            </div>
            <span className="text-xs text-slate-400 flex items-center gap-1 group-hover:text-slate-300">
              Active schedule <ArrowRight size={12} />
            </span>
          </div>
          <div className="p-3 rounded-2xl bg-amber-500/10 text-amber-400 group-hover:scale-105 transition-transform duration-300">
            <CheckSquare size={20} />
          </div>
        </button>

        {/* KPI 4: Study Guides */}
        <button
          onClick={() => onNavigate("notes")}
          className="col-span-12 sm:col-span-6 lg:col-span-3 group text-left p-6 rounded-3xl border border-slate-800 bg-slate-900/40 hover:bg-slate-900/80 transition-all duration-300 hover:border-teal-500/30 hover:-translate-y-0.5 shadow-md flex items-center justify-between"
        >
          <div className="space-y-2">
            <span className="text-[11px] font-bold uppercase tracking-wider text-slate-500">Study Guides</span>
            <div className="text-3xl font-heading font-extrabold text-slate-100 group-hover:text-teal-400 transition-colors">
              {savedNotesCount}
            </div>
            <span className="text-xs text-slate-400 flex items-center gap-1 group-hover:text-slate-300">
              Saved summaries <ArrowRight size={12} />
            </span>
          </div>
          <div className="p-3 rounded-2xl bg-teal-500/10 text-teal-400 group-hover:scale-105 transition-transform duration-300">
            <BookIcon />
          </div>
        </button>

        {/* Main Content Panels */}
        {/* Left Bento: Upcoming Schedule */}
        <div id="upcoming_schedule_card" className="col-span-12 lg:col-span-6 bg-slate-900 border border-slate-800 rounded-3xl p-6 shadow-xl flex flex-col justify-between group/card hover:border-slate-700/80 transition-all duration-300">
          <div>
            <div className="flex items-center justify-between mb-4 border-b border-slate-800 pb-3">
              <h3 className="font-heading font-bold text-lg text-slate-200">Upcoming Schedule</h3>
              <button
                onClick={() => onNavigate("planner")}
                className="text-xs font-semibold text-emerald-400 hover:text-emerald-300 flex items-center gap-1 transition-colors"
              >
                Add Study Plan <Plus size={14} />
              </button>
            </div>

            {upcomingTasks.length === 0 ? (
              <div className="text-center py-10 bg-slate-950/40 rounded-2xl border border-slate-800/60 my-2">
                <p className="text-sm text-slate-500">No pending tasks found.</p>
                <p className="text-xs text-emerald-400 font-medium mt-1 hover:underline cursor-pointer" onClick={() => onNavigate("planner")}>
                  Create your first schedule now!
                </p>
              </div>
            ) : (
              <div className="space-y-3">
                {upcomingTasks.map((t) => (
                  <div
                    key={`${t.planId}-${t.id}`}
                    className="flex items-start gap-3 bg-slate-950/40 border border-slate-800/80 p-3 rounded-2xl hover:border-slate-700 transition-all duration-200"
                  >
                    <input
                      type="checkbox"
                      checked={t.status === "Completed"}
                      onChange={() => onToggleTask(t.planId, t.id)}
                      className="mt-1 h-4 w-4 rounded border-slate-800 bg-slate-950 text-emerald-500 focus:ring-emerald-500/30 focus:ring-offset-0 focus:outline-none cursor-pointer"
                    />
                    <div>
                      <div className="text-[10px] font-bold text-slate-500 uppercase tracking-wider">
                        {t.subject}
                      </div>
                      <div className="text-xs sm:text-sm text-slate-200 font-semibold leading-tight mt-0.5">
                        {t.task}
                      </div>
                      <div className="text-[10px] text-slate-500 mt-1 font-medium">
                        Focus Stage: {t.stage}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
          {upcomingTasks.length > 0 && (
            <button
              onClick={() => onNavigate("planner")}
              className="w-full mt-4 text-center py-2.5 text-xs font-bold text-slate-400 hover:text-slate-200 border border-slate-800 hover:border-slate-700 bg-slate-950/40 hover:bg-slate-950 rounded-xl transition-all"
            >
              View Full Planner ({totalTasks - completedTasks} Remaining)
            </button>
          )}
        </div>

        {/* Right Bento: Recent Quizzes */}
        <div id="recent_quizzes_card" className="col-span-12 lg:col-span-6 bg-slate-900 border border-slate-800 rounded-3xl p-6 shadow-xl flex flex-col justify-between group/card hover:border-slate-700/80 transition-all duration-300">
          <div>
            <div className="flex items-center justify-between mb-4 border-b border-slate-800 pb-3">
              <h3 className="font-heading font-bold text-lg text-slate-200">Recent Quizzes</h3>
              <button
                onClick={() => onNavigate("quiz")}
                className="text-xs font-semibold text-indigo-400 hover:text-indigo-300 flex items-center gap-1 transition-colors"
              >
                Take Quiz <Plus size={14} />
              </button>
            </div>

            {recentQuizzes.length === 0 ? (
              <div className="text-center py-10 bg-slate-950/40 rounded-2xl border border-slate-800/60 my-2">
                <p className="text-sm text-slate-500">No quizzes completed yet.</p>
                <p className="text-xs text-indigo-400 font-medium mt-1 hover:underline cursor-pointer" onClick={() => onNavigate("quiz")}>
                  Try a subject quiz to measure your baseline!
                </p>
              </div>
            ) : (
              <div className="space-y-3.5">
                {recentQuizzes.map((q) => {
                  const isHigh = q.score >= 80;
                  const isMedium = q.score >= 50 && q.score < 80;
                  const colorClass = isHigh
                    ? "text-emerald-400"
                    : isMedium
                    ? "text-amber-400"
                    : "text-red-400";

                  const bgClass = isHigh
                    ? "bg-emerald-500/10 border-emerald-500/20"
                    : isMedium
                    ? "bg-amber-500/10 border-amber-500/20"
                    : "bg-red-500/10 border-red-500/20";

                  return (
                    <div
                      key={q.id}
                      className="flex items-center justify-between bg-slate-950/40 border border-slate-800/80 p-3 rounded-2xl hover:border-slate-700 transition-all duration-200"
                    >
                      <div>
                        <div className="text-xs font-extrabold text-slate-400 uppercase tracking-wider">{q.subject}</div>
                        <div className="text-[10px] text-slate-500 mt-1">{q.date} · {q.correctAnswers}/{q.totalQuestions} answers</div>
                      </div>
                      <div className={`px-3 py-1.5 rounded-xl border text-xs sm:text-sm font-bold font-mono ${bgClass} ${colorClass}`}>
                        {q.score}%
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
          {recentQuizzes.length > 0 && (
            <button
              onClick={() => onNavigate("analytics")}
              className="w-full mt-4 text-center py-2.5 text-xs font-bold text-slate-400 hover:text-slate-200 border border-slate-800 hover:border-slate-700 bg-slate-950/40 hover:bg-slate-950 rounded-xl transition-all"
            >
              Analyze Your History & Strengths
            </button>
          )}
        </div>

      </div>
    </div>
  );
}

// Inline book icon to prevent import conflicts
function BookIcon() {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      width="20"
      height="20"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d="M4 19.5v-15A2.5 2.5 0 0 1 6.5 2H20v20H6.5a2.5 2.5 0 0 1-2.5-2.5Z" />
      <path d="M6 6h10" />
      <path d="M6 10h10" />
    </svg>
  );
}
