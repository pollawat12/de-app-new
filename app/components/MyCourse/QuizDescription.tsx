// QuizDescription.tsx
import React from "react";
import { View, Text, StyleSheet } from "react-native";
import { QuizDescriptionProps } from "./QuizTypes";

export default function QuizDescription({ quiz }: QuizDescriptionProps) {
  // Validate quiz data to prevent TypeError
  if (!quiz || !quiz.questions || !Array.isArray(quiz.questions)) {
    return null;
  }

  // Safely access settings, with fallbacks to prevent errors
  const passMarkType = quiz.settings?.passMarkType || "percentage";
  const passMark = quiz.settings?.passMark || 70;

  // Handle HTML in description if it exists
  const description = quiz.description || "";
  
  // Strip HTML tags from description for simple rendering
  const cleanDescription = description.replace(/<\/?[^>]+(>|$)/g, "");

  return (
    <View style={styles.container}>
      <Text style={styles.title}>{quiz.title || "แบบทดสอบ"}</Text>
      <Text style={styles.description}>{cleanDescription}</Text>
      
      <View style={styles.infoContainer}>
        <View style={styles.infoItem}>
          <Text style={styles.infoLabel}>จำนวนข้อ</Text>
          <Text style={styles.infoValue}>{quiz.questions.length}</Text>
        </View>
        
        <View style={styles.infoItem}>
          <Text style={styles.infoLabel}>เกณฑ์ผ่าน</Text>
          <Text style={styles.infoValue}>
            {passMarkType === "percentage" 
              ? `${passMark}%` 
              : `${passMark} ข้อ`}
          </Text>
        </View>
      </View>
      
      <View style={styles.instructionContainer}>
        <Text style={styles.instructionTitle}>คำแนะนำ</Text>
        <Text style={styles.instructionText}>
          • ตอบคำถามทุกข้อให้ครบถ้วน{"\n"}
          • สามารถเปลี่ยนคำตอบได้ก่อนกดส่ง{"\n"}
          • เมื่อตอบคำถามครบทุกข้อ กดปุ่ม "ส่งคำตอบ" เพื่อตรวจผล
        </Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    backgroundColor: "white",
    borderRadius: 12,
    padding: 16,
    marginBottom: 20,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 2,
  },
  title: {
    fontSize: 18,
    fontWeight: "bold",
    color: "#333",
    marginBottom: 8,
  },
  description: {
    fontSize: 14,
    color: "#666",
    marginBottom: 16,
    lineHeight: 20,
  },
  infoContainer: {
    flexDirection: "row",
    borderTopWidth: 1,
    borderTopColor: "#f0f0f0",
    paddingTop: 16,
    marginBottom: 16,
  },
  infoItem: {
    flex: 1,
    alignItems: "center",
  },
  infoLabel: {
    fontSize: 12,
    color: "#666",
    marginBottom: 4,
  },
  infoValue: {
    fontSize: 16,
    fontWeight: "600",
    color: "#006C45",
  },
  instructionContainer: {
    backgroundColor: "#f9f9f9",
    borderRadius: 8,
    padding: 12,
  },
  instructionTitle: {
    fontSize: 14,
    fontWeight: "600",
    color: "#333",
    marginBottom: 8,
  },
  instructionText: {
    fontSize: 13,
    color: "#555",
    lineHeight: 20,
  },
});