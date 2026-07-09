import React, { useState } from "react";
import { QuizQuestion, QuizResult } from "../types";
import { Award, Check, X, Sparkles, Loader2, Play, BookOpen, AlertCircle, History, RefreshCw } from "lucide-react";

interface QuizGeneratorProps {
  quizResults: QuizResult[];
  onSaveQuizResult: (subject: string, score: number, total: number, correct: number) => void;
}

// Fixed standard subject quizzes matching Python, DBMS, Operating Systems offline FAQs
const STATIC_QUIZZES: Record<string, QuizQuestion[]> = {
  "Python Programming": [
    {
      question: "What is the difference between a list and a tuple in Python?",
      options: [
        "Lists are mutable (changeable) while Tuples are immutable.",
        "Lists are immutable while Tuples are mutable.",
        "Lists are faster to iterate through than Tuples.",
        "Lists use parentheses while Tuples use square brackets.",
      ],
      answer: "Lists are mutable (changeable) while Tuples are immutable.",
      explanation: "Lists are dynamic and can be modified after creation, whereas Tuples are read-only and static, which makes Tuples slightly faster.",
    },
    {
      question: "Which of the following functions generates a random integer in Python?",
      options: ["random.rand()", "random.integer()", "random.randint()", "random.random()"],
      answer: "random.randint()",
      explanation: "The `random.randint(a, b)` function returns a random integer N such that a <= N <= b.",
    },
    {
      question: "What is list comprehension in Python?",
      options: [
        "A way to explain code logic to lists",
        "A concise way to construct lists from other iterables",
        "A function to print lists with colors",
        "An advanced sorting algorithm",
      ],
      answer: "A concise way to construct lists from other iterables",
      explanation: "List comprehension offers a shorter syntax when you want to create a new list based on the values of an existing list or iterable.",
    },
  ],
  "Database Systems (DBMS)": [
    {
      question: "Which SQL command is used to remove all records from a table without logging individual row deletions?",
      options: ["DELETE", "TRUNCATE", "DROP", "REMOVE"],
      answer: "TRUNCATE",
      explanation: "TRUNCATE is a DDL operation that removes all rows from a table. It is faster than DELETE because it does not log individual row deletions.",
    },
    {
      question: "What does referential integrity mean in databases?",
      options: [
        "Data in columns must fit specific types",
        "Primary keys can contain duplicate rows",
        "Foreign key values must always point to valid, existing primary keys",
        "Access logs are fully encrypted",
      ],
      answer: "Foreign key values must always point to valid, existing primary keys",
      explanation: "Referential integrity guarantees that associations between tables remain consistent and accurate across records.",
    },
    {
      question: "Which normal form removes transitive dependencies?",
      options: ["1NF (First)", "2NF (Second)", "3NF (Third)", "BCNF"],
      answer: "3NF (Third)",
      explanation: "Third Normal Form requires a relation to be in 2NF, and no non-prime attribute should be transitively dependent on any candidate key.",
    },
  ],
  "Operating Systems": [
    {
      question: "What is a major difference between a process and a thread?",
      options: [
        "Processes share memory, while threads have independent address spaces.",
        "Threads share the process memory space, while processes have separate spaces.",
        "Processes run on the CPU, while threads run on disk drives.",
        "Threads are heavier to spawn than processes.",
      ],
      answer: "Threads share the process memory space, while processes have separate spaces.",
      explanation: "Threads are lightweight units of execution that share resources of their parent process. Processes do not share address spaces unless explicitly configured.",
    },
    {
      question: "What is Virtual Memory?",
      options: [
        "Extra RAM slots on the motherboard",
        "A technique mapping application addresses to physical memory, allowing paging swapping to disk",
        "A virtual machine running another OS inside physical RAM",
        "An online cloud backup database",
      ],
      answer: "A technique mapping application addresses to physical memory, allowing paging swapping to disk",
      explanation: "Virtual Memory gives an application the illusion that it has contiguous physical RAM, swapping inactive blocks of memory to hard drive storage as pages.",
    },
    {
      question: "Which CPU scheduling algorithm is fundamentally non-preemptive?",
      options: ["Round Robin", "First-Come First-Served (FCFS)", "Shortest Remaining Time First (SRTF)", "Multilevel Queue Scheduling"],
      answer: "First-Come First-Served (FCFS)",
      explanation: "FCFS is non-preemptive. Once a process gets allocated to the CPU, it keeps the CPU until it releases it, either by block or termination.",
    },
  ],
};

export default function QuizGenerator({ quizResults, onSaveQuizResult }: QuizGeneratorProps) {
  const [mode, setMode] = useState<"standard" | "ai">("ai");
  const [selectedSubject, setSelectedSubject] = useState("Python Programming");
  const [customTopic, setCustomTopic] = useState("");
  const [numQuestions, setNumQuestions] = useState(3);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const [activeQuizTitle, setActiveQuizTitle] = useState("");
  const [questions, setQuestions] = useState<QuizQuestion[] | null>(null);
  const [userAnswers, setUserAnswers] = useState<Record<number, string>>({});
  const [submitted, setSubmitted] = useState(false);
  const [savedResultId, setSavedResultId] = useState("");
  const [activeTab, setActiveTab] = useState<"take" | "history">("take");

  const startStandardQuiz = () => {
    setError("");
    const quizQuestions = STATIC_QUIZZES[selectedSubject];
    if (quizQuestions) {
      setQuestions(quizQuestions);
      setActiveQuizTitle(selectedSubject);
      setUserAnswers({});
      setSubmitted(false);
      setSavedResultId("");
    }
  };

  const startAiQuiz = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");

    if (!customTopic.trim()) {
      setError("Please specify a topic for custom quiz generation.");
      return;
    }

    setLoading(true);
    setQuestions(null);
    setSubmitted(false);

    try {
      const response = await fetch("/api/ai/quiz", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          topic: customTopic.trim(),
          numQuestions: numQuestions,
        }),
      });

      if (!response.ok) {
        throw new Error("Failed to generate quiz from server.");
      }

      const data = await response.json();
      if (data.questions && Array.isArray(data.questions)) {
        setQuestions(data.questions);
        setActiveQuizTitle(`AI Custom: ${customTopic.trim()}`);
        setUserAnswers({});
        setSubmitted(false);
        setSavedResultId("");
      } else {
        throw new Error("Could not parse valid multiple-choice questions.");
      }
    } catch (err: any) {
      console.error(err);
      setError(err.message || "An unexpected error occurred.");
    } finally {
      setLoading(false);
    }
  };

  const handleSelectAnswer = (qIndex: number, option: string) => {
    if (submitted) return;
    setUserAnswers((prev) => ({
      ...prev,
      [qIndex]: option,
    }));
  };

  const handleSubmitQuiz = () => {
    if (!questions) return;

    // Check if all answered
    const unanswered = questions.some((_, i) => !userAnswers[i]);
    if (unanswered) {
      setError("Please select answers for all questions before submitting.");
      return;
    }

    setError("");
    setSubmitted(true);

    // Calculate score
    let correct = 0;
    questions.forEach((q, idx) => {
      if (userAnswers[idx] === q.answer) {
        correct++;
      }
    });

    const scorePct = Math.round((correct / questions.length) * 100);
    onSaveQuizResult(activeQuizTitle, scorePct, questions.length, correct);
  };

  const handleRetake = () => {
    setUserAnswers({});
    setSubmitted(false);
    setSavedResultId("");
    setError("");
  };

  return (
    <div className="space-y-8 font-sans">
      <div className="page-header">
        <h1 className="text-3xl font-heading font-bold text-slate-100 flex items-center gap-2">
          <Award className="text-emerald-400" />
          Quiz Generator
        </h1>
        <p className="text-slate-400 text-sm">
          Test your preparation with standard multiple-choice subjects or customized AI evaluation engines.
        </p>
      </div>

      <div className="flex border-b border-slate-800">
        <button
          onClick={() => setActiveTab("take")}
          className={`px-5 py-2.5 text-sm font-semibold tracking-wide transition-all border-b-2 ${
            activeTab === "take" ? "text-emerald-400 border-emerald-500" : "text-slate-400 border-transparent hover:text-slate-200"
          }`}
        >
          ✍️ Start Quiz
        </button>
        <button
          onClick={() => setActiveTab("history")}
          className={`px-5 py-2.5 text-sm font-semibold tracking-wide transition-all border-b-2 ${
            activeTab === "history" ? "text-emerald-400 border-emerald-500" : "text-slate-400 border-transparent hover:text-slate-200"
          }`}
        >
          📊 Quiz History ({quizResults.length})
        </button>
      </div>

      {activeTab === "take" ? (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          {/* Controls Left Panel */}
          <div className="lg:col-span-4 space-y-4">
            <div className="bg-slate-900 border border-slate-800 rounded-3xl p-6 shadow-xl">
              <h3 className="text-base font-heading font-bold text-slate-200 mb-4 border-b border-slate-800 pb-2">
                Configure Assessment
              </h3>

              <div className="space-y-4">
                <form onSubmit={startAiQuiz} className="space-y-4">
                  <div className="space-y-1">
                    <label className="text-xs font-bold uppercase tracking-wider text-slate-400">Custom Subject Topic</label>
                    <input
                      type="text"
                      value={customTopic}
                      onChange={(e) => setCustomTopic(e.target.value)}
                      placeholder="e.g. React hooks, Quicksort, 3NF Databases"
                      className="w-full bg-slate-950 border border-slate-800 focus:border-emerald-500 focus:outline-none rounded-xl py-2 px-3 text-sm text-slate-300 placeholder-slate-650"
                      disabled={loading}
                    />
                  </div>

                  <div className="space-y-1">
                    <div className="flex justify-between items-center text-xs">
                      <label className="font-bold uppercase tracking-wider text-slate-400">Question Pool Count</label>
                      <span className="font-mono text-emerald-400 font-bold">{numQuestions} MCQ questions</span>
                    </div>
                    <input
                      type="range"
                      min="3"
                      max="6"
                      value={numQuestions}
                      onChange={(e) => setNumQuestions(Number(e.target.value))}
                      className="w-full h-1 bg-slate-800 rounded-lg cursor-pointer accent-emerald-400"
                      disabled={loading}
                    />
                  </div>

                  <button
                    type="submit"
                    disabled={loading}
                    className="w-full flex items-center justify-center gap-1.5 bg-emerald-500 hover:bg-emerald-600 disabled:bg-emerald-800 disabled:opacity-50 text-slate-950 font-bold py-2.5 px-4 rounded-xl text-sm transition-all shadow-md active:scale-[0.98] cursor-pointer"
                  >
                    {loading ? (
                      <>
                        <Loader2 size={15} className="animate-spin" />
                        <span>AI Constructing Questions...</span>
                      </>
                    ) : (
                      <>
                        <Sparkles size={15} />
                        <span>Synthesize AI Quiz</span>
                      </>
                    )}
                  </button>
                </form>
              </div>
            </div>

            {error && (
              <div className="bg-red-500/10 border border-red-500/20 text-red-400 p-3.5 rounded-xl text-xs flex items-start gap-2 leading-relaxed">
                <AlertCircle size={14} className="mt-0.5 shrink-0" />
                <span>{error}</span>
              </div>
            )}
          </div>

          {/* Assessment Quiz Questions View */}
          <div className="lg:col-span-8">
            <div className="bg-slate-900 border border-slate-800 rounded-3xl p-6 shadow-xl">
              {questions === null ? (
                <div className="py-24 text-center">
                  <BookOpen size={48} className="mx-auto mb-3 text-slate-700 animate-pulse" />
                  <p className="text-sm font-bold text-slate-400 uppercase tracking-wide">Assessment Active Board</p>
                  <p className="text-xs text-slate-500 mt-1.5 max-w-sm mx-auto leading-relaxed font-medium">
                    Select a subject or specify an AI custom query on the left, then click load to begin. Multiple-choice tracking evaluates your baseline instantly.
                  </p>
                </div>
              ) : (
                <div className="space-y-6">
                  {/* Assessment title header */}
                  <div className="flex items-center justify-between border-b border-slate-800 pb-3">
                    <div>
                      <span className="text-[10px] font-bold text-slate-500 uppercase tracking-widest">Active Evaluation</span>
                      <h2 className="text-xl font-heading font-bold text-slate-100">{activeQuizTitle}</h2>
                    </div>
                    <span className="bg-emerald-500/10 text-emerald-400 text-xs px-2.5 py-1 rounded-full font-mono font-bold border border-emerald-500/15">
                      {questions.length} Questions
                    </span>
                  </div>

                  {/* Render questions pool */}
                  <div className="space-y-6 max-h-[500px] overflow-y-auto pr-1">
                    {questions.map((q, qIdx) => {
                      const isCorrect = userAnswers[qIdx] === q.answer;
                      const selectedAns = userAnswers[qIdx];

                      return (
                        <div key={qIdx} className="space-y-3 border-b border-slate-800/80 pb-5 last:border-b-0 last:pb-0">
                          <h4 className="text-sm sm:text-base font-bold text-slate-200">
                            Q{qIdx + 1}. {q.question}
                          </h4>

                          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                            {q.options.map((option) => {
                              const isSelected = selectedAns === option;
                              const isThisCorrect = q.answer === option;

                              let bgClass = "bg-slate-950/40 border-slate-800/80 text-slate-300 hover:border-slate-700 hover:bg-slate-950/80";
                              if (isSelected) {
                                bgClass = "bg-emerald-500/10 border-emerald-500/40 text-emerald-300";
                              }

                              if (submitted) {
                                if (isThisCorrect) {
                                  bgClass = "bg-emerald-500/15 border-emerald-500/60 text-emerald-400 font-bold";
                                } else if (isSelected && !isCorrect) {
                                  bgClass = "bg-red-500/15 border-red-500/60 text-red-400 font-bold";
                                } else {
                                  bgClass = "bg-slate-950/10 border-slate-900 text-slate-500 opacity-50";
                                }
                              }

                              return (
                                <button
                                  key={option}
                                  onClick={() => handleSelectAnswer(qIdx, option)}
                                  disabled={submitted}
                                  className={`p-3.5 text-left text-xs sm:text-sm rounded-2xl border transition-all flex items-start gap-2 select-none cursor-pointer ${bgClass}`}
                                >
                                  <span className="mt-0.5 shrink-0">
                                    {submitted && isThisCorrect ? (
                                      <Check size={14} className="text-emerald-500" />
                                    ) : submitted && isSelected && !isCorrect ? (
                                      <X size={14} className="text-red-500" />
                                    ) : (
                                      <span className={`w-3.5 h-3.5 rounded-full border border-slate-700 flex items-center justify-center text-[8px] ${isSelected ? "bg-emerald-500 border-emerald-500" : ""}`}></span>
                                    )}
                                  </span>
                                  <span className="flex-1 font-semibold">{option}</span>
                                </button>
                              );
                            })}
                          </div>

                          {submitted && (
                            <div className="bg-slate-950/40 border border-slate-800 p-3.5 rounded-2xl text-xs leading-relaxed space-y-1">
                              <div className="flex items-center gap-1.5 font-bold text-slate-400">
                                <BookOpen size={12} className="text-indigo-400" />
                                <span>Answer Analysis:</span>
                              </div>
                              <p className="text-slate-400 font-medium">{q.explanation}</p>
                            </div>
                          )}
                        </div>
                      );
                    })}
                  </div>

                  {/* Submission triggers */}
                  <div className="pt-4 border-t border-slate-800 flex flex-col sm:flex-row gap-3">
                    {!submitted ? (
                      <button
                        onClick={handleSubmitQuiz}
                        className="w-full bg-emerald-500 hover:bg-emerald-600 text-slate-950 font-bold py-2.5 rounded-xl text-sm tracking-wide shadow-md active:scale-[0.98] transition-all cursor-pointer"
                      >
                        Submit Evaluation Answers
                      </button>
                    ) : (
                      <>
                        <button
                          onClick={handleRetake}
                          className="flex-1 border border-slate-800 hover:bg-slate-900 text-slate-400 hover:text-slate-200 py-2.5 rounded-xl text-sm font-bold tracking-wide transition-colors flex items-center justify-center gap-1.5 cursor-pointer"
                        >
                          <RefreshCw size={14} />
                          <span>Retake Quiz</span>
                        </button>
                        <button
                          onClick={() => {
                            setQuestions(null);
                            setActiveQuizTitle("");
                          }}
                          className="flex-1 bg-indigo-600 hover:bg-indigo-700 text-white font-bold py-2.5 rounded-xl text-sm tracking-wide transition-colors cursor-pointer"
                        >
                          Unlock Next Concept
                        </button>
                      </>
                    )}
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      ) : (
        /* History tab */
        <div className="space-y-4">
          {quizResults.length === 0 ? (
            <div className="text-center py-16 bg-slate-900/10 border border-dashed border-slate-800 rounded-3xl">
              <History size={36} className="mx-auto mb-3 text-slate-700" />
              <p className="text-sm text-slate-400 font-medium">No quiz attempts tracked.</p>
              <p className="text-xs text-slate-500 mt-1 max-w-xs mx-auto">
                Once standard or custom evaluations are submitted, your scoring trends and correct response ratios will appear here securely.
              </p>
            </div>
          ) : (
            <div className="bg-slate-900 border border-slate-800 rounded-3xl overflow-hidden shadow-xl">
              <div className="overflow-x-auto">
                <table className="w-full text-left text-sm text-slate-300">
                  <thead className="bg-slate-950 text-slate-400 text-xs font-bold uppercase tracking-wider">
                    <tr>
                      <th className="p-4">Evaluated Domain</th>
                      <th className="p-4">Submission Date</th>
                      <th className="p-4 text-center">Correct Answers</th>
                      <th className="p-4 text-right">Acquired Score</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-800">
                    {quizResults.map((r) => {
                      const isHigh = r.score >= 80;
                      const isMedium = r.score >= 50 && r.score < 80;
                      const colorClass = isHigh
                        ? "bg-emerald-500/10 border-emerald-500/20 text-emerald-400"
                        : isMedium
                        ? "bg-amber-500/10 border-amber-500/20 text-amber-400"
                        : "bg-red-500/10 border-red-500/20 text-red-400";

                      return (
                        <tr key={r.id} className="hover:bg-slate-950/40 transition-all duration-200">
                          <td className="p-4 font-bold text-slate-200">{r.subject}</td>
                          <td className="p-4 text-slate-400 text-xs font-mono">{r.date}</td>
                          <td className="p-4 text-center font-mono font-semibold">{r.correctAnswers} / {r.totalQuestions}</td>
                          <td className="p-4 text-right">
                            <span className={`inline-block px-3 py-1 rounded-full text-xs font-bold border ${colorClass}`}>
                              {r.score}%
                            </span>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
