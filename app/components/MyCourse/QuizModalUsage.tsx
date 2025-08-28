// Example usage in CourseDetailScreen.tsx
import React, { useState } from "react";
import { View, TouchableOpacity, Text, StyleSheet } from "react-native";
import QuizLessonModal from "./QuizLessonModal";

// Within your component
const CourseDetailScreen = () => {
  const [quizModalVisible, setQuizModalVisible] = useState(false);
  const [selectedLesson, setSelectedLesson] = useState<any>(null);
  const [quizResults, setQuizResults] = useState<{[key: number]: {score: number, passed: boolean}}>({});

  // Example function to handle quiz selection
  const handleStartQuiz = (lesson: any) => {
    setSelectedLesson(lesson);
    setQuizModalVisible(true);
  };

  // Handle quiz completion
  const handleQuizComplete = (score: number, passed: boolean) => {
    if (selectedLesson?.id) {
      setQuizResults({
        ...quizResults,
        [selectedLesson.id]: { score, passed }
      });
      
      // You can add additional logic here to update course progress
      // For example, marking the lesson as completed in the backend
    }
  };
  
  return (
    <View style={styles.container}>
      {/* Your other course content */}
      
      {/* Quiz placeholder for when a quiz lesson is selected */}
      {selectedLesson?.type === "mto-quiz" && (
        <View style={styles.quizPlaceholder}>
          <Text style={styles.quizPlaceholderText}>แบบทดสอบ: {selectedLesson.title}</Text>
          
          {quizResults[selectedLesson.id] ? (
            <View style={styles.quizResultSummary}>
              <Text style={styles.quizScoreText}>
                คะแนน: {quizResults[selectedLesson.id].score}%
              </Text>
              <Text style={[
                styles.quizPassStatus,
                quizResults[selectedLesson.id].passed ? styles.quizPassedText : styles.quizFailedText
              ]}>
                {quizResults[selectedLesson.id].passed ? 'ผ่าน' : 'ไม่ผ่าน'}
              </Text>
            </View>
          ) : null}
          
          <TouchableOpacity 
            style={styles.startQuizButton}
            onPress={() => setQuizModalVisible(true)}
          >
            <Text style={styles.startQuizButtonText}>
              {quizResults[selectedLesson.id] ? 'ทำแบบทดสอบอีกครั้ง' : 'เริ่มทำแบบทดสอบ'}
            </Text>
          </TouchableOpacity>
        </View>
      )}
      
      {/* Quiz Modal */}
      {selectedLesson && (
        <QuizLessonModal
          visible={quizModalVisible}
          onClose={() => setQuizModalVisible(false)}
          lesson={selectedLesson}
          onQuizComplete={handleQuizComplete}
        />
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  quizPlaceholder: {
    width: "100%",
    height: 200,
    backgroundColor: "#f5f5f5",
    justifyContent: "center",
    alignItems: "center",
    padding: 16,
  },
  quizPlaceholderText: {
    fontSize: 18,
    fontWeight: "bold",
    marginBottom: 16,
    color: "#333",
  },
  quizResultSummary: {
    flexDirection: "row",
    justifyContent: "center",
    alignItems: "center",
    marginBottom: 8,
  },
  quizScoreText: {
    fontSize: 16,
    marginRight: 10,
  },
  quizPassStatus: {
    fontSize: 16,
    fontWeight: "bold",
  },
  quizPassedText: {
    color: "#4caf50",
  },
  quizFailedText: {
    color: "#f44336",
  },
  startQuizButton: {
    backgroundColor: "#006C45",
    paddingVertical: 10,
    paddingHorizontal: 20,
    borderRadius: 6,
    marginTop: 10,
  },
  startQuizButtonText: {
    color: "white",
    fontSize: 16,
    fontWeight: "bold",
  },
});

export default CourseDetailScreen;