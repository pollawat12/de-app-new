import { StyleSheet, Dimensions } from "react-native";

const { width } = Dimensions.get("window");

export default StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: "#FFFFFF",
  },
  container: {
    flex: 1,
    backgroundColor: "#F5F5F7",
  },
  loader: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    backgroundColor: "#F5F5F7",
  },
  titleBanner: {
    backgroundColor: "#006C45",
    paddingVertical: 12,
    paddingHorizontal: 16,
    flexDirection: "row",
    alignItems: "center",
  },
  backButton: {
    marginRight: 12,
  },
  titleText: {
    fontSize: 18,
    fontWeight: "600",
    color: "white",
    fontFamily: "Kanit-Regular",
    flex: 1,
  },
  subtitleBanner: {
    backgroundColor: "#4CAF50",
    paddingVertical: 8,
    paddingHorizontal: 16,
  },
  subtitleText: {
    fontSize: 14,
    color: "white",
    fontFamily: "Kanit-Regular",
  },
  contentArea: {
    width: "100%",
    height: width * 0.56, // 16:9 aspect ratio
    backgroundColor: "#000",
    justifyContent: "center",
    alignItems: "center",
  },
  thumbnail: {
    width: "100%",
    height: "100%",
    resizeMode: "cover",
  },
  video: {
    width: "100%",
    height: "100%",
  },
  quizPlaceholder: {
    width: "100%",
    height: "100%",
    backgroundColor: "#E0E0E0",
    justifyContent: "center",
    alignItems: "center",
    padding: 20,
  },
  quizPlaceholderText: {
    fontSize: 18,
    fontWeight: "600",
    textAlign: "center",
    marginBottom: 16,
    fontFamily: "Kanit-Regular",
  },
  quizResultSummary: {
    marginVertical: 12,
    alignItems: "center",
  },
  quizScoreText: {
    fontSize: 16,
    marginBottom: 4,
    fontFamily: "Kanit-Regular",
  },
  quizPassStatus: {
    fontSize: 18,
    fontWeight: "bold",
    fontFamily: "Kanit-Regular",
  },
  quizPassedText: {
    color: "#2e7d32",
  },
  quizFailedText: {
    color: "#c62828",
  },
  startQuizButton: {
    backgroundColor: "#006C45",
    paddingHorizontal: 24,
    paddingVertical: 12,
    borderRadius: 4,
    marginTop: 16,
  },
  startQuizButtonText: {
    color: "white",
    fontSize: 16,
    fontWeight: "600",
    fontFamily: "Kanit-Regular",
  },
  progressContainer: {
    paddingHorizontal: 16,
    paddingVertical: 8,
    backgroundColor: "#FFFFFF",
  },
  progressBarContainer: {
    height: 8,
    backgroundColor: "#E0E0E0",
    borderRadius: 4,
    overflow: "hidden",
    marginBottom: 4,
  },
  progressBar: {
    height: "100%",
    backgroundColor: "#4CAF50",
    borderRadius: 4,
  },
  progressText: {
    fontSize: 12,
    color: "#757575",
    textAlign: "right",
    fontFamily: "Kanit-Regular",
  },
  tabContainer: {
    flexDirection: "row",
    backgroundColor: "#FFFFFF",
    borderBottomWidth: 1,
    borderBottomColor: "#E0E0E0",
  },
  tabItem: {
    flex: 1,
    paddingVertical: 12,
    alignItems: "center",
  },
  tabText: {
    fontSize: 14,
    color: "#757575",
    fontFamily: "Kanit-Regular",
  },
  activeTab: {
    borderBottomWidth: 2,
    borderBottomColor: "#006C45",
  },
  activeTabText: {
    color: "#006C45",
    fontWeight: "600",
  },
  mainContent: {
    flex: 1,
    backgroundColor: "#FFFFFF",
  },
  
  // Enrollment section styles
  enrollmentContainer: {
    flex: 1,
    padding: 20,
    alignItems: "center",
    backgroundColor: "#FFFFFF",
  },
  enrollmentThumbnail: {
    width: "100%",
    height: width * 0.56,
    resizeMode: "cover",
    borderRadius: 8,
    marginBottom: 16,
  },
  enrollmentTitle: {
    fontSize: 20,
    fontWeight: "600",
    textAlign: "center",
    marginBottom: 12,
    fontFamily: "Kanit-Regular",
    color: "#333333",
  },
  enrollmentDescription: {
    fontSize: 16,
    textAlign: "center",
    marginBottom: 24,
    fontFamily: "Kanit-Regular",
    color: "#666666",
  },
  placeholderContainer: {
    padding: 40,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#FFFFFF',
  },
  placeholderText: {
    marginTop: 16,
    fontSize: 16,
    color: '#888888',
    fontFamily: "Kanit-Regular",
    textAlign: 'center',
  },
  enrollButtonContainer: {
    padding: 20,
    backgroundColor: "#ffffff",
    borderTopWidth: 1,
    borderTopColor: "#e8e8e8",
  },
  enrollButtonText: {
    color: "white",
    fontSize: 16,
    fontWeight: "600",
    fontFamily: "Kanit-Regular",
    textAlign: "center",
  },
  enrollButton: {
    backgroundColor: "#006C45",
    padding: 14,
    borderRadius: 8,
    textAlign: 'center',
  },
  // Add these styles to your styles file
progressDateText: {
  fontSize: 12,
  color: '#757575',
  marginTop: 2,
},
progressSummary: {
  marginTop: 15,
  padding: 15,
  backgroundColor: '#f5f5f5',
  borderRadius: 8,
},
progressSummaryTitle: {
  fontSize: 16,
  fontWeight: 'bold',
  marginBottom: 10,
},
progressSummaryRow: {
  flexDirection: 'row',
  justifyContent: 'space-between',
  marginBottom: 5,
},
progressStatus: {
  fontWeight: '500',
  color: '#2e7d32',
},
sectionProgressContainer: {
  flexDirection: 'row',
  alignItems: 'center',
  marginLeft: 10,
},
sectionProgressBar: {
  width: 50,
  height: 6,
  backgroundColor: '#e0e0e0',
  borderRadius: 3,
  marginRight: 5,
},
sectionProgressFill: {
  height: '100%',
  backgroundColor: '#2e7d32',
  borderRadius: 3,
},
sectionProgressText: {
  fontSize: 12,
  color: '#757575',
},
lessonStatusIndicator: {
  marginRight: 10,
},
progressSummaryContainer: {
  margin: 15,
  padding: 15,
  backgroundColor: '#f5f5f5',
  borderRadius: 8,
}
});