// QuizTypes.ts
export interface QuizFile {
  id: number;
  url: string;
  title: string;
  mimeType: string;
}

export interface QuizQuestion {
  id: number;
  question: string;
  options: string[];
  correctAnswer: number;
  explanation?: string;
  type?: string;
  description?: string;
  files?: QuizFile[];
}

export interface QuizSettings {
  passMarkType: "absolute" | "percentage";
  passMark: number;
  questionsPerPage: number;
  fullMark: number;
  randomize: boolean;
  showAnswers: boolean;
  showDetails: boolean;
}

export interface Quiz {
  id: number;
  title: string;
  description: string;
  questions: QuizQuestion[];
  settings: QuizSettings;
}

export interface Lesson {
  id: number;
  title: string;
  // Add other lesson properties as needed
}

export interface QuizLessonModalProps {
  visible: boolean;
  onClose: () => void;
  lesson?: Lesson;
  courseId: number;
  onQuizComplete?: (score: number, passed: boolean) => void;
}

export interface QuizQuestionProps {
  question: QuizQuestion;
  questionNumber: number;
  selectedOptionIndex?: number;
  isSubmitted: boolean;
  correctAnswer: number;
  onSelectOption: (questionId: number, optionIndex: number) => void;
}

export interface QuizDescriptionProps {
  quiz: Quiz;
}

export interface QuizResultProps {
  score: number;
  passed: boolean;
  onReset: () => void;
}

export interface QuizPaginationProps {
  currentPage: number;
  totalPages: number;
  onPageChange: (page: number) => void;
}

export interface QuizPaginationInfoProps {
  currentPage: number;
  totalPages: number;
  questionsPerPage: number;
  totalQuestions: number;
}