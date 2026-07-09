import express from "express";
import path from "path";
import dotenv from "dotenv";
import { GoogleGenAI, Type } from "@google/genai";
import { createServer as createViteServer } from "vite";

dotenv.config();

const app = express();
const PORT = 3000;

app.use(express.json({ limit: "10mb" }));

// Initialize Gemini Client safely
const apiKey = process.env.GEMINI_API_KEY;
let ai: GoogleGenAI | null = null;

if (apiKey) {
  ai = new GoogleGenAI({
    apiKey: apiKey,
    httpOptions: {
      headers: {
        "User-Agent": "aistudio-build",
      },
    },
  });
} else {
  console.warn("WARNING: GEMINI_API_KEY environment variable is not set. AI features will operate in high-quality fallback mode.");
}

// 1. AI Study Planner endpoint
app.post("/api/ai/plan", async (req, res) => {
  const { subject, days, totalHours } = req.body;
  if (!subject) {
    return res.status(400).json({ error: "Subject is required" });
  }

  const daysNum = Number(days) || 5;
  const hoursNum = Number(totalHours) || 10;

  if (!ai) {
    return res.json({
      fallback: true,
      plan: generateFallbackPlan(subject, daysNum, hoursNum),
    });
  }

  try {
    const prompt = `Generate a daily study plan for the subject "${subject}" over ${daysNum} days, with a total of ${hoursNum} hours of study time. Return a JSON array of objects, where each object represents a day.`;

    const response = await ai.models.generateContent({
      model: "gemini-3.5-flash",
      contents: prompt,
      config: {
        systemInstruction: "You are an expert academic curriculum designer. Create a balanced, structured study plan. Break down the topic systematically over the requested number of days. Ensure tasks are concrete and include the specific hours per day (e.g., 'Study basic syntax and variables (2.0 hrs)').",
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.ARRAY,
          items: {
            type: Type.OBJECT,
            properties: {
              day: { type: Type.INTEGER, description: "The day number, starting from 1" },
              stage: { type: Type.STRING, description: "High-level theme or stage for this day (e.g., 'Foundations', 'Deep Dive', 'Revision')" },
              task: { type: Type.STRING, description: "Detailed focus and concrete study activities, with study hours included" },
            },
            required: ["day", "stage", "task"],
          },
        },
      },
    });

    const planText = response.text || "[]";
    const plan = JSON.parse(planText);
    res.json({ plan });
  } catch (err: any) {
    console.error("Gemini Plan Error:", err);
    res.json({
      fallback: true,
      error: err.message,
      plan: generateFallbackPlan(subject, daysNum, hoursNum),
    });
  }
});

// 2. AI Notes Summarizer endpoint
app.post("/api/ai/summarize", async (req, res) => {
  const { text, subject, file } = req.body;
  if (!text && !file) {
    return res.status(400).json({ error: "Text content or an uploaded file is required" });
  }

  if (!ai) {
    return res.json({
      fallback: true,
      summary: generateFallbackSummary(text || "", subject || "Study Materials"),
    });
  }

  try {
    const parts: any[] = [];
    
    // Add file inline data if provided
    if (file && file.data && file.mimeType) {
      parts.push({
        inlineData: {
          mimeType: file.mimeType,
          data: file.data
        }
      });
    }

    // Add text prompt
    let textPrompt = "";
    if (text) {
      // If text is just the attachment placeholder, don't pollute the prompt with it
      const isPlaceholder = text.startsWith("[Attached File:") && text.endsWith("]");
      if (!isPlaceholder) {
        textPrompt += `Context/Additional Notes: ${text}\n\n`;
      }
    }
    
    textPrompt += `Please analyze the attached study material and synthesize a high-quality academic summary/study guide for the subject or topic "${subject || "General Study"}".`;
    
    parts.push({ text: textPrompt });

    const response = await ai.models.generateContent({
      model: "gemini-3.5-flash",
      contents: { parts: parts },
      config: {
        systemInstruction: "You are an elite, senior academic summary and study guide assistant. Your goal is to synthesize the user's provided notes, documents, images, or audio into an extremely high-quality, comprehensive, and exhaustive academic study guide in elegant Markdown format. Do not truncate information; instead, flesh out explanations thoroughly to provide maximum value.\n\nStructure your response strictly with these six comprehensive sections:\n1) '### 📌 Concept Overview': Provide a clear, deep, high-level summary explaining the significance and core context of the material.\n2) '### 🔑 Key Terms & Definitions': List all critical academic terms in bold, followed by clear, thorough definitions.\n3) '### 💡 Core Themes & Detailed Breakdown': Provide a comprehensive, structured, and deep topic-by-topic analysis of the contents, formulas, equations, or concepts discussed.\n4) '### 🧠 Step-by-Step Explanation & Walkthrough': A detailed, plain-English conceptual walkthrough of how the concepts operate or are applied in real scenarios.\n5) '### ❓ Interactive Review Questions': Formulate 5 challenging questions. For each question, provide the answer wrapped inside a collapsible HTML details block like this: '<details class=\"mt-2 text-emerald-400 cursor-pointer\"><summary>Click to Reveal Answer</summary><p class=\"text-slate-300 mt-1\">[Detailed Answer here]</p></details>'.\n6) '### 📝 Actionable Study Plan & Next Steps': Provide bulleted, actionable next steps for mastering this topic, including study strategies and recall frequencies.",
      },
    });

    res.json({ summary: response.text });
  } catch (err: any) {
    console.error("Gemini Summarize Error:", err);
    res.json({
      fallback: true,
      error: err.message,
      summary: generateFallbackSummary(text || "", subject || "Study Materials"),
    });
  }
});

// 3. AI Custom Quiz Generator endpoint
app.post("/api/ai/quiz", async (req, res) => {
  const { topic, numQuestions } = req.body;
  if (!topic) {
    return res.status(400).json({ error: "Topic is required" });
  }

  const count = Number(numQuestions) || 3;

  if (!ai) {
    return res.json({
      fallback: true,
      questions: generateFallbackQuiz(topic, count),
    });
  }

  try {
    const prompt = `Create an interactive multiple-choice quiz of exactly ${count} questions on the topic: "${topic}". Make sure the answers perfectly match one of the exact text strings in the options array.`;

    const response = await ai.models.generateContent({
      model: "gemini-3.5-flash",
      contents: prompt,
      config: {
        systemInstruction: "You are an expert academic evaluator. Create challenging, informative multiple-choice questions. For each question, provide exactly 4 options. Include the correct answer (which must exactly match one of the elements in the options array) and a detailed educational explanation explaining why that answer is correct.",
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.ARRAY,
          items: {
            type: Type.OBJECT,
            properties: {
              question: { type: Type.STRING, description: "The clear multiple-choice question text" },
              options: {
                type: Type.ARRAY,
                items: { type: Type.STRING },
                description: "An array of exactly 4 plausible option strings",
              },
              answer: { type: Type.STRING, description: "The correct option. MUST exactly match one of the 4 options strings" },
              explanation: { type: Type.STRING, description: "A friendly, descriptive explanation of why the answer is correct" },
            },
            required: ["question", "options", "answer", "explanation"],
          },
        },
      },
    });

    const quizText = response.text || "[]";
    const questions = JSON.parse(quizText);
    res.json({ questions });
  } catch (err: any) {
    console.error("Gemini Quiz Error:", err);
    res.json({
      fallback: true,
      error: err.message,
      questions: generateFallbackQuiz(topic, count),
    });
  }
});

// 4. AI Doubt Solver chatbot endpoint
app.post("/api/ai/doubt", async (req, res) => {
  const { question, history, subject } = req.body;
  if (!question) {
    return res.status(400).json({ error: "Question is required" });
  }

  if (!ai) {
    return res.json({
      answer: getFallbackDoubtResponse(question, subject),
    });
  }

  try {
    const chatHistory = Array.isArray(history) ? history : [];
    const contents = [
      ...chatHistory.map((item: any) => ({
        role: item.role === "user" ? "user" : "model",
        parts: [{ text: item.text }],
      })),
      { role: "user", parts: [{ text: question }] },
    ];

    const response = await ai.models.generateContent({
      model: "gemini-3.5-flash",
      contents: contents,
      config: {
        systemInstruction: `You are an expert university academic tutor for ${subject || "all subjects"}. Answer the student's question clearly, systematically, and encouragingly. Use structured headings, format key code blocks with syntax highlighting where applicable, use LaTeX notation like $O(N \\log N)$ or equations for technical fields, and end with a concise '💡 Pro Study Tip' to help them master and memorize the concept.`,
      },
    });

    res.json({ answer: response.text });
  } catch (err: any) {
    console.error("Gemini Doubt Error:", err);
    res.json({
      error: err.message,
      answer: `I apologize, but I encountered an issue connecting to my core brain right now. Here is a helpful general response: \n\n${getFallbackDoubtResponse(question, subject)}`,
    });
  }
});

// 5. AI Flashcard Generator endpoint
app.post("/api/ai/flashcards", async (req, res) => {
  const { subject } = req.body;
  if (!subject) {
    return res.status(400).json({ error: "Subject or topic is required" });
  }

  if (!ai) {
    return res.json({
      fallback: true,
      flashcards: generateFallbackFlashcards(subject),
    });
  }

  try {
    const prompt = `Generate a set of 6 key educational flashcards for the subject or topic "${subject}". Each card must test a core concept, key term, acronym, or equation.`;

    const response = await ai.models.generateContent({
      model: "gemini-3.5-flash",
      contents: prompt,
      config: {
        systemInstruction: "You are a professional study aid designer. Design flashcards that promote active recall. Keep the front brief (e.g., a term, concept, or quick question) and the back clear, definitive, and easy to review.",
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.ARRAY,
          items: {
            type: Type.OBJECT,
            properties: {
              front: { type: Type.STRING, description: "The front side of the flashcard (term, question, or acronym)" },
              back: { type: Type.STRING, description: "The back side of the flashcard (definition, answer, explanation)" },
            },
            required: ["front", "back"],
          },
        },
      },
    });

    const cardsText = response.text || "[]";
    const flashcards = JSON.parse(cardsText);
    res.json({ flashcards });
  } catch (err: any) {
    console.error("Gemini Flashcards Error:", err);
    res.json({
      fallback: true,
      error: err.message,
      flashcards: generateFallbackFlashcards(subject),
    });
  }
});

// Fallback Generators to ensure offline-first robust operation
function generateFallbackPlan(subject: string, days: number, totalHours: number) {
  const hoursPerDay = (totalHours / days).toFixed(1);
  const stages = [
    "Foundational Concepts",
    "Core Theories & Formulas",
    "Practical Problem Solving",
    "Comprehensive Revision",
    "Mock Evaluation & Mastery",
  ];

  const plan = [];
  for (let i = 1; i <= days; i++) {
    const stageIdx = Math.min(Math.floor(((i - 1) / days) * stages.length), stages.length - 1);
    plan.push({
      day: i,
      stage: stages[stageIdx],
      task: `Day ${i}/${days}: Focus on ${subject} - ${stages[stageIdx]}. Review chapters, solve exercises, and draft a 5-minute explanation. (${hoursPerDay} hrs)`,
    });
  }
  return plan;
}

function generateFallbackSummary(text: string, subject: string) {
  const sentences = (text || "").split(/[.!?]+/).map(s => s.trim()).filter(s => s.length > 5);
  const title = `### 📌 Concept Overview: ${subject}`;
  const terms = sentences.length > 0
    ? sentences.slice(0, Math.min(sentences.length, 3)).map((s, idx) => `* **Key Concept ${idx + 1}**: ${s}`).join("\n")
    : "* **No text context parsed**: Switch to Advanced AI model to analyze uploaded documents or images.";
  const takeaways = sentences.length > 3
    ? sentences.slice(Math.min(sentences.length, 3), Math.min(sentences.length, 6)).map(s => `* ${s}`).join("\n")
    : "* Review structural chapters carefully.\n* Solve practice problems systematically.";

  return `
${title}
${sentences.length > 0 ? "This study guide was compiled with local intelligence based on the provided notes." : "Upload standard text or activate Advanced AI for complete file parsing of PDFs, images, or audio."}

### 🔑 Key Terms & Definitions
${terms}

### 💡 Key Takeaways
${takeaways}
`;
}

function generateFallbackQuiz(topic: string, count: number) {
  const sampleQuizzes: Record<string, any[]> = {
    python: [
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
    dbms: [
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
    ],
    os: [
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
    ],
  };

  const key = topic.toLowerCase();
  if (key.includes("python") && sampleQuizzes.python) return sampleQuizzes.python.slice(0, count);
  if (key.includes("dbms") || key.includes("database") && sampleQuizzes.dbms) return sampleQuizzes.dbms.slice(0, count);
  if (key.includes("os") || key.includes("operating") && sampleQuizzes.os) return sampleQuizzes.os.slice(0, count);

  // Generic generator
  const genericPlan = [];
  for (let i = 1; i <= count; i++) {
    genericPlan.push({
      question: `Fallback Question ${i}: What is the core definition of "${topic}"?`,
      options: [
        `Option A: A major design pattern relating to ${topic}`,
        `Option B: A structural, scalable implementation of ${topic}`,
        `Option C: A modern paradigm specializing in ${topic}`,
        `Option D: All of the above options are correct`,
      ],
      answer: `Option D: All of the above options are correct`,
      explanation: `Option D is the most holistic description of ${topic}, capturing its scalable and modern implementation paradigms.`,
    });
  }
  return genericPlan;
}

function generateFallbackFlashcards(subject: string) {
  const defaultCards = [
    { front: `What is the core purpose of ${subject}?`, back: `To provide a structural and robust conceptual framework for studying this subject matter.` },
    { front: `What is a fundamental law/rule in ${subject}?`, back: `Consistent review, active recall, and active practice key to long-term memory mastery.` },
    { front: `Define 'Efficiency' in the context of ${subject}.`, back: `Achieving the maximum knowledge transfer and memory consolidation with minimal cognitive friction.` },
    { front: `List 2 key strategies to master ${subject}.`, back: `1) Spaced repetition intervals. \n2) Feynman Technique (teaching the concept simply to a peer).` },
    { front: `What is the Pareto Principle (80/20 Rule) for ${subject}?`, back: `80% of exam outcomes often derive from understanding the core 20% of foundational principles.` },
    { front: `How do you handle complex topics in ${subject}?`, back: `Break them down into micro-concepts and test your understanding with active questions immediately.` },
  ];
  return defaultCards;
}

function getFallbackDoubtResponse(question: string, subject?: string) {
  return `### 💡 Academic Response
Thank you for your question on **${subject || "General Study"}**!

**Doubt Analysis**:
You asked: "${question}"

**Core Explanation**:
This topic is highly relevant. To solve it, break down the core components:
1. **Identify the Core Concepts**: Examine the key definitions and how they tie together.
2. **Apply Analytical Steps**: Work through the theory step-by-step.
3. **Practice Active Application**: Code it, sketch a table, or formulate the process yourself.

*Example*:
If we study this system under peak load, we analyze bounds like $O(1)$ versus $O(N)$ to determine optimal scaling.

### 💡 Pro Study Tip
Create an active flashcard representing this specific doubt. Test yourself again in exactly 24 hours to reinforce your neural connections!`;
}

// Vite and static serving integration
async function startServer() {
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
    console.log("Vite development middleware integrated.");
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
    console.log("Serving static production assets from dist/.");
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running successfully on http://localhost:${PORT}`);
  });
}

startServer();
