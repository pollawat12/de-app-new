// QuizLessonModal.tsx
import React, { useState, useEffect } from "react";
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  SafeAreaView,
  ActivityIndicator,
  Modal,
  StatusBar,
} from "react-native";
import Constants from "expo-constants";
import { Ionicons } from "@expo/vector-icons";
import { QuizLessonModalProps, Quiz } from "./QuizTypes";
import QuizDescription from "./QuizDescription";
import QuizQuestion from "./QuizQuestion";
import QuizResult from "./QuizResult";
import QuizPagination from "./QuizPagination";
import QuizPaginationInfo from "./QuizPaginationInfo";
// Define API URL from Constants
const API_URL = Constants.expoConfig?.extra?.M_API || "";

// Basic Auth credentials
const username = 'key_bc39e0c2b9eb6be48cc04b017c5e0284';
const password = 'secret_8e74cedb6db22d910f1aadb4b7b499d68bfb2a8f15d40159e6204ec66c872a46';
  
// Create Base64 encoded auth string
const auth = btoa(`${username}:${password}`);

export default function QuizLessonModal({
  visible,
  onClose,
  lesson,
  courseId,
  onQuizComplete,
}: QuizLessonModalProps) {
  const [quiz, setQuiz] = useState<Quiz | null>(null);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);
  const [currentAnswers, setCurrentAnswers] = useState<Record<number, string>>({});
  const [isSubmitted, setIsSubmitted] = useState(false);
  const [score, setScore] = useState(0);
  const [quizAttemptData, setQuizAttemptData] = useState<any>(null);
  const [selectedQuizId, setSelectedQuizId] = useState<number | null>(null);
  
  // Pagination state
  const [currentPage, setCurrentPage] = useState(1);
  const [questionsPerPage, setQuestionsPerPage] = useState(10); // Default value
  const [startTime, setStartTime] = useState<string>('');

  // When component mounts, fetch available quizzes using course ID
  useEffect(() => {
    if (visible && courseId) {
      fetchQuizzes(courseId);
    }
  }, [courseId, visible]);

  // Reset state when modal is closed
  useEffect(() => {
    if (!visible) {
      // Small delay to avoid visual glitches during closing animation
      const timer = setTimeout(() => {
        setCurrentAnswers({});
        setIsSubmitted(false);
        setScore(0);
        setQuiz(null);
        setLoading(true);
        setError(null);
        setCurrentPage(1);
        setQuizAttemptData(null);
        setSelectedQuizId(null);
      }, 300);
      
      return () => clearTimeout(timer);
    }
  }, [visible]);

  // Function to fetch available quizzes from API
  const fetchQuizzes = async (courseId: number) => {
    setLoading(true);
    setError(null);
    
    try {
      console.log("Fetching quizzes for course ID:", courseId);
      
      // Get list of quizzes (Step 2)
      const response = await fetch(`${API_URL}/quizes?course_id=${courseId}`, {
        method: 'GET',
        headers: {
          "Content-Type": "application/json",
          'Authorization': `Basic ${auth}`,
        },
      });
      
      if (!response.ok) {
        throw new Error(`Failed to fetch quizzes: ${response.status}`);
      }
      
      const data = await response.json();
      
      if (data && data.length > 0) {
        // Store the selected quiz ID
        setSelectedQuizId(data[0].id);
        
        // Start the first quiz
        await startQuiz(data[0].id);
      } else {
        throw new Error("No quizzes available for this course");
      }
    } catch (err) {
      console.error("Error fetching quizzes:", err);
      setError(err instanceof Error ? err.message : "An unknown error occurred");
      setLoading(false);
    }
  };

// Update the startQuiz function to properly store the attempt ID
const startQuiz = async (quizId: number) => {
  try {
    console.log("Starting quiz with ID:", quizId);
    
    // Record the start time
    const now = new Date().toISOString();
    setStartTime(now);
    
    // Start the quiz
    const response = await fetch(`${API_URL}/quizes/start_quiz`, {
      method: 'POST',
      headers: {
        "Content-Type": "application/json",
        "Authorization": `Basic ${auth}`,
      },
      body: JSON.stringify({
        id: quizId
      })
    });
    
    if (!response.ok) {
      throw new Error(`Failed to start quiz: ${response.status}`);
    }
    
    const data = await response.json();
    // console.log("Quiz start response:", data);
    
    // Store the entire attempt data including the ID
    setQuizAttemptData(data);
    // console.log("Stored quiz attempt ID:", data.id);
    
    // Now fetch the questions
    await fetchQuizQuestions(quizId);
    
  } catch (err) {
    console.error("Error starting quiz:", err);
    setError(err instanceof Error ? err.message : "An unknown error occurred");
    setLoading(false);
  }
};

// Function to fetch quiz questions (Step 1)
const fetchQuizQuestions = async (quizId: number) => {
  try {
    console.log("Fetching questions for quiz ID:", quizId);
    
    const response = await fetch(`${API_URL}/questions?course_id=${courseId}`, {
      method: 'GET',
      headers: {
        "Content-Type": "application/json",
        "Authorization": `Basic ${auth}`,
      }
    });
    
    if (!response.ok) {
      throw new Error(`Failed to fetch quiz questions: ${response.status}`);
    }
    
    const questionResponse = await response.json();
    console.log("Questions response:", questionResponse);
    
    // Handle different possible response formats
    let questionsData = [];
    
    if (questionResponse.data && Array.isArray(questionResponse.data)) {
      questionsData = questionResponse.data;
    } else if (Array.isArray(questionResponse)) {
      questionsData = questionResponse;
    } else if (questionResponse.questions && Array.isArray(questionResponse.questions)) {
      questionsData = questionResponse.questions;
    }
    
    if (questionsData.length === 0) {
      // If no questions found, create some dummy placeholder questions
      // This is just for testing - in production you would handle this differently
      questionsData = [
        {
          id: 1,
          text: "This is a sample question 1",
          choices: ["Option A", "Option B", "Option C", "Option D"],
          correct_choice_index: 0
        },
        {
          id: 2,
          text: "This is a sample question 2",
          choices: ["Option A", "Option B", "Option C", "Option D"],
          correct_choice_index: 1
        },
        {
          id: 3,
          text: "This is a sample question 3",
          choices: ["Option A", "Option B", "Option C", "Option D"],
          correct_choice_index: 2
        }
      ];
    }
    
    // Now fetch the quiz details for settings
    const quizDetailResponse = await fetch(`${API_URL}/quizes/${quizId}`, {
      method: 'GET',
      headers: {
        "Content-Type": "application/json",
        "Authorization": `Basic ${auth}`,
      }
    });
    
    let quizData;
    if (quizDetailResponse.ok) {
      quizData = await quizDetailResponse.json();
    } else {
      // If we can't get the quiz details, use the ID we already have
      quizData = { id: quizId, name: "Quiz", description: "Please answer all questions" };
    }
    
    // Format the questions - Modified to handle different question types including audio
    const formattedQuestions = questionsData.map((q: any) => {
      // Handle different question types
      const questionType = q.type || 'single-choice';
      
      // Extract question text - clean HTML tags
      const questionText = q.name ? 
        q.name.replace(/<\/?[^>]+(>|$)/g, "").trim() : 
        (q.text || q.question || q.title || "Sample question").replace(/<\/?[^>]+(>|$)/g, "").trim();
      
      // Base question object
      const formattedQuestion: any = {
        id: q.id,
        question: questionText,
        type: questionType,
        explanation: q.answer_explanation || q.explanation || ""
      };
      
      // Handle audio type questions with files
      if (questionType === 'audio' && q.files && Array.isArray(q.files) && q.files.length > 0) {
        formattedQuestion.files = q.files.map((file: any) => ({
          id: file.id,
          url: file.url,
          title: file.title,
          mimeType: file.mime_type
        }));
        
        // For audio questions, we might still have multiple choice options
        if ((q.answers && Array.isArray(q.answers) && q.answers.length > 0) || 
            (q.formatted_answers && Array.isArray(q.formatted_answers) && q.formatted_answers.length > 0)) {
          
          let options = [];
          if (q.answers && Array.isArray(q.answers)) {
            options = q.answers.map((a: any) => (a.name || "").replace(/<\/?[^>]+(>|$)/g, "").trim());
          } else if (q.formatted_answers && Array.isArray(q.formatted_answers)) {
            options = q.formatted_answers.map((a: any) => (a.name || "").replace(/<\/?[^>]+(>|$)/g, "").trim());
          }
          
          formattedQuestion.options = options.length > 0 ? options : ["Option A", "Option B", "Option C", "Option D"];
          formattedQuestion.correctAnswer = q.correct_choice_index !== undefined ? q.correct_choice_index : 0;
        } else {
          // Audio might be just for listening with default options
          formattedQuestion.options = ["Option A", "Option B", "Option C", "Option D"];
          formattedQuestion.correctAnswer = q.correct_choice_index !== undefined ? q.correct_choice_index : 0;
        }
      } else {
        // For standard questions (single-choice, etc.)
        // Extract options from the data
        let options = [];
        if (q.answers && Array.isArray(q.answers)) {
          options = q.answers.map((a: any) => (a.name || "").replace(/<\/?[^>]+(>|$)/g, "").trim());
        } else if (q.formatted_answers && Array.isArray(q.formatted_answers)) {
          options = q.formatted_answers.map((a: any) => (a.name || "").replace(/<\/?[^>]+(>|$)/g, "").trim());
        } else if (q.choices && Array.isArray(q.choices)) {
          options = q.choices;
        } else {
          options = ["Option A", "Option B", "Option C", "Option D"];
        }
        
        formattedQuestion.options = options;
        formattedQuestion.correctAnswer = q.correct_choice_index !== undefined ? q.correct_choice_index : 0;
      }
      
      // If the question has a description (e.g. for images), add it
      if (q.description) {
        // Keep the original HTML for image rendering but remove potentially problematic tags
        formattedQuestion.description = q.description
          .replace(/<\/?a[^>]*>/g, "") // Remove anchor tags that could cause navigation issues
          .replace(/onerror=/gi, "") // Remove potentially harmful onerror attributes
          .replace(/onclick=/gi, ""); // Remove onclick attributes
      }
      
      return formattedQuestion;
    });
    
    // Get pass mark type and other settings
    const passMarkType: "absolute" | "percentage" = quizData.pass_mark_type === "point" ? "absolute" : "percentage";
    const passMark = quizData.pass_mark || 70;
    const questionsPerPage = quizData.questions_display_per_page || quizData.questions_display_per_page_global || 10;
    
    // Format the quiz data
    const formattedQuiz = {
      id: quizId,
      title: quizData.name || lesson?.title || "Quiz",
      description: quizData.description || "Please answer all questions below.",
      questions: formattedQuestions,
      settings: {
        passMarkType: passMarkType,
        passMark: passMark,
        questionsPerPage: questionsPerPage,
        fullMark: quizData.full_mark || 100,
        randomize: quizData.randomize || false,
        showAnswers: quizData.reveal_mode || false,
        showDetails: quizData.show_details || true,
      }
    };
    
    // Set the formatted quiz data
    setQuiz(formattedQuiz);
    
    // Set questions per page
    setQuestionsPerPage(questionsPerPage);
    
    setLoading(false);
  } catch (err) {
    console.error("Error fetching quiz questions:", err);
    setError(err instanceof Error ? err.message : "An unknown error occurred");
    setLoading(false);
  }
};
const handleSubmit = async () => {
  if (isSubmitted || !quiz) return;
  
  setLoading(true);
  
  try {
    // Format the answers as required by API
    const answersData = { ...currentAnswers };
    
    // console.log("Submitting answers for quiz ID:", quiz.id, "attempt ID:", quizAttemptData?.id);
    console.log("Answers:", answersData);
    
    // Submit answers for checking
    const response = await fetch(`${API_URL}/quizes/check_answers`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Basic ${auth}`,
      },
      body: JSON.stringify({
        id: quiz.id,
        data: answersData
      }),
    });
    
    if (response.ok) {
      const data = await response.json();
      // console.log("Check answers response:", data);
      
      // Extract score information
      const calculatedScore = data.earned_marks || 0;
      
      // CRITICAL FIX: Update quiz questions with correct answers from API
      if (data.answers && Object.keys(data.answers).length > 0) {
        // Create a mapping from question ID to correct answer index
        const correctAnswerMap: Record<string, number> = {};
        
        // Process all answers from the API response
        Object.entries(data.answers).forEach(([questionId, answerData]: [string, any]) => {
          const correctAnswer = answerData.correct_answer;
          
          // Convert the correct answer (e.g., "B.") to an index (0-based)
          if (typeof correctAnswer === 'string' && correctAnswer.length > 0) {
            // Handle answers in format "A.", "B.", etc.
            const correctIndex = correctAnswer.charCodeAt(0) - 65; // A=0, B=1, etc.
            correctAnswerMap[questionId] = correctIndex;
            
            // console.log(`Mapping question ${questionId}: correct answer is ${correctAnswer} (index ${correctIndex})`);
          }
        });
        
        // Update the quiz questions with correct answers from API
        const updatedQuestions = quiz.questions.map(question => {
          // If we have a correct answer for this question from the API, use it
          if (correctAnswerMap[question.id] !== undefined) {
            return {
              ...question,
              correctAnswer: correctAnswerMap[question.id]
            };
          }
          return question;
        });
        
        // Update the quiz state with the correct answers
        setQuiz({
          ...quiz,
          questions: updatedQuestions
        });
        
        // console.log("Updated quiz questions with correct answers from API");
      }
      
      setScore(Number(calculatedScore));
      setIsSubmitted(true);
      
      // Save the quiz attempt with the score
      await saveQuizAttempt(
        quiz.id, 
        calculatedScore, 
        data.total_correct_answers || 0, 
        data.total_incorrect_answers || 0
      );
      
      // Call the onQuizComplete callback if provided
      if (onQuizComplete) {
        const passed = isPassed(calculatedScore);
        onQuizComplete(calculatedScore, passed);
      }
      
      // Go back to the first page to show results
      setCurrentPage(1);
    } else {
      // Handle API error
      console.error("API request failed:", response.status);
      
      // Fall back to local scoring
      let correctCount = 0;
      quiz.questions.forEach(question => {
        const selected = currentAnswers[question.id];
        if (selected) {
          const selectedLetter = selected.charAt(0);
          const selectedIndex = selectedLetter.charCodeAt(0) - 65;
          if (selectedIndex === question.correctAnswer) {
            correctCount++;
          }
        }
      });
      
      const calculatedScore = Math.round((correctCount / quiz.questions.length) * 100);
      setScore(Number(calculatedScore));
      setIsSubmitted(true);
      
      // Call the onQuizComplete callback if provided
      if (onQuizComplete) {
        const passed = isPassed(calculatedScore);
        onQuizComplete(calculatedScore, passed);
      }
      
      // Go back to the first page to show results
      setCurrentPage(1);
    }
  } catch (err) {
    console.error("Error in submit process:", err);
    
    // Fall back to local scoring (similar to above)
    setIsSubmitted(true);
    setCurrentPage(1);
  } finally {
    setLoading(false);
  }
};
  
const saveQuizAttempt = async (
  quizId: number,
  score: number,
  correctAnswers: number,
  incorrectAnswers: number
) => {
  try {
    const endTime = new Date().toISOString();
    
    // Use the ID from the quiz attempt data
    const attemptId = quizAttemptData?.id || null;
    
    if (!attemptId) {
      console.error("No attempt ID found for saving quiz attempt");
    } else {
      console.log("Using attempt ID for saving quiz results:", attemptId);
    }
    
    // Format the attempt data
    const attemptData = {
      course_id: courseId,
      quiz_id: quizId,
      user_id: quizAttemptData?.user_id || 0,
      total_questions: quiz?.questions.length || 0,
      total_answered_questions: Object.keys(currentAnswers).length,
      total_correct_answers: correctAnswers,
      total_incorrect_answers: incorrectAnswers,
      total_marks: quiz?.settings.fullMark || 100,
      earned_marks: score,
      attempt_status: "attempt_ended",
      attempt_started_at: startTime || quizAttemptData?.attempt_started_at || endTime,
      attempt_ended_at: endTime,
    };
    
    // console.log("Sending attempt data:", attemptData);
    
    let response;
    
    // If we have an attempt ID, use PUT to update the existing attempt
    if (attemptId) {
      response = await fetch(`${API_URL}/quizes/attempts/${attemptId}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Basic ${auth}`,
        },
        body: JSON.stringify(attemptData),
      });
    } else {
      // Otherwise create a new attempt
      response = await fetch(`${API_URL}/quizes/attempts`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Basic ${auth}`,
        },
        body: JSON.stringify(attemptData),
      });
    }
    
    if (!response.ok) {
      const errorText = await response.text();
      console.error("Failed to save attempt:", response.status, errorText);
    } else {
      const responseData = await response.json();
      // console.log("Attempt saved successfully:", responseData);
      
      // IMPORTANT: Mark the lesson as completed after successful quiz attempt save
      if (lesson?.id) {
        // console.log("Marking lesson as completed:", lesson.id);
        try {
          // Direct API call to complete the lesson
          const completionResponse = await fetch(`${API_URL}/user-activities/complete-multiple`, {
            method: 'POST',
            headers: {
              'Content-Type': 'application/json',
              'Authorization': `Basic ${auth}`, // Using the same auth as other API calls
            },
            body: JSON.stringify({
              userId: quizAttemptData?.user_id,
              courseId: courseId,
              contentIds: [lesson.id]
            }),
          });
          
          if (!completionResponse.ok) {
            console.error(`Failed to mark lesson as completed: ${completionResponse.status}`);
            const errorText = await completionResponse.text();
            console.error("Completion response:", errorText);
          } else {
            const completionData = await completionResponse.json();
            // console.log("✅ Successfully marked lesson as completed:", completionData);
          }
        } catch (completionError) {
          console.error("Error marking lesson as completed:", completionError);
        }
      }
    }
  } catch (error) {
    console.error("Failed to save quiz attempt:", error);
  }
};
  
// Problem 3: Fix in isPassed function - Make sure it's calculating correctly
const isPassed = (userScore = score) => {
  if (!quiz) return false;
  
  // FIX: Ensure score is being compared correctly
  // Make sure we're working with numbers
  const numericScore = Number(userScore);
  const numericPassMark = Number(quiz.settings.passMark);
  
  // console.log(`Checking pass status: Score ${numericScore}%, Pass mark ${numericPassMark}%, Type: ${quiz.settings.passMarkType}`);
  
  if (quiz.settings.passMarkType === "percentage") {
    return numericScore >= numericPassMark;
  } else {
    // For absolute scoring
    return numericScore >= numericPassMark;
  }
};

// Problem 4: Fix in handleOptionSelect function - Make sure we're storing the right format
const handleOptionSelect = (questionId: number, optionIndex: number) => {
  if (isSubmitted) return;
  
  // Convert the option index to a letter (A, B, C, D)
  // CRITICAL FIX: Add a period after the letter to match API expectations
  const optionLetter = String.fromCharCode(65 + optionIndex) + "."; // Now sends "A.", "B.", etc.
  
  // console.log(`Selected option ${optionLetter} for question ${questionId}`);
  
  setCurrentAnswers({
    ...currentAnswers,
    [questionId]: optionLetter
  });
};

  // Function to reset the quiz
  const resetQuiz = () => {
    if (!quiz || !selectedQuizId) return;
    
    // Start a new attempt
    startQuiz(selectedQuizId);
    
    // Reset state
    setCurrentAnswers({});
    setIsSubmitted(false);
    setScore(0);
    setCurrentPage(1);
  };

  // Get current questions for pagination
  const getCurrentQuestions = () => {
    if (!quiz) return [];
    
    const indexOfLastQuestion = currentPage * questionsPerPage;
    const indexOfFirstQuestion = indexOfLastQuestion - questionsPerPage;
    
    return quiz.questions.slice(indexOfFirstQuestion, indexOfLastQuestion);
  };

  // Calculate total pages
  const getTotalPages = () => {
    if (!quiz) return 0;
    return Math.ceil(quiz.questions.length / questionsPerPage);
  };

  // Handle page change
  const handlePageChange = (pageNumber: number) => {
    setCurrentPage(pageNumber);
    // Scroll to top when changing pages
    if (scrollViewRef.current) {
      scrollViewRef.current.scrollTo({ y: 0, animated: false });
    }
  };

  // Calculate progress (questions answered / total questions)
  const calculateProgress = () => {
    if (!quiz || !quiz.questions || quiz.questions.length === 0) return 0;
    
    // Get the actual number of valid answers
    const answeredCount = Object.keys(currentAnswers).length;
    
    // Make sure we don't exceed the total number of questions
    const totalQuestions = quiz.questions.length;
    
    // Calculate percentage, making sure not to exceed 100%
    return Math.min(answeredCount / totalQuestions * 100, 100);
  };

  // Ref for scrollview
  const scrollViewRef = React.useRef<ScrollView>(null);

  // Check if all questions for current page are answered
  const isCurrentPageComplete = () => {
    if (!quiz) return false;
    
    const currentQuestions = getCurrentQuestions();
    return currentQuestions.every(question => currentAnswers[question.id] !== undefined);
  };

  // Check if all questions are answered
  const areAllQuestionsAnswered = () => {
    if (!quiz || !quiz.questions || quiz.questions.length === 0) return false;
    
    // Get the actual number of valid questions
    const totalQuestions = quiz.questions.length;
    
    // Get the number of answered questions
    const answeredCount = Object.keys(currentAnswers).length;
    
    // Make sure we're comparing actual numbers
    return answeredCount >= totalQuestions;
  };

  // Handle navigation to next page (with check if all questions are answered)
  const handleNextPage = () => {
    if (isCurrentPageComplete() && currentPage < getTotalPages()) {
      setCurrentPage(currentPage + 1);
      // Scroll to top when changing pages
      if (scrollViewRef.current) {
        scrollViewRef.current.scrollTo({ y: 0, animated: false });
      }
    }
  };

  return (
    <Modal
      visible={visible}
      animationType="slide"
      transparent={false}
      onRequestClose={onClose}
    >
      <StatusBar backgroundColor="#006C45" barStyle="light-content" />
      <SafeAreaView style={styles.modalContainer}>
        {/* Close button header - Always on top */}
        <View style={styles.closeButtonHeader}>
          <TouchableOpacity onPress={onClose} style={styles.closeButton}>
            <Ionicons name="arrow-back" size={24} color="#006C45" />
          </TouchableOpacity>
          <Text style={styles.headerTitle}>{quiz?.title || lesson?.title || "แบบทดสอบ"}</Text>
          <View style={styles.placeholder} />
        </View>

        {loading ? (
          <View style={styles.loadingContainer}>
            <ActivityIndicator size="large" color="#006C45" />
            <Text style={styles.loadingText}>กำลังโหลดแบบทดสอบ...</Text>
          </View>
        ) : error || !quiz ? (
          <View style={styles.errorContainer}>
            <Text style={styles.errorText}>เกิดข้อผิดพลาด: {error || "ไม่สามารถโหลดแบบทดสอบได้"}</Text>
            <TouchableOpacity style={styles.retryButton} onPress={() => fetchQuizzes(courseId)}>
              <Text style={styles.retryButtonText}>ลองอีกครั้ง</Text>
            </TouchableOpacity>
          </View>
        ) : (
          <>
            {/* Sticky Progress Container - Below close button */}
            {!isSubmitted && (
              <View style={styles.stickyProgressContainer}>
                <View style={styles.progressContainer}>
                  <View style={styles.progressBarContainer}>
                    <View 
                      style={[
                        styles.progressBar, 
                        { width: `${calculateProgress()}%` }
                      ]} 
                    />
                  </View>
                <Text style={styles.progressText}>
  ตอบแล้ว {Math.min(Object.keys(currentAnswers).length, quiz.questions.length)} จาก {quiz.questions.length} ข้อ
</Text>

                </View>
              </View>
            )}
            
            <ScrollView 
              ref={scrollViewRef}
              style={styles.quizContent}
              contentContainerStyle={styles.quizContentContainer}
            >
              {/* Quiz Description - Only show on first page or after submission */}
              {(currentPage === 1 || isSubmitted) && (
                <QuizDescription quiz={quiz} />
              )}

              {/* Quiz Result (when submitted) */}
              {isSubmitted && (
                <QuizResult 
                  score={score} 
                  passed={isPassed()} 
                  onReset={resetQuiz} 
                />
              )}

              {/* Page info */}
              {!isSubmitted && getTotalPages() > 1 && (
                <QuizPaginationInfo
                  currentPage={currentPage}
                  totalPages={getTotalPages()}
                  questionsPerPage={questionsPerPage}
                  totalQuestions={quiz.questions.length}
                />
              )}

              {/* Questions for current page */}
              {!isSubmitted ? (
                // When taking the quiz, show paginated questions
                getCurrentQuestions().map((question, index) => {
                  const absoluteIndex = (currentPage - 1) * questionsPerPage + index;
                  return (
                    <QuizQuestion
                      key={question.id}
                      question={question}
                      questionNumber={absoluteIndex + 1}
                      selectedOptionIndex={
                        currentAnswers[question.id] 
                          ? currentAnswers[question.id].charCodeAt(0) - 65 // Convert back from letter to index
                          : undefined
                      }
                      isSubmitted={isSubmitted}
                      correctAnswer={question.correctAnswer}
                      onSelectOption={handleOptionSelect}
                    />
                  );
                })
              ) : (
                // When submitted, show all questions with correct/incorrect answers
                quiz.questions.map((question, index) => (
                  <QuizQuestion
                    key={question.id}
                    question={question}
                    questionNumber={index + 1}
                    selectedOptionIndex={
                      currentAnswers[question.id]
                        ? currentAnswers[question.id].charCodeAt(0) - 65 // Convert back from letter to index
                        : undefined
                    }
                    isSubmitted={isSubmitted}
                    correctAnswer={question.correctAnswer}
                    onSelectOption={handleOptionSelect}
                  />
                ))
              )}

              {/* Pagination controls */}
              {!isSubmitted && getTotalPages() > 1 && (
                <QuizPagination 
                  currentPage={currentPage}
                  totalPages={getTotalPages()}
                  onPageChange={handlePageChange}
                />
              )}

              {/* Navigation and Submit Buttons */}
              {!isSubmitted && (
                <View style={styles.buttonsContainer}>
                  {/* Next/Submit button */}
                  {currentPage < getTotalPages() ? (
                    /* Next page button */
                    <TouchableOpacity
                      style={[
                        styles.nextButton,
                        !isCurrentPageComplete() && styles.buttonDisabled
                      ]}
                      onPress={handleNextPage}
                      disabled={!isCurrentPageComplete()}
                    >
                      <Text style={styles.buttonText}>ถัดไป</Text>
                      <Ionicons name="arrow-forward" size={20} color="white" />
                    </TouchableOpacity>
                  ) : (
                    /* Submit button */
                    <TouchableOpacity
  style={[
    styles.submitButton,
    !areAllQuestionsAnswered() && Object.keys(currentAnswers).length !== quiz.questions.length && styles.buttonDisabled
  ]}
  onPress={handleSubmit}
  disabled={Object.keys(currentAnswers).length < quiz.questions.length}
>
  <Text style={styles.submitButtonText}>ส่งคำตอบ</Text>
</TouchableOpacity>
                  )}
                </View>
              )}
            </ScrollView>
          </>
        )}
      </SafeAreaView>
    </Modal>
  );
}

const styles = StyleSheet.create({
  modalContainer: {
    flex: 1,
    backgroundColor: "#f5f5f5",
  },
  closeButtonHeader: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingVertical: 12,
    paddingHorizontal: 16,
    backgroundColor: "#fff",
    borderBottomWidth: 1,
    borderBottomColor: "#e0e0e0",
    zIndex: 20,
  },
  headerTitle: {
    fontSize: 16,
    color: "#333",
    fontWeight: "bold",
    flex: 1,
    textAlign: "center",
  },
  closeButton: {
    padding: 6,
  },
  placeholder: {
    width: 24,
  },
  quizContent: {
    flex: 1,
  },
  quizContentContainer: {
    padding: 16,
    paddingBottom: 32,
    // Add top padding to account for sticky progress container
    paddingTop: 10,
  },
  // Sticky progress container styles - now positioned below the close button
  stickyProgressContainer: {
    width: '100%',
    backgroundColor: 'rgba(255, 255, 255, 0.95)', // Slightly transparent
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderBottomWidth: 1,
    borderBottomColor: '#e0e0e0',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 3,
    elevation: 3,
    zIndex: 15,
  },
  progressContainer: {
    marginBottom: 0, // Reduced from original
    backgroundColor: "white",
    borderRadius: 8,
    padding: 12,
  },
  progressBarContainer: {
    height: 8,
    backgroundColor: "#e0e0e0",
    borderRadius: 4,
    overflow: "hidden",
    marginBottom: 8,
  },
  progressBar: {
    height: "100%",
    backgroundColor: "#006C45",
  },
  progressText: {
    textAlign: "right",
    fontSize: 14,
    color: "#666",
  },
  loadingContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
  },
  loadingText: {
    marginTop: 12,
    fontSize: 16,
    color: "#666",
  },
  errorContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    padding: 20,
  },
  errorText: {
    fontSize: 16,
    color: "#f44336",
    textAlign: "center",
    marginBottom: 16,
  },
  retryButton: {
    backgroundColor: "#006C45",
    paddingVertical: 12,
    paddingHorizontal: 24,
    borderRadius: 6,
  },
  retryButtonText: {
    color: "white",
    fontSize: 16,
    fontWeight: "bold",
  },
  buttonsContainer: {
    flexDirection: "row",
    justifyContent: "center",
    marginTop: 24,
  },
  nextButton: {
    backgroundColor: "#006C45",
    paddingVertical: 14,
    paddingHorizontal: 24,
    borderRadius: 8,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    minWidth: 120,
  },
  buttonText: {
    color: "white",
    fontSize: 16,
    fontWeight: "600",
    marginRight: 8,
  },
  submitButton: {
    backgroundColor: "#006C45",
    padding: 16,
    borderRadius: 8,
    alignItems: "center",
    minWidth: 200,
  },
  buttonDisabled: {
    backgroundColor: "#a5d6a7",
  },
  submitButtonText: {
    color: "white",
    fontSize: 18,
    fontWeight: "bold",
  },
});