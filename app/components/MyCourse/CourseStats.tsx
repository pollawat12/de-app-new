import React, { useEffect, useState } from "react";
import { 
  View, 
  Text, 
  StyleSheet, 
  ActivityIndicator 
} from "react-native";
import Constants from "expo-constants";
import { MaterialCommunityIcons } from "@expo/vector-icons"; 

const API_URL = Constants.expoConfig?.extra?.API_URL || ""; 
const Token = Constants.expoConfig?.extra?.Jwt_Token || "";

// Define interfaces to match the API response structure
interface Lesson {
  id: number;
  title: string;
  type: string;
  order: number;
}

interface Section {
  id: number;
  title: string;
  description: string;
  order: number;
  items: Lesson[];
}

interface CourseData {
  id: number;
  title: string;
  sections: Section[];
}

export default function CourseStats({ courseId }: { courseId: number }) {
  const [loading, setLoading] = useState(true);
  const [sectionCount, setSectionCount] = useState(0);
  const [lessonCount, setLessonCount] = useState(0);
  const [quizCount, setQuizCount] = useState(0);
  const [totalItems, setTotalItems] = useState(0);

  useEffect(() => {
    fetch(`${API_URL}/courses/content/${courseId}`,
      {
        headers: {
          "Content-Type": "application/json",
          "Authorization": `${Token}`,
      }
    }
    )
      .then((response) => response.json())
      .then((data: CourseData) => {
        // Count the number of sections
        const sections = data.sections;
        setSectionCount(sections.length);

        // Count the lessons and quizzes
        let lessonsCount = 0;
        let quizzesCount = 0;
        let itemsTotal = 0;

        // Loop through all sections to count items
        sections.forEach(section => {
          itemsTotal += section.items.length;
          
          section.items.forEach(item => {
            if (item.type === "mto-lesson") {
              lessonsCount++;
            } else if (item.type === "mto-quiz") {
              quizzesCount++;
            }
          });
        });

        setTotalItems(itemsTotal);
        setLessonCount(lessonsCount);
        setQuizCount(quizzesCount);
        setLoading(false);
      })
      .catch((error) => {
        console.error("❌ Error fetching course data:", error);
        setLoading(false);
      });
  }, [courseId]);

  if (loading) {
    return <ActivityIndicator size="large" color="#2e7d32" style={styles.loader} />;
  }

  return (
    <View style={styles.container}>
      <Text style={styles.sectionTitle}>📊 ข้อมูลหลักสูตร</Text>
      <View style={styles.card}>
        <View style={styles.statRow}>
          <MaterialCommunityIcons name="book-open-outline" size={24} color="#2e7d32" style={styles.statIcon} />
          <Text style={styles.statText}>
            จำนวนบทเรียน: <Text style={styles.statHighlight}>{lessonCount} บท</Text>
          </Text>
        </View>
        <View style={styles.statRow}>
          <MaterialCommunityIcons name="clipboard-text-outline" size={24} color="#2e7d32" style={styles.statIcon} />
          <Text style={styles.statText}>
            จำนวนแบบทดสอบ: <Text style={styles.statHighlight}>{quizCount} </Text>
          </Text>
        </View>
        <View style={styles.statRow}>
          <MaterialCommunityIcons name="folder-outline" size={24} color="#2e7d32" style={styles.statIcon} />
          <Text style={styles.statText}>
            จำนวนหน่วยเรียน: <Text style={styles.statHighlight}>{sectionCount} หน่วย</Text>
          </Text>
        </View>
        <View style={styles.statRow}>
          <MaterialCommunityIcons name="file-multiple-outline" size={24} color="#2e7d32" style={styles.statIcon} />
          <Text style={styles.statText}>
            รวมเนื้อหาทั้งหมด: <Text style={styles.statHighlight}>{totalItems} รายการ</Text>
          </Text>
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { padding: 20, backgroundColor: "#F9F9F9" },
  loader: { marginTop: 20 },
  sectionTitle: { 
    fontSize: 18, 
    fontWeight: "bold", 
    color: "#2e7d32", 
    marginBottom: 10 
  },
  card: {
    backgroundColor: "#fff",
    padding: 15,
    borderRadius: 10,
    shadowColor: "#000",
    shadowOpacity: 0.1,
    shadowOffset: { width: 0, height: 3 },
    shadowRadius: 5,
    elevation: 3,
  },
  statRow: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 10,
  },
  statIcon: {
    marginRight: 10, // ✅ Adds spacing between icon & text
  },
  statText: { 
    fontSize: 16, 
    color: "#333",
    flexWrap: "wrap",
    flex: 1, // ✅ Prevents text overflow
  },
  statHighlight: { 
    fontWeight: "bold", 
    color: "#2e7d32" 
  },
});