import React from "react";
import { View, Text, StyleSheet } from "react-native";

interface QuizPaginationInfoProps {
  currentPage: number;
  totalPages: number;
  questionsPerPage: number;
  totalQuestions: number;
}

const QuizPaginationInfo: React.FC<QuizPaginationInfoProps> = ({
  currentPage,
  totalPages,
  questionsPerPage,
  totalQuestions,
}) => {
  const startQuestion = (currentPage - 1) * questionsPerPage + 1;
  const endQuestion = Math.min(currentPage * questionsPerPage, totalQuestions);
  
  return (
    <View style={styles.container}>
      <Text style={styles.paginationText}>
        แสดงข้อที่ {startQuestion}-{endQuestion} จากทั้งหมด {totalQuestions} ข้อ
      </Text>
      <Text style={styles.pageText}>
        หน้า {currentPage} จาก {totalPages}
      </Text>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    backgroundColor: "#f9f9f9",
    paddingVertical: 8,
    paddingHorizontal: 16,
    borderRadius: 8,
    marginBottom: 16,
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  paginationText: {
    fontSize: 14,
    color: "#555",
  },
  pageText: {
    fontSize: 14,
    color: "#555",
    fontWeight: "500",
  },
});

export default QuizPaginationInfo;