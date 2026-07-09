export interface Student {
  id: string;
  name: string;
  email: string;
}

export interface StudyPlanTask {
  id: string;
  day: number;
  stage: string;
  task: string;
  status: "Pending" | "Completed";
}

export interface StudyPlan {
  id: string;
  subject: string;
  examDate: string;
  totalHours: number;
  tasks: StudyPlanTask[];
}

export interface QuizQuestion {
  question: string;
  options: string[];
  answer: string;
  explanation: string;
}

export interface QuizResult {
  id: string;
  subject: string;
  score: number;
  date: string;
  totalQuestions: number;
  correctAnswers: number;
}

export interface SavedNote {
  id: string;
  subject: string;
  summary: string;
  date: string;
}

export interface Flashcard {
  id: string;
  front: string;
  back: string;
  status: "New" | "Review" | "Mastered";
  mastered?: boolean;
}

export interface DoubtMessage {
  id: string;
  role: "user" | "model";
  text: string;
  timestamp: string;
}
