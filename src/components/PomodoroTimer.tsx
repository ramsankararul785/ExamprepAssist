import React, { useState, useEffect, useRef } from "react";
import { Clock, Play, Pause, RotateCcw, Award, CheckCircle, Zap, Volume2, VolumeX } from "lucide-react";

export default function PomodoroTimer() {
  const [minutes, setMinutes] = useState(25);
  const [seconds, setSeconds] = useState(0);
  const [isActive, setIsActive] = useState(false);
  const [mode, setMode] = useState<"study" | "short" | "long">("study");
  const [totalSessions, setTotalSessions] = useState(0);
  const [soundEnabled, setSoundEnabled] = useState(true);

  const intervalRef = useRef<NodeJS.Timeout | null>(null);

  useEffect(() => {
    if (isActive) {
      intervalRef.current = setInterval(() => {
        if (seconds === 0) {
          if (minutes === 0) {
            handleSessionEnd();
          } else {
            setMinutes((prev) => prev - 1);
            setSeconds(59);
          }
        } else {
          setSeconds((prev) => prev - 1);
        }
      }, 1000);
    } else {
      if (intervalRef.current) clearInterval(intervalRef.current);
    }

    return () => {
      if (intervalRef.current) clearInterval(intervalRef.current);
    };
  }, [isActive, minutes, seconds]);

  const handleSessionEnd = () => {
    setIsActive(false);
    playAlertSound();

    if (mode === "study") {
      setTotalSessions((prev) => prev + 1);
      // Automatically switch to short break
      setMode("short");
      setMinutes(5);
      setSeconds(0);
    } else {
      setMode("study");
      setMinutes(25);
      setSeconds(0);
    }
  };

  const playAlertSound = () => {
    if (!soundEnabled) return;
    try {
      // Audio Synth tone fallback
      const audioCtx = new (window.AudioContext || (window as any).webkitAudioContext)();
      const osc = audioCtx.createOscillator();
      const gainNode = audioCtx.createGain();

      osc.connect(gainNode);
      gainNode.connect(audioCtx.destination);

      osc.type = "sine";
      osc.frequency.setValueAtTime(523.25, audioCtx.currentTime); // C5 tone
      gainNode.gain.setValueAtTime(0.1, audioCtx.currentTime);

      osc.start();
      osc.stop(audioCtx.currentTime + 0.5);
    } catch (err) {
      console.warn("Audio Context block:", err);
    }
  };

  const startTimer = () => setIsActive(true);
  const pauseTimer = () => setIsActive(false);

  const resetTimer = () => {
    setIsActive(false);
    if (mode === "study") {
      setMinutes(25);
    } else if (mode === "short") {
      setMinutes(5);
    } else {
      setMinutes(15);
    }
    setSeconds(0);
  };

  const switchMode = (newMode: "study" | "short" | "long") => {
    setIsActive(false);
    setMode(newMode);
    setSeconds(0);
    if (newMode === "study") setMinutes(25);
    else if (newMode === "short") setMinutes(5);
    else setMinutes(15);
  };

  // Calculate circular stroke values
  const totalSeconds = mode === "study" ? 25 * 60 : mode === "short" ? 5 * 60 : 15 * 60;
  const currentSecondsLeft = minutes * 60 + seconds;
  const percentageLeft = (currentSecondsLeft / totalSeconds) * 100;
  const strokeDashoffset = 282.6 - (282.6 * percentageLeft) / 100;

  return (
    <div className="space-y-8 font-sans">
      <div className="page-header">
        <h1 className="text-3xl font-heading font-bold text-slate-100 flex items-center gap-2">
          <Clock className="text-emerald-400" />
          Focus Timer
        </h1>
        <p className="text-slate-400 text-sm">
          Optimize your cognitive limits and spacing routines using interactive Pomodoro intervals.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-12 gap-6 items-center">
        {/* Timer core visual on left */}
        <div className="md:col-span-7 bg-slate-900 border border-slate-800 rounded-3xl p-8 flex flex-col items-center justify-center space-y-6 shadow-xl relative overflow-hidden min-h-[420px]">
          {/* Subtle backgrounds */}
          <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-80 h-80 bg-emerald-500/5 rounded-full blur-3xl pointer-events-none"></div>

          {/* Preset Buttons */}
          <div className="flex gap-2.5 bg-slate-950/80 p-1.5 border border-slate-800 rounded-2xl relative z-10">
            <button
              onClick={() => switchMode("study")}
              className={`px-4 py-1.5 rounded-xl text-xs font-bold tracking-wide transition-all cursor-pointer ${
                mode === "study" ? "bg-emerald-500 text-slate-950" : "text-slate-400 hover:text-slate-200"
              }`}
            >
              📖 Study Session
            </button>
            <button
              onClick={() => switchMode("short")}
              className={`px-4 py-1.5 rounded-xl text-xs font-bold tracking-wide transition-all cursor-pointer ${
                mode === "short" ? "bg-emerald-500 text-slate-950" : "text-slate-400 hover:text-slate-200"
              }`}
            >
              ☕ Short Break
            </button>
            <button
              onClick={() => switchMode("long")}
              className={`px-4 py-1.5 rounded-xl text-xs font-bold tracking-wide transition-all cursor-pointer ${
                mode === "long" ? "bg-emerald-500 text-slate-950" : "text-slate-400 hover:text-slate-200"
              }`}
            >
              🛋️ Long Break
            </button>
          </div>

          {/* Circular Countdown Progress */}
          <div className="relative w-52 h-52 flex items-center justify-center z-10 select-none">
            <svg className="absolute top-0 left-0 w-full h-full transform -rotate-90" viewBox="0 0 100 100">
              <circle
                cx="50"
                cy="50"
                r="45"
                className="stroke-slate-950"
                strokeWidth="4"
                fill="transparent"
              />
              <circle
                cx="50"
                cy="50"
                r="45"
                stroke={mode === "study" ? "#10b981" : mode === "short" ? "#3b82f6" : "#8b5cf6"}
                strokeWidth="4"
                fill="transparent"
                strokeDasharray="282.6"
                strokeDashoffset={strokeDashoffset}
                strokeLinecap="round"
                className="transition-all duration-1000"
              />
            </svg>

            {/* Numeric Display */}
            <div className="text-center space-y-1">
              <div className="text-4xl sm:text-5xl font-mono font-extrabold tracking-tight text-slate-100">
                {String(minutes).padStart(2, "0")}:{String(seconds).padStart(2, "0")}
              </div>
              <div className="text-[10px] font-bold tracking-widest text-slate-500 uppercase">
                {mode === "study" ? "Deep Focus" : "Time to Recharge"}
              </div>
            </div>
          </div>

          {/* Trigger controls */}
          <div className="flex items-center gap-4 relative z-10">
            {/* Toggle volume alerts */}
            <button
              onClick={() => setSoundEnabled(!soundEnabled)}
              className="p-2.5 rounded-xl border border-slate-800 bg-slate-950 text-slate-400 hover:text-slate-200 hover:border-slate-700 transition-colors cursor-pointer"
              title={soundEnabled ? "Disable chime" : "Enable chime alerts"}
            >
              {soundEnabled ? <Volume2 size={16} /> : <VolumeX size={16} />}
            </button>

            {isActive ? (
              <button
                onClick={pauseTimer}
                className="flex items-center gap-2 bg-amber-500 hover:bg-amber-600 text-slate-950 font-bold px-6 py-2.5 rounded-xl transition-all shadow-lg active:scale-[0.98] cursor-pointer"
              >
                <Pause size={16} fill="currentColor" />
                <span>Pause Session</span>
              </button>
            ) : (
              <button
                onClick={startTimer}
                className="flex items-center gap-2 bg-emerald-500 hover:bg-emerald-600 text-slate-950 font-bold px-6 py-2.5 rounded-xl transition-all shadow-lg active:scale-[0.98] cursor-pointer"
              >
                <Play size={16} fill="currentColor" />
                <span>Start Focus</span>
              </button>
            )}

            <button
              onClick={resetTimer}
              className="p-2.5 rounded-xl border border-slate-800 bg-slate-950 text-slate-400 hover:text-slate-200 hover:border-slate-700 transition-colors cursor-pointer"
              title="Reset Timer"
            >
              <RotateCcw size={16} />
            </button>
          </div>
        </div>

        {/* Informative Stats list on right */}
        <div className="md:col-span-5 space-y-4">
          <div className="bg-slate-900 border border-slate-800 rounded-3xl p-6 shadow-xl space-y-4">
            <h3 className="text-base font-heading font-bold text-slate-200 flex items-center gap-2">
              <Zap size={16} className="text-amber-400" />
              Focus Stats & Target
            </h3>

            <div className="space-y-4.5">
              <div className="flex items-center justify-between border-b border-slate-800 pb-3">
                <div className="space-y-0.5">
                  <span className="text-[10px] text-slate-500 uppercase font-bold tracking-wider">Completed intervals</span>
                  <p className="text-slate-300 text-sm font-semibold">Total Pomodoro Cycles</p>
                </div>
                <div className="text-2xl font-heading font-bold text-emerald-400 flex items-center gap-1.5 bg-emerald-500/10 border border-emerald-500/20 py-1 px-3 rounded-xl">
                  <CheckCircle size={16} />
                  <span>{totalSessions}</span>
                </div>
              </div>

              <div className="space-y-2">
                <span className="text-[10px] text-slate-500 uppercase font-bold tracking-wider">Academic Pro-Tip</span>
                <p className="text-xs text-slate-400 leading-relaxed font-sans">
                  The **Pomodoro Technique** utilizes a 25-minute highly focused Study Interval followed by a 5-minute Rest break. 
                </p>
                <p className="text-xs text-slate-400 leading-relaxed font-sans">
                  This mitigates visual exhaustion, builds consistent momentum, and matches cognitive capacity thresholds perfectly. After completing **4 consecutive focus blocks**, award yourself with a **Long Break (15 minutes)**!
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
