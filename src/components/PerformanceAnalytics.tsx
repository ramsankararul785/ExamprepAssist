import React from "react";
import { QuizResult } from "../types";
import { TrendingUp, Award, Clock, ArrowRight, AlertTriangle, CheckCircle, BarChart3, HelpCircle } from "lucide-react";

interface PerformanceAnalyticsProps {
  quizResults: QuizResult[];
  onNavigate: (tab: string) => void;
}

export default function PerformanceAnalytics({ quizResults, onNavigate }: PerformanceAnalyticsProps) {
  if (quizResults.length === 0) {
    return (
      <div className="space-y-8 font-sans">
        <div className="page-header">
          <h1 className="text-3xl font-heading font-bold text-slate-100 flex items-center gap-2">
            <TrendingUp className="text-emerald-400" />
            Performance Analytics
          </h1>
          <p className="text-slate-400 text-sm">
            Analyze quiz correct answer averages, scoring metrics, and get recommended actions.
          </p>
        </div>

        <div className="text-center py-20 bg-slate-900/10 border border-dashed border-slate-850 rounded-2xl max-w-2xl mx-auto space-y-4">
          <div className="inline-flex items-center justify-center w-12 h-12 rounded-full bg-slate-900 border border-slate-850 text-slate-700">
            <BarChart3 size={24} />
          </div>
          <div className="space-y-1">
            <h3 className="text-sm font-semibold text-slate-300">No Analytics Available Yet</h3>
            <p className="text-xs text-slate-500 max-w-sm mx-auto leading-relaxed">
              Complete at least one standard subject quiz or generate a custom AI evaluation quiz to populate your progress charts.
            </p>
          </div>
          <button
            onClick={() => onNavigate("📝 Quiz Generator")}
            className="mt-4 px-4 py-2 bg-emerald-500 hover:bg-emerald-600 text-slate-950 font-bold rounded-lg transition-colors text-xs flex items-center gap-1.5 mx-auto"
          >
            <span>Go to Quiz Generator</span>
            <ArrowRight size={12} />
          </button>
        </div>
      </div>
    );
  }

  // Calculate high level stats
  const totalQuizzes = quizResults.length;
  const avgScore = Math.round(quizResults.reduce((acc, q) => acc + q.score, 0) / totalQuizzes);
  const highestScore = Math.max(...quizResults.map((q) => q.score));
  const lowestScore = Math.min(...quizResults.map((q) => q.score));

  // Compute subject metrics
  const subjectMap: Record<string, { total: number; sum: number }> = {};
  quizResults.forEach((q) => {
    const key = q.subject;
    if (!subjectMap[key]) {
      subjectMap[key] = { total: 0, sum: 0 };
    }
    subjectMap[key].total += 1;
    subjectMap[key].sum += q.score;
  });

  const subjectAverages = Object.keys(subjectMap).map((subj) => ({
    subject: subj,
    score: Math.round(subjectMap[subj].sum / subjectMap[subj].total),
    count: subjectMap[subj].total,
  }));

  // Chronological scores (limit to latest 10)
  const chronScores = [...quizResults]
    .reverse() // from oldest to newest
    .slice(-10);

  // Recommendations logic
  const weakSubjects = subjectAverages.filter((s) => s.score < 70);
  const strongSubjects = subjectAverages.filter((s) => s.score >= 85);

  return (
    <div className="space-y-8 font-sans">
      <div className="page-header">
        <h1 className="text-3xl font-heading font-bold text-slate-100 flex items-center gap-2">
          <TrendingUp className="text-emerald-400" />
          Performance Analytics
        </h1>
        <p className="text-slate-400 text-sm">
          Analyze quiz correct answer averages, scoring metrics, and get recommended actions.
        </p>
      </div>

      {/* Metric Cards Row */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-slate-900/40 border border-slate-850 p-5 rounded-xl shadow-sm space-y-1">
          <span className="text-[10px] font-bold text-slate-500 uppercase tracking-widest block">Total Quizzes</span>
          <div className="text-2xl sm:text-3xl font-heading font-bold text-slate-100">{totalQuizzes}</div>
          <span className="text-[10px] text-slate-400 block font-medium">Evaluations completed</span>
        </div>

        <div className="bg-slate-900/40 border border-slate-850 p-5 rounded-xl shadow-sm space-y-1">
          <span className="text-[10px] font-bold text-slate-500 uppercase tracking-widest block">Average Score</span>
          <div className="text-2xl sm:text-3xl font-heading font-bold text-emerald-400">{avgScore}%</div>
          <span className="text-[10px] text-slate-400 block font-medium">Cumulative baseline</span>
        </div>

        <div className="bg-slate-900/40 border border-slate-850 p-5 rounded-xl shadow-sm space-y-1">
          <span className="text-[10px] font-bold text-slate-500 uppercase tracking-widest block">Highest Rank</span>
          <div className="text-2xl sm:text-3xl font-heading font-bold text-indigo-400">{highestScore}%</div>
          <span className="text-[10px] text-slate-400 block font-medium">Peak subject outcome</span>
        </div>

        <div className="bg-slate-900/40 border border-slate-850 p-5 rounded-xl shadow-sm space-y-1">
          <span className="text-[10px] font-bold text-slate-500 uppercase tracking-widest block">Lowest Outcome</span>
          <div className="text-2xl sm:text-3xl font-heading font-bold text-red-400">{lowestScore}%</div>
          <span className="text-[10px] text-slate-400 block font-medium">Minimum threshold</span>
        </div>
      </div>

      {/* SVG Charts Panels */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Horizontal Bar Chart for Subject Averages */}
        <div className="bg-slate-900/40 border border-slate-850 p-6 rounded-xl shadow-md flex flex-col justify-between">
          <div>
            <h3 className="text-base font-heading font-bold text-slate-200 mb-4 border-b border-slate-850 pb-2">
              Core Subject Averages
            </h3>

            <div className="space-y-4">
              {subjectAverages.map((item) => {
                const color = item.score >= 80 ? "bg-emerald-500" : item.score >= 50 ? "bg-amber-500" : "bg-red-500";
                const barWidth = `${item.score}%`;

                return (
                  <div key={item.subject} className="space-y-1.5">
                    <div className="flex items-center justify-between text-xs sm:text-sm">
                      <span className="font-semibold text-slate-300">{item.subject}</span>
                      <span className="font-mono font-bold text-slate-400">
                        {item.score}% <span className="text-[10px] font-normal text-slate-500">({item.count} attempts)</span>
                      </span>
                    </div>

                    <div className="w-full bg-slate-950 h-3 rounded-full overflow-hidden border border-slate-850">
                      <div className={`h-full rounded-full transition-all duration-500 ${color}`} style={{ width: barWidth }}></div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
          <div className="text-[10px] text-slate-500 mt-4 leading-relaxed font-sans">
            Averages are calculated dynamically based on all standard subject modules and AI-custom assessments. Try to target &gt; 80% to ensure exam readiness!
          </div>
        </div>

        {/* Score Trend - Custom Vector Chart */}
        <div className="bg-slate-900/40 border border-slate-850 p-6 rounded-xl shadow-md flex flex-col justify-between">
          <div>
            <h3 className="text-base font-heading font-bold text-slate-200 mb-4 border-b border-slate-850 pb-2">
              Timeline Trend Metrics
            </h3>

            {/* Custom SVG Line Chart plotting last 10 quizzes */}
            <div className="relative pt-2 h-44 flex items-end">
              <svg className="w-full h-full" viewBox="0 0 100 100" preserveAspectRatio="none">
                {/* Horizontal guide lines */}
                <line x1="0" y1="20" x2="100" y2="20" stroke="rgba(255,255,255,0.05)" strokeWidth="0.5" strokeDasharray="2,2" />
                <line x1="0" y1="50" x2="100" y2="50" stroke="rgba(255,255,255,0.05)" strokeWidth="0.5" strokeDasharray="2,2" />
                <line x1="0" y1="80" x2="100" y2="80" stroke="rgba(255,255,255,0.05)" strokeWidth="0.5" strokeDasharray="2,2" />

                {/* Score Line */}
                {chronScores.length > 1 && (
                  <path
                    d={chronScores
                      .map((val, idx) => {
                        const x = (idx / (chronScores.length - 1)) * 100;
                        const y = 100 - val.score; // Invert SVG coordinates
                        return `${idx === 0 ? "M" : "L"} ${x} ${y}`;
                      })
                      .join(" ")}
                    fill="none"
                    stroke="#10b981"
                    strokeWidth="2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                )}

                {/* Dots plotting */}
                {chronScores.map((val, idx) => {
                  const x = (idx / (chronScores.length - 1)) * 100;
                  const y = 100 - val.score;
                  return (
                    <circle
                      key={idx}
                      cx={x}
                      cy={y}
                      r="2"
                      fill="#10b981"
                      stroke="#0f172a"
                      strokeWidth="0.5"
                    />
                  );
                })}
              </svg>

              {/* Float tooltip text overlay */}
              <div className="absolute top-1 right-2 flex items-center gap-1.5 bg-slate-950/80 px-2 py-0.5 border border-slate-800 rounded text-[9px] font-mono text-emerald-400">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-500"></span>
                <span>Active Scoring Bounds</span>
              </div>
            </div>

            {/* X Axis Indexes */}
            <div className="flex justify-between text-[9px] font-mono text-slate-500 mt-2 border-t border-slate-850/80 pt-1">
              <span>Oldest Attempts</span>
              <span>Timeline Progress (Latest 10)</span>
              <span>Most Recent</span>
            </div>
          </div>
          <div className="text-[10px] text-slate-500 mt-3 leading-relaxed font-sans">
            Score sequence maps chronological improvement. Steep line climbs demonstrate high-impact retention and mastery of core domains.
          </div>
        </div>
      </div>

      {/* Recommendations Cards */}
      <div className="bg-slate-900/40 border border-slate-850 p-6 rounded-xl shadow-md">
        <h3 className="text-base font-heading font-bold text-slate-200 mb-3 flex items-center gap-1.5">
          <HelpCircle size={16} className="text-indigo-400" />
          Intelligent Recommendations
        </h3>

        <div className="space-y-3">
          {weakSubjects.length > 0 ? (
            weakSubjects.map((item) => (
              <div
                key={item.subject}
                className="flex items-start gap-3 bg-red-500/5 border border-red-500/15 p-4 rounded-lg text-xs sm:text-sm text-slate-300"
              >
                <AlertTriangle size={18} className="text-red-400 mt-0.5 shrink-0 animate-bounce" />
                <div className="space-y-1">
                  <p className="font-bold text-red-400">Target Weak Focus: {item.subject}</p>
                  <p className="text-slate-400 text-xs leading-relaxed">
                    Your average score of <span className="font-bold font-mono text-red-300">{item.score}%</span> is currently below the target baseline. We recommend synthesizing a localized **Study Plan** or querying the **AI Doubt Solver** with challenging subtopics to patch knowledge gaps.
                  </p>
                </div>
              </div>
            ))
          ) : (
            <div className="flex items-start gap-3 bg-emerald-500/5 border border-emerald-500/15 p-4 rounded-lg text-xs sm:text-sm text-slate-300">
              <CheckCircle size={18} className="text-emerald-400 mt-0.5 shrink-0" />
              <div className="space-y-1">
                <p className="font-bold text-emerald-400">Excellent Retentive Performance!</p>
                <p className="text-slate-400 text-xs leading-relaxed">
                  All subject averages exceed 70%! Keep challenging yourself with **AI Custom Quizzes** on advanced subtopics to maintain peak conceptual edge.
                </p>
              </div>
            </div>
          )}

          {strongSubjects.length > 0 && (
            <div className="flex items-start gap-3 bg-indigo-500/5 border border-indigo-500/15 p-4 rounded-lg text-xs sm:text-sm text-slate-300">
              <Award size={18} className="text-indigo-400 mt-0.5 shrink-0" />
              <div className="space-y-1">
                <p className="font-bold text-indigo-400">Identified Strengths: {strongSubjects.map(s => s.subject).join(", ")}</p>
                <p className="text-slate-400 text-xs leading-relaxed">
                  You demonstrate outstanding retention and high scores of &gt; 85% in these subjects. Focus on peer teaching or try generating ultra-high difficulty evaluations.
                </p>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
