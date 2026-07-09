import React, { useState } from "react";
import { StudyPlan } from "../types";
import { Calendar, Clock, Plus, Trash2, CheckCircle2, Circle, GraduationCap, AlertCircle, RefreshCw } from "lucide-react";

interface StudyPlannerProps {
  plans: StudyPlan[];
  onCreatePlan: (subject: string, examDate: string, totalHours: number, tasks: any[]) => void;
  onToggleTask: (planId: string, taskId: string) => void;
  onDeletePlan: (planId: string) => void;
}

export default function StudyPlanner({ plans, onCreatePlan, onToggleTask, onDeletePlan }: StudyPlannerProps) {
  const [subject, setSubject] = useState("");
  const [examDate, setExamDate] = useState("");
  const [totalHours, setTotalHours] = useState(10);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleCreatePlan = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");

    if (!subject.trim()) {
      setError("Please specify a subject or exam code.");
      return;
    }
    if (!examDate) {
      setError("Please specify your target exam date.");
      return;
    }

    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const targetDate = new Date(examDate);
    targetDate.setHours(0, 0, 0, 0);

    const diffTime = targetDate.getTime() - today.getTime();
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));

    if (diffDays <= 0) {
      setError("Exam date must be in the future to schedule prep tasks!");
      return;
    }

    setLoading(true);
    try {
      const response = await fetch("/api/ai/plan", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          subject: subject.trim(),
          days: diffDays,
          totalHours: totalHours,
        }),
      });

      if (!response.ok) {
        throw new Error("Failed to generate plan from AI server.");
      }

      const data = await response.json();
      if (data.plan && Array.isArray(data.plan)) {
        onCreatePlan(subject.trim(), examDate, totalHours, data.plan);
        setSubject("");
        setExamDate("");
        setTotalHours(10);
      } else {
        throw new Error("Plan was not in a recognized structured format.");
      }
    } catch (err: any) {
      console.error(err);
      setError(err.message || "An unexpected error occurred while scheduling.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-8 font-sans">
      <div className="page-header">
        <h1 className="text-3xl font-heading font-bold text-slate-100 flex items-center gap-2">
          <Calendar className="text-emerald-400" />
          Study Planner
        </h1>
        <p className="text-slate-400 text-sm">
          Build interactive day-by-day prep schedules and measure completion metrics.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Plan Configuration Form */}
        <div className="bg-slate-900 border border-slate-800 rounded-3xl p-6 shadow-xl h-fit">
          <h2 className="text-lg font-heading font-bold text-slate-200 mb-4 flex items-center gap-2">
            Configure Prep Focus
          </h2>

          <form onSubmit={handleCreatePlan} className="space-y-4">
            {error && (
              <div className="bg-red-500/10 border border-red-500/20 text-red-400 p-3 rounded-xl text-xs leading-relaxed flex items-start gap-2">
                <AlertCircle size={14} className="mt-0.5 shrink-0" />
                <span>{error}</span>
              </div>
            )}

            <div className="space-y-1">
              <label className="text-xs font-semibold uppercase tracking-wider text-slate-400">Subject / Exam Name</label>
              <input
                type="text"
                value={subject}
                onChange={(e) => setSubject(e.target.value)}
                placeholder="e.g. Python programming, DBMS Exam"
                disabled={loading}
                className="w-full bg-slate-950 border border-slate-800 focus:border-emerald-500/50 focus:outline-none rounded-xl py-2.5 px-3.5 text-sm text-slate-200 placeholder-slate-600 transition-colors"
              />
            </div>

            <div className="space-y-1">
              <label className="text-xs font-semibold uppercase tracking-wider text-slate-400">Target Exam Date</label>
              <input
                type="date"
                value={examDate}
                onChange={(e) => setExamDate(e.target.value)}
                disabled={loading}
                className="w-full bg-slate-950 border border-slate-800 focus:border-emerald-500/50 focus:outline-none rounded-xl py-2.5 px-3.5 text-sm text-slate-200 placeholder-slate-600 transition-colors"
              />
            </div>

            <div className="space-y-1">
              <div className="flex justify-between items-center">
                <label className="text-xs font-semibold uppercase tracking-wider text-slate-400">Total Prep Hours</label>
                <span className="text-xs font-mono font-medium text-emerald-400">{totalHours} hrs total</span>
              </div>
              <input
                type="range"
                min="3"
                max="80"
                value={totalHours}
                onChange={(e) => setTotalHours(Number(e.target.value))}
                disabled={loading}
                className="w-full h-1 bg-slate-800 rounded-lg appearance-none cursor-pointer accent-emerald-400"
              />
              <div className="flex justify-between text-[10px] text-slate-500">
                <span>3 hrs (Light)</span>
                <span>80 hrs (Intense)</span>
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full flex items-center justify-center gap-2 bg-emerald-500 hover:bg-emerald-600 disabled:bg-emerald-800 disabled:opacity-50 text-slate-950 font-semibold py-2.5 px-4 rounded-xl transition-all shadow-md active:scale-[0.98] cursor-pointer"
            >
              {loading ? (
                <>
                  <RefreshCw className="animate-spin" size={16} />
                  <span>Synthesizing Plan...</span>
                </>
              ) : (
                <>
                  <Plus size={16} />
                  <span>Generate AI Prep Plan</span>
                </>
              )}
            </button>
          </form>
        </div>

        {/* Existing Schedules list */}
        <div className="lg:col-span-2 space-y-6">
          <h2 className="text-lg font-heading font-bold text-slate-200">Active Prep Schedules</h2>

          {plans.length === 0 ? (
            <div className="text-center py-16 bg-slate-900/10 border border-dashed border-slate-800 rounded-3xl">
              <div className="inline-flex items-center justify-center w-12 h-12 rounded-2xl bg-slate-900 border border-slate-800 text-slate-600 mb-3">
                <Calendar size={20} />
              </div>
              <p className="text-sm text-slate-400 font-medium">No schedules configured yet.</p>
              <p className="text-xs text-slate-500 mt-1 max-w-xs mx-auto">
                Input your exam subject and target date on the left. The system will leverage AI to synthesize a day-by-day learning plan.
              </p>
            </div>
          ) : (
            <div className="space-y-6">
              {plans.map((p) => {
                const total = p.tasks.length;
                const completed = p.tasks.filter((t) => t.status === "Completed").length;
                const pct = total ? Math.round((completed / total) * 100) : 0;

                return (
                  <div key={p.id} className="bg-slate-900 border border-slate-800 rounded-3xl p-6 shadow-xl space-y-4 hover:border-slate-700 transition-all duration-300">
                    <div className="flex items-start justify-between">
                      <div className="space-y-1">
                        <span className="inline-block bg-indigo-500/10 border border-indigo-500/20 text-indigo-400 text-[10px] font-bold px-2.5 py-0.5 rounded-full uppercase tracking-wider">
                          Exam Prep Target
                        </span>
                        <h3 className="text-xl font-heading font-bold text-slate-100">{p.subject}</h3>
                        <p className="text-xs text-slate-500 flex items-center gap-1.5">
                          <span>Exam: {p.examDate}</span>
                          <span>•</span>
                          <span>Budget: {p.totalHours} hrs</span>
                        </p>
                      </div>

                      <button
                        onClick={() => onDeletePlan(p.id)}
                        className="p-2 rounded-xl bg-slate-950/40 border border-slate-800 text-slate-500 hover:text-red-400 hover:bg-red-500/10 transition-colors"
                        title="Delete Plan"
                      >
                        <Trash2 size={15} />
                      </button>
                    </div>

                    {/* Progress slider */}
                    <div className="space-y-1.5">
                      <div className="flex justify-between text-xs">
                        <span className="text-slate-400 font-medium">Daily Checklist Progress</span>
                        <span className="text-emerald-400 font-bold font-mono">{pct}% ({completed}/{total} done)</span>
                      </div>
                      <div className="w-full bg-slate-950 h-2 rounded-full overflow-hidden border border-slate-800">
                        <div
                          className="bg-gradient-to-r from-emerald-500 to-teal-400 h-full rounded-full transition-all duration-300"
                          style={{ width: `${pct}%` }}
                        ></div>
                      </div>
                    </div>

                    <div className="border-t border-slate-800/80 pt-3">
                      <div className="space-y-2 max-h-72 overflow-y-auto pr-1">
                        {p.tasks.map((t) => (
                          <div
                            key={t.id}
                            onClick={() => onToggleTask(p.id, t.id)}
                            className={`flex items-start gap-3 p-3 rounded-2xl border cursor-pointer select-none transition-all ${
                              t.status === "Completed"
                                ? "bg-slate-950/20 border-slate-900/60 text-slate-500 opacity-60"
                                : "bg-slate-950/40 border border-slate-800/80 text-slate-300 hover:border-slate-700 hover:bg-slate-950/80"
                            }`}
                          >
                            <span className="mt-0.5 shrink-0">
                              {t.status === "Completed" ? (
                                <CheckCircle2 className="text-emerald-500 h-4.5 w-4.5" />
                              ) : (
                                <Circle className="text-slate-600 h-4.5 w-4.5" />
                              )}
                            </span>
                            <div className="text-xs sm:text-sm font-semibold leading-relaxed flex-1">
                              {t.task}
                              <div className={`text-[10px] mt-0.5 font-bold ${t.status === "Completed" ? "text-emerald-600" : "text-slate-500"}`}>
                                Focus Stage: {t.stage}
                              </div>
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
