import React, { useState } from "react";
import { Award, RefreshCw, Layers, Sparkles, Loader2, Play, ChevronLeft, ChevronRight, CheckCircle, RotateCw, AlertCircle, HelpCircle } from "lucide-react";
import { Flashcard } from "../types";

interface FlashcardsProps {
  cards: Flashcard[];
  onSaveCards: (newCards: Flashcard[]) => void;
}

export default function Flashcards({ cards, onSaveCards }: FlashcardsProps) {
  const [subject, setSubject] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const [currentIndex, setCurrentIndex] = useState(0);
  const [flipped, setFlipped] = useState(false);

  const handleGenerateCards = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");

    if (!subject.trim()) {
      setError("Please input a subject or concept to study.");
      return;
    }

    setLoading(true);
    setFlipped(false);

    try {
      const response = await fetch("/api/ai/flashcards", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          topic: subject.trim(),
        }),
      });

      if (!response.ok) {
        throw new Error("Tutor failed to output flashcards.");
      }

      const data = await response.json();
      if (data.flashcards && Array.isArray(data.flashcards)) {
        const mappedCards: Flashcard[] = data.flashcards.map((c: any, idx: number) => ({
          id: `${Date.now()}_${idx}`,
          front: c.front,
          back: c.back,
          mastered: false,
          status: "New" as const,
        }));

        onSaveCards(mappedCards);
        setCurrentIndex(0);
        setFlipped(false);
      } else {
        throw new Error("Invalid output received from flashcard engine.");
      }
    } catch (err: any) {
      console.error(err);
      setError(err.message || "An unexpected error occurred.");
    } finally {
      setLoading(false);
    }
  };

  const handleToggleMastered = (cardId: string) => {
    const updated = cards.map((c) => {
      if (c.id === cardId) {
        return { ...c, mastered: !c.mastered };
      }
      return c;
    });
    onSaveCards(updated);
  };

  const nextCard = () => {
    if (currentIndex < cards.length - 1) {
      setFlipped(false);
      setTimeout(() => {
        setCurrentIndex((prev) => prev + 1);
      }, 150);
    }
  };

  const prevCard = () => {
    if (currentIndex > 0) {
      setFlipped(false);
      setTimeout(() => {
        setCurrentIndex((prev) => prev - 1);
      }, 150);
    }
  };

  const activeCard = cards[currentIndex];
  const masteredCount = cards.filter((c) => c.mastered).length;

  return (
    <div className="space-y-8 font-sans">
      <div className="page-header">
        <h1 className="text-3xl font-heading font-bold text-slate-100 flex items-center gap-2">
          <Layers className="text-emerald-400" />
          Active Recall Flashcards
        </h1>
        <p className="text-slate-400 text-sm">
          Challenge your working memory limits and master definitions with digital study flashcards.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-12 gap-6 items-start">
        {/* Controls Panel Left */}
        <div className="md:col-span-4 space-y-4">
          <div className="bg-slate-900 border border-slate-800 rounded-3xl p-6 shadow-xl">
            <h3 className="text-base font-heading font-bold text-slate-200 mb-4 border-b border-slate-800 pb-2">
              Generate Flashcard Deck
            </h3>

            <form onSubmit={handleGenerateCards} className="space-y-4">
              <div className="space-y-1">
                <label className="text-xs font-bold uppercase tracking-wider text-slate-400">Target Study Topic</label>
                <input
                  type="text"
                  value={subject}
                  onChange={(e) => setSubject(e.target.value)}
                  placeholder="e.g. Docker commands, 3NF formulas, list methods"
                  disabled={loading}
                  className="w-full bg-slate-950 border border-slate-800 focus:border-emerald-500/50 focus:outline-none rounded-xl py-2.5 px-3.5 text-sm text-slate-200 placeholder-slate-650 transition-colors"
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
                    <span>AI Writing Cards...</span>
                  </>
                ) : (
                  <>
                    <Sparkles size={15} />
                    <span>Construct Flashcards</span>
                  </>
                )}
              </button>
            </form>
          </div>

          {error && (
            <div className="bg-red-500/10 border border-red-500/20 text-red-400 p-3.5 rounded-xl text-xs flex items-start gap-2 leading-relaxed">
              <AlertCircle size={14} className="mt-0.5 shrink-0" />
              <span>{error}</span>
            </div>
          )}

          {cards.length > 0 && (
            <div className="bg-slate-900 border border-slate-800 p-6 rounded-3xl shadow-xl space-y-3">
              <h4 className="text-xs font-bold uppercase tracking-wider text-slate-400">Deck Progress</h4>
              <div className="flex justify-between items-center text-xs">
                <span className="text-slate-400 font-semibold">Mastery Ratio</span>
                <span className="text-emerald-400 font-extrabold font-mono">{masteredCount} / {cards.length} cards</span>
              </div>

              <div className="w-full bg-slate-950 h-2 rounded-full overflow-hidden border border-slate-800">
                <div
                  className="bg-emerald-400 h-full rounded-full transition-all duration-300"
                  style={{ width: `${(masteredCount / cards.length) * 100}%` }}
                ></div>
              </div>

              <button
                onClick={() => {
                  onSaveCards([]);
                  setSubject("");
                }}
                className="w-full text-center py-2 border border-slate-800 hover:bg-red-500/5 hover:border-red-500/10 hover:text-red-400 rounded-xl text-[11px] font-bold text-slate-500 transition-colors cursor-pointer"
              >
                Reset Flashcard Deck
              </button>
            </div>
          )}
        </div>

        {/* Deck Active Panel Right */}
        <div className="md:col-span-8">
          {cards.length === 0 ? (
            <div className="bg-slate-900 border border-slate-800 rounded-3xl py-24 text-center px-6 shadow-xl">
              <Layers size={48} className="mx-auto mb-3 text-slate-700 animate-pulse" />
              <p className="text-sm font-bold text-slate-400 uppercase tracking-wide">No active flashcards</p>
              <p className="text-xs text-slate-500 mt-1.5 max-w-sm mx-auto leading-relaxed font-medium">
                Enter your desired exam code or academic subject in the left configuration box to generate structured definitions automatically. Click cards to reveal answers!
              </p>
            </div>
          ) : (
            <div className="space-y-6">
              {/* Interactive Flippable Card container */}
              <div
                onClick={() => setFlipped(!flipped)}
                className={`w-full min-h-[260px] bg-slate-900 border border-slate-800 rounded-3xl p-8 flex flex-col justify-between items-center text-center cursor-pointer select-none transition-all shadow-xl hover:border-slate-700 active:scale-[0.99] relative overflow-hidden`}
              >
                {/* Visual state badges */}
                <div className="w-full flex justify-between items-center">
                  <span className="text-[10px] font-bold text-slate-500 font-mono">
                    CARD {currentIndex + 1} OF {cards.length}
                  </span>

                  <button
                    onClick={(e) => {
                      e.stopPropagation(); // prevent card flip
                      handleToggleMastered(activeCard.id);
                    }}
                    className={`px-3 py-1 rounded-xl text-[10px] font-extrabold border transition-colors flex items-center gap-1 cursor-pointer ${
                      activeCard.mastered
                        ? "bg-emerald-500/10 border-emerald-500/20 text-emerald-400"
                        : "bg-slate-950 border-slate-800 text-slate-500 hover:text-slate-300"
                    }`}
                  >
                    <CheckCircle size={10} />
                    <span>{activeCard.mastered ? "Mastered" : "Mark Mastered"}</span>
                  </button>
                </div>

                {/* Question or Answer focus */}
                <div className="my-auto py-4 space-y-3 max-w-lg">
                  {!flipped ? (
                    <div className="space-y-1 animate-fade-in">
                      <span className="inline-block bg-indigo-500/10 border border-indigo-500/20 text-indigo-400 text-[10px] font-bold px-2.5 py-0.5 rounded-full uppercase tracking-widest mb-2">
                        Query Concept
                      </span>
                      <p className="text-base sm:text-lg font-heading font-bold text-slate-200 leading-relaxed">
                        {activeCard.front}
                      </p>
                    </div>
                  ) : (
                    <div className="space-y-1 animate-fade-in">
                      <span className="inline-block bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 text-[10px] font-bold px-2.5 py-0.5 rounded-full uppercase tracking-widest mb-2">
                        Synthesized Answer
                      </span>
                      <p className="text-xs sm:text-sm text-slate-300 leading-relaxed whitespace-pre-line font-bold">
                        {activeCard.back}
                      </p>
                    </div>
                  )}
                </div>

                {/* Hint tracker footer */}
                <div className="flex items-center gap-1 text-[10px] font-extrabold text-slate-500 tracking-wider font-mono">
                  <RotateCw size={10} className="text-slate-650" />
                  <span>CLICK ANYWHERE ON CARD TO REVEAL</span>
                </div>
              </div>

              {/* Deck Navigation controls */}
              <div className="flex justify-between items-center">
                <button
                  onClick={prevCard}
                  disabled={currentIndex === 0}
                  className="flex items-center justify-center gap-1.5 px-4 py-2.5 border border-slate-800 bg-slate-950 hover:bg-slate-900 disabled:opacity-30 disabled:hover:bg-slate-950 text-slate-400 hover:text-slate-200 rounded-xl text-xs font-bold tracking-wide transition-colors cursor-pointer"
                >
                  <ChevronLeft size={14} />
                  <span>Previous Card</span>
                </button>

                <button
                  onClick={nextCard}
                  disabled={currentIndex === cards.length - 1}
                  className="flex items-center justify-center gap-1.5 px-4 py-2.5 border border-slate-800 bg-slate-950 hover:bg-slate-900 disabled:opacity-30 disabled:hover:bg-slate-950 text-slate-400 hover:text-slate-200 rounded-xl text-xs font-bold tracking-wide transition-colors cursor-pointer"
                >
                  <span>Next Card</span>
                  <ChevronRight size={14} />
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
