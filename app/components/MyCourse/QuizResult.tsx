// QuizResult.tsx
import React from "react";
import { View, Text, StyleSheet, TouchableOpacity } from "react-native";

interface QuizResultProps {
  score: number;
  passed: boolean;
  onReset: () => void;
}

const QuizResult: React.FC<QuizResultProps> = ({ score, passed, onReset }) => {
  return (
    <View style={styles.resultContainer}>
      <Text style={[
        styles.resultText,
        passed ? styles.passedText : styles.failedText
      ]}>
        ผลคะแนน: {score}% 
        {passed ? ' (ผ่าน)' : ' (ไม่ผ่าน)'}
      </Text>
      <Text style={styles.passedText}>Score type: {typeof score}</Text>

      <TouchableOpacity style={styles.resetButton} onPress={onReset}>
        <Text style={styles.resetButtonText}>ทำแบบทดสอบอีกครั้ง</Text>
      </TouchableOpacity>
    </View>
  );
};

const styles = StyleSheet.create({
  resultContainer: {
    backgroundColor: "white",
    marginBottom: 16,
    borderRadius: 8,
    padding: 16,
    alignItems: "center",
  },
  resultText: {
    fontSize: 20,
    fontWeight: "bold",
    marginBottom: 16,
  },
  passedText: {
    color: "#4caf50",
  },
  failedText: {
    color: "#f44336",
  },
  resetButton: {
    backgroundColor: "#757575",
    padding: 12,
    borderRadius: 6,
    alignItems: "center",
    width: "80%",
  },
  resetButtonText: {
    color: "white",
    fontSize: 16,
    fontWeight: "bold",
  },
});

export default QuizResult;