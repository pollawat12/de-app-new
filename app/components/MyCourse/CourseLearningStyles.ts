// CourseLearningStyles.ts
import { StyleSheet } from "react-native";

export const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: "#f5f5f5",
  },
  container: { 
    padding: 15, 
    backgroundColor: "#f5f5f5",
  },
  loader: { 
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center' 
  },
  sectionContainer: {
    marginBottom: 12,
    backgroundColor: "#fff",
    borderRadius: 10,
    overflow: "hidden",
    elevation: 2,
  },
  sectionHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingVertical: 12,
    paddingHorizontal: 15,
    backgroundColor: "#006C45",
    minHeight: 50,
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: "bold",
    color: "#fff",
    flexWrap: "wrap",
    fontFamily: 'Kanit-Regular',
    maxWidth: "90%",
  },
  lessonItem: {
    flexDirection: "row",
    alignItems: "center",
    paddingVertical: 14,
    paddingHorizontal: 15,
    backgroundColor: "#fff",
    borderBottomWidth: 1,
    borderColor: "#ddd",
    minHeight: 60,
  },
  lessonIconContainer: {
    width: 32,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 10,
  },
  lessonTitle: {
    flex: 1,
    fontSize: 14,
    color: "#333",
    fontFamily: 'Kanit-Regular',
    paddingRight: 10,
  },
  selectedLessonItem: {
    backgroundColor: "#dcedc8",
    borderLeftWidth: 4,
    borderLeftColor: "#2e7d32",
  },
  selectedLessonText: {
    fontWeight: "bold",
    color: "#2e7d32",
  },
  completedLessonItem: {
    backgroundColor: '#f1f8e9',
  },
  completedLessonText: {
    color: '#4CAF50',
  },
  completedIcon: {
    marginLeft: 4,
  },
  bottomPadding: {
    height: 90, // Space for the fixed button at bottom
  },
  // Floating button styles
  
  floatingButtonText: {
    color: 'white',
    fontSize: 16,
    fontWeight: 'bold',
    fontFamily: 'Kanit-Regular',
    marginRight: 8,
  },
  floatingButtonIcon: {
    marginLeft: 4,
  }
});