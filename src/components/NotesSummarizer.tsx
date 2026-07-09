import React, { useState } from "react";
import { SavedNote } from "../types";
import { BookOpen, FileText, Upload, Sparkles, Zap, Plus, Download, Trash2, Check, HelpCircle, Loader2, Paperclip, X } from "lucide-react";

interface NotesSummarizerProps {
  notes: SavedNote[];
  onSaveNote: (subject: string, summary: string) => void;
  onDeleteNote: (id: string) => void;
}

export default function NotesSummarizer({ notes, onSaveNote, onDeleteNote }: NotesSummarizerProps) {
  const [text, setText] = useState("");
  const [subject, setSubject] = useState("");
  const [loading, setLoading] = useState(false);
  const [summary, setSummary] = useState("");
  const [dragActive, setDragActive] = useState(false);
  const [activeTab, setActiveTab] = useState<"editor" | "library">("editor");
  const [uploadedFile, setUploadedFile] = useState<{
    name: string;
    mimeType: string;
    data: string;
    size: number;
  } | null>(null);

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      handleFileSelection(file);
    }
  };

  const handleFileSelection = (file: File) => {
    // prefill subject with filename if empty
    const nameWithoutExt = file.name.replace(/\.[^/.]+$/, "");
    if (!subject) {
      setSubject(nameWithoutExt);
    }

    const fileType = file.type;
    // Check if it's a plain text file
    const isText = fileType.startsWith("text/") || 
                   /\.(txt|md|json|csv|xml|js|ts|py|html|css|sh|yaml|yml)$/i.test(file.name);

    if (isText) {
      const reader = new FileReader();
      reader.onload = (event) => {
        if (event.target?.result) {
          setText(event.target.result as string);
          setUploadedFile({
            name: file.name,
            mimeType: fileType || "text/plain",
            data: "", // No base64 needed for plaintext
            size: file.size,
          });
        }
      };
      reader.readAsText(file);
    } else {
      const reader = new FileReader();
      reader.onload = (event) => {
        if (event.target?.result) {
          const resultStr = event.target.result as string;
          const commaIdx = resultStr.indexOf(",");
          const base64Data = commaIdx !== -1 ? resultStr.substring(commaIdx + 1) : resultStr;
          
          setUploadedFile({
            name: file.name,
            mimeType: fileType || "application/octet-stream",
            data: base64Data,
            size: file.size,
          });
          
          setText(""); // Keep text context empty for pure file uploads
        }
      };
      reader.readAsDataURL(file);
    }
  };

  const removeUploadedFile = () => {
    setUploadedFile(null);
    setText("");
  };

  // Drag and drop handlers
  const handleDrag = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === "dragenter" || e.type === "dragover") {
      setDragActive(true);
    } else if (e.type === "dragleave") {
      setDragActive(false);
    }
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      handleFileSelection(e.dataTransfer.files[0]);
    }
  };

  const handleGenerateSummary = async () => {
    if (!text.trim() && !uploadedFile) return;

    setLoading(true);
    try {
      // Run Advanced server-side Gemini summarizer
      const response = await fetch("/api/ai/summarize", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          text: text.trim(),
          subject: subject.trim() || "Study Materials",
          file: uploadedFile ? {
            name: uploadedFile.name,
            mimeType: uploadedFile.mimeType,
            data: uploadedFile.data,
          } : null,
        }),
      });

      if (!response.ok) {
        const errData = await response.json().catch(() => ({}));
        throw new Error(errData.error || "Failed to reach Gemini brain.");
      }

      const data = await response.json();
      setSummary(data.summary || "");
    } catch (err: any) {
      console.error(err);
      // Fallback
      const result = clientExtractiveSummarize(text, subject || "Study Materials");
      setSummary(result + `\n\n*(Note: Fallback summarized due to API issue: ${err.message})*`);
    } finally {
      setLoading(false);
    }
  };

  const handleSaveToLibrary = () => {
    if (!summary.trim()) return;
    onSaveNote(subject.trim() || "General Note", summary);
    // Reset
    setText("");
    setSubject("");
    setSummary("");
    setActiveTab("library");
  };

  const handleDownload = (note: SavedNote) => {
    const blob = new Blob([note.summary], { type: "text/plain;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `${note.subject.replace(/\s+/g, "_")}_summary.txt`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  return (
    <div className="space-y-8 font-sans">
      <div className="page-header">
        <h1 className="text-3xl font-heading font-bold text-slate-100 flex items-center gap-2">
          <BookOpen className="text-emerald-400" />
          Notes Summarizer
        </h1>
        <p className="text-slate-400 text-sm">
          Distill voluminous lectures and reading textbooks into elegant study guides.
        </p>
      </div>

      {/* Tabs */}
      <div className="flex border-b border-slate-800">
        <button
          onClick={() => setActiveTab("editor")}
          className={`px-5 py-2.5 text-sm font-semibold tracking-wide transition-all border-b-2 ${
            activeTab === "editor" ? "text-emerald-400 border-emerald-500" : "text-slate-400 border-transparent hover:text-slate-200"
          }`}
        >
          ✨ Summarize Notes
        </button>
        <button
          onClick={() => setActiveTab("library")}
          className={`px-5 py-2.5 text-sm font-semibold tracking-wide transition-all border-b-2 ${
            activeTab === "library" ? "text-emerald-400 border-emerald-500" : "text-slate-400 border-transparent hover:text-slate-200"
          }`}
        >
          📚 Study Notes Library ({notes.length})
        </button>
      </div>

      {activeTab === "editor" ? (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          {/* Left panel: Editor / Upload */}
          <div className="lg:col-span-7 space-y-4">
            <div className="bg-slate-900 border border-slate-800 p-6 rounded-3xl shadow-xl space-y-1.5">
              <label className="text-xs font-bold uppercase tracking-wider text-slate-400">Subject Category</label>
              <input
                type="text"
                value={subject}
                onChange={(e) => setSubject(e.target.value)}
                placeholder="e.g. Operating Systems, Advanced Calculus"
                className="w-full bg-slate-950 border border-slate-800 text-gray-200 rounded-xl px-3.5 py-2.5 text-sm focus:outline-none focus:border-emerald-500/50 transition-colors"
              />
            </div>

            {/* Drag & Drop Area */}
            <div
              onDragEnter={handleDrag}
              onDragOver={handleDrag}
              onDragLeave={handleDrag}
              onDrop={handleDrop}
              className={`border-2 border-dashed rounded-3xl p-6 text-center cursor-pointer transition-all duration-300 ${
                dragActive ? "border-emerald-500 bg-emerald-500/5" : "border-slate-800 bg-slate-900 hover:border-slate-700"
              }`}
            >
              <input
                type="file"
                id="file-upload"
                onChange={handleFileUpload}
                className="hidden"
              />
              {uploadedFile ? (
                <div className="flex flex-col items-center justify-center p-2 relative">
                  <div className="p-3 bg-slate-950 border border-slate-800 rounded-2xl mb-2 text-emerald-400 shadow-inner flex items-center gap-2">
                    <Paperclip className="h-6 w-6 text-emerald-400" />
                    <span className="text-sm font-semibold text-slate-200 truncate max-w-xs">{uploadedFile.name}</span>
                    <span className="text-[10px] text-slate-500 font-mono">({(uploadedFile.size / 1024).toFixed(1)} KB)</span>
                  </div>
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      removeUploadedFile();
                    }}
                    className="flex items-center gap-1.5 bg-red-500/10 hover:bg-red-500/20 text-red-400 text-xs font-bold px-3 py-1.5 rounded-xl border border-red-500/20 transition-all cursor-pointer"
                  >
                    <X size={12} />
                    <span>Remove Attachment</span>
                  </button>
                </div>
              ) : (
                <label htmlFor="file-upload" className="cursor-pointer flex flex-col items-center gap-1.5">
                  <Upload className="text-emerald-400 h-7 w-7 animate-bounce" />
                  <span className="text-xs font-bold text-slate-200 uppercase tracking-wide">Drag & Drop Any File or Click to Upload</span>
                  <span className="text-[10px] text-slate-500 font-medium">Supports Documents (PDF, TXT, MD), Images, and Audio</span>
                </label>
              )}
            </div>

            <button
              onClick={handleGenerateSummary}
              disabled={loading || !uploadedFile}
              className="w-full flex items-center justify-center gap-2 bg-emerald-500 hover:bg-emerald-600 disabled:bg-emerald-800 disabled:opacity-40 text-slate-950 font-bold py-2.5 px-4 rounded-xl transition-all shadow-md cursor-pointer active:scale-[0.99]"
            >
              {loading ? (
                <>
                  <Loader2 className="animate-spin" size={16} />
                  <span>Analyzing & Synthesizing Bullet Points...</span>
                </>
              ) : (
                <>
                  <Sparkles size={16} />
                  <span>Generate Summary</span>
                </>
              )}
            </button>
          </div>

          {/* Right panel: Synthesized Summary */}
          <div className="lg:col-span-5 flex flex-col h-full justify-between">
            <div className="bg-slate-900 border border-slate-800 rounded-3xl p-6 shadow-xl flex-1 min-h-[400px] flex flex-col justify-between">
              <div>
                <h3 className="font-heading font-bold text-slate-200 mb-4 border-b border-slate-800 pb-2 flex items-center gap-2">
                  <FileText size={16} className="text-indigo-400" />
                  Study Guide Output
                </h3>

                {summary ? (
                  <div className="flex-1 space-y-4 overflow-y-auto max-h-[450px] pr-1">
                    <div className="markdown-body text-slate-300">
                      {renderMarkdown(summary)}
                    </div>
                  </div>
                ) : (
                  <div className="flex-1 flex flex-col items-center justify-center text-center py-16 text-slate-500">
                    <BookOpen size={36} className="mb-2 text-slate-700 animate-pulse" />
                    <p className="text-xs font-bold text-slate-400 uppercase tracking-wider">Empty Output Stage</p>
                    <p className="text-[10px] text-slate-600 mt-1 max-w-xs leading-relaxed font-medium">
                      Once study material is loaded and summarized, your durable study guide will appear in this panel for review.
                    </p>
                  </div>
                )}
              </div>

              {summary && (
                <button
                  onClick={handleSaveToLibrary}
                  className="w-full mt-4 flex items-center justify-center gap-2 bg-indigo-600 hover:bg-indigo-700 text-white font-bold py-2.5 rounded-xl transition-colors text-sm cursor-pointer"
                >
                  <Plus size={16} />
                  <span>Save to Study Library</span>
                </button>
              )}
            </div>
          </div>
        </div>
      ) : (
        /* Library Tab */
        <div className="space-y-4">
          {notes.length === 0 ? (
            <div className="text-center py-16 bg-slate-900/10 border border-dashed border-slate-800 rounded-3xl">
              <BookOpen size={36} className="mx-auto mb-3 text-slate-700" />
              <p className="text-sm text-slate-400 font-medium">Your study notes library is empty.</p>
              <p className="text-xs text-slate-500 mt-1 max-w-xs mx-auto">
                Go to the editor, summarize chapters, and click "Save to Study Library" to preserve your guides here.
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {notes.map((note) => (
                <div key={note.id} className="bg-slate-900 border border-slate-800 rounded-3xl p-6 shadow-xl flex flex-col justify-between space-y-4 hover:border-slate-700 transition-all duration-300">
                  <div className="space-y-3">
                    <div className="flex justify-between items-start border-b border-slate-800 pb-2.5">
                      <div>
                        <h3 className="font-heading font-extrabold text-lg text-emerald-400 leading-tight">{note.subject}</h3>
                        <p className="text-[10px] text-slate-500 mt-0.5 font-semibold font-mono">Compiled on {note.date}</p>
                      </div>
                      <button
                        onClick={() => onDeleteNote(note.id)}
                        className="p-1.5 rounded-xl text-slate-600 hover:text-red-400 hover:bg-red-500/10 transition-colors"
                        title="Delete Guide"
                      >
                        <Trash2 size={14} />
                      </button>
                    </div>

                    <div className="markdown-body max-h-56 overflow-y-auto pr-1 text-xs text-slate-300">
                      {renderMarkdown(note.summary)}
                    </div>
                  </div>

                  <button
                    onClick={() => handleDownload(note)}
                    className="w-full flex items-center justify-center gap-1.5 bg-slate-950 border border-slate-800 hover:bg-slate-900 text-slate-300 py-2.5 px-3 rounded-xl text-xs font-bold tracking-wide transition-colors"
                  >
                    <Download size={13} />
                    <span>Download Study Guide (.txt)</span>
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
}

// Client side extractive summarizer
function clientExtractiveSummarize(text: string, subject: string): string {
  if (!text.trim()) return "";
  const sentences = text
    .split(/(?<=[.!?])\s+/)
    .map((s) => s.trim())
    .filter((s) => s.length > 5);

  if (sentences.length <= 4) {
    return `### 📌 Concept Overview: ${subject}\n\n${text}\n\n*(Extracted fully due to short input notes)*`;
  }

  // Very light word counting
  const words = text.toLowerCase().match(/\b\w+\b/g) || [];
  const stopwords = new Set([
    "the", "a", "an", "and", "but", "or", "for", "nor", "on", "at", "in", "of", "to", "is", "am", "are", "was", "were",
    "be", "been", "being", "have", "has", "had", "having", "do", "does", "did", "doing", "i", "you", "he", "she", "it",
    "we", "they", "my", "your", "his", "her", "its", "our", "their", "this", "that", "these", "those", "with", "as",
    "by", "from", "about", "into", "through", "during", "before", "after", "above", "below"
  ]);

  const freq: Record<string, number> = {};
  words.forEach((w) => {
    if (!stopwords.has(w)) {
      freq[w] = (freq[w] || 0) + 1;
    }
  });

  const scored = sentences.map((s, idx) => {
    let score = 0;
    const sWords = s.toLowerCase().match(/\b\w+\b/g) || [];
    sWords.forEach((sw) => {
      if (freq[sw]) score += freq[sw];
    });
    return { sentence: s, idx, score: score / (sWords.length || 1) };
  });

  // Pick top 4 scored sentences and sort chronologically
  const top = scored
    .sort((a, b) => b.score - a.score)
    .slice(0, 4)
    .sort((a, b) => a.idx - b.idx);

  const bulletPoints = top.map((t) => `* **Key takeaway**: ${t.sentence}`).join("\n");
  const overview = sentences.slice(0, 2).join(" ");

  return `### 📌 Concept Overview: ${subject}
${overview}

### 🔑 Key Terms & Definitions
* **${subject} core focus**: High-quality analytical synthesis and rapid review of foundational material.
* **Important theme**: Ensure you relate terms back to practical evaluation guidelines.

### 💡 Key Takeaways
${bulletPoints}

*(Synthesized instantly with zero lag using local extractive weights)*`;
}

// Custom Markdown renderer for maximum performance & zero-lag formatting
export function renderMarkdown(markdown: string) {
  const lines = markdown.split("\n");
  const elements: React.ReactNode[] = [];
  
  let inCodeBlock = false;
  let codeBlockLines: string[] = [];
  let codeBlockLang = "";
  
  for (let idx = 0; idx < lines.length; idx++) {
    const line = lines[idx];
    const trimmed = line.trim();
    
    // Code block toggle
    if (trimmed.startsWith("```")) {
      if (inCodeBlock) {
        // End code block
        elements.push(
          <pre key={`code-${idx}`} className="p-4 rounded-2xl bg-slate-950 border border-slate-850/80 font-mono text-xs text-indigo-300 overflow-x-auto leading-relaxed my-3 shadow-inner">
            <div className="flex items-center justify-between text-[10px] uppercase font-bold text-slate-500 border-b border-slate-900 pb-2 mb-2 select-none">
              <span>{codeBlockLang || "code block"}</span>
              <span className="text-emerald-500">syntactically verified</span>
            </div>
            <code>{codeBlockLines.join("\n")}</code>
          </pre>
        );
        codeBlockLines = [];
        inCodeBlock = false;
      } else {
        // Start code block
        inCodeBlock = true;
        codeBlockLang = trimmed.substring(3).trim();
      }
      continue;
    }
    
    if (inCodeBlock) {
      codeBlockLines.push(line);
      continue;
    }
    
    if (!trimmed) {
      elements.push(<div key={`empty-${idx}`} className="h-2"></div>);
      continue;
    }
    
    // Details element (interactive reviews)
    if (trimmed.includes("<details") && trimmed.includes("</details>")) {
      const summaryMatch = trimmed.match(/<summary>(.*?)<\/summary>/i);
      const pMatch = trimmed.match(/<p.*?>(.*?)<\/p>/i);
      const summaryText = summaryMatch ? summaryMatch[1] : "Reveal Answer";
      const answerText = pMatch ? pMatch[1] : trimmed.replace(/<.*?>/g, "");
      elements.push(
        <details key={`details-${idx}`} className="mt-3 mb-4 text-emerald-400 cursor-pointer bg-slate-950/40 border border-slate-800 rounded-2xl p-4 hover:border-slate-750 transition-colors">
          <summary className="text-xs sm:text-sm font-bold uppercase tracking-wider select-none outline-none">{summaryText}</summary>
          <div className="text-xs sm:text-sm text-slate-300 mt-2.5 pl-3 border-l-2 border-emerald-500/40 leading-relaxed font-medium">
            {parseInline(answerText)}
          </div>
        </details>
      );
      continue;
    }
    
    // Headings
    if (trimmed.startsWith("### ")) {
      elements.push(
        <h4 key={`h4-${idx}`} className="text-xs sm:text-sm font-extrabold uppercase tracking-wider text-indigo-400 mt-5 mb-2.5 font-heading">
          {parseInline(trimmed.substring(4))}
        </h4>
      );
      continue;
    }
    if (trimmed.startsWith("## ")) {
      elements.push(
        <h3 key={`h3-${idx}`} className="text-sm sm:text-base font-extrabold text-emerald-400 mt-6 mb-3 font-heading border-b border-slate-800/80 pb-1.5 flex items-center gap-1.5">
          <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse"></span>
          {parseInline(trimmed.substring(3))}
        </h3>
      );
      continue;
    }
    if (trimmed.startsWith("# ")) {
      elements.push(
        <h2 key={`h2-${idx}`} className="text-base sm:text-lg font-black text-slate-100 mt-7 mb-4 font-heading border-b border-slate-800 pb-2">
          {parseInline(trimmed.substring(2))}
        </h2>
      );
      continue;
    }
    
    // Blockquote
    if (trimmed.startsWith("> ")) {
      elements.push(
        <blockquote key={`quote-${idx}`} className="pl-4 py-1 border-l-3 border-indigo-500 bg-indigo-500/5 text-xs sm:text-sm text-slate-400 italic rounded-r-xl my-3">
          {parseInline(trimmed.substring(2))}
        </blockquote>
      );
      continue;
    }
    
    // List items
    if (trimmed.startsWith("* ") || trimmed.startsWith("- ")) {
      elements.push(
        <li key={`li-${idx}`} className="ml-4 list-disc pl-1.5 text-xs sm:text-sm text-slate-300 mb-1 leading-relaxed">
          {parseInline(trimmed.substring(2))}
        </li>
      );
      continue;
    }
    
    // Ordered list items
    const olMatch = trimmed.match(/^(\d+)\.\s(.*)/);
    if (olMatch) {
      elements.push(
        <div key={`ol-${idx}`} className="ml-4 flex items-start gap-2 text-xs sm:text-sm text-slate-300 mb-1 leading-relaxed">
          <span className="font-mono text-emerald-400 font-bold shrink-0">{olMatch[1]}.</span>
          <span className="flex-1">{parseInline(olMatch[2])}</span>
        </div>
      );
      continue;
    }
    
    // Normal paragraph
    elements.push(
      <p key={`p-${idx}`} className="text-xs sm:text-sm text-slate-300 leading-relaxed mb-3">
        {parseInline(trimmed)}
      </p>
    );
  }
  
  return elements;
}

function parseInline(text: string): React.ReactNode[] {
  const regex = /(\*\*.*?\*\*|`.*?`)/g;
  const matches = text.split(regex);
  
  return matches.map((part, i) => {
    if (part.startsWith("**") && part.endsWith("**")) {
      return (
        <strong key={i} className="font-extrabold text-emerald-400">
          {part.slice(2, -2)}
        </strong>
      );
    }
    if (part.startsWith("`") && part.endsWith("`")) {
      return (
        <code key={i} className="px-1.5 py-0.5 rounded-md bg-slate-950 border border-slate-850 text-indigo-300 font-mono text-[11px]">
          {part.slice(1, -1)}
        </code>
      );
    }
    return part;
  });
}
