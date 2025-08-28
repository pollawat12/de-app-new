import { StyleSheet } from "react-native";

export default StyleSheet.create({
  container: { 
    padding: 15 
  },
  loader: { 
    marginTop: 20 
  },
  statsContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    alignItems: 'center',
    marginBottom: 15,
    paddingBottom: 15,
    borderBottomWidth: 1,
    borderBottomColor: '#eaeaea',
  },
  statItem: {
    flexDirection: 'row',
    alignItems: 'center',
    marginRight: 16,
    marginVertical: 5,
  },
  statText: {
    fontSize: 14,
    color: '#555',
    marginLeft: 5,
    fontWeight: '500',
  },
  previewBadge: {
    backgroundColor: '#f0f9ff',
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 4,
    borderWidth: 1,
    borderColor: '#cce5ff',
    marginVertical: 5,
  },
  previewText: {
    fontSize: 12,
    color: '#0066cc',
  },
  sectionContainer: { 
    marginBottom: 15, 
    backgroundColor: "#ffffff", 
    borderRadius: 8, 
    overflow: "hidden",
    borderWidth: 1,
    borderColor: "#e0e0e0",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 2,
    elevation: 2,
  },
  sectionHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingVertical: 12,
    paddingHorizontal: 15,
    backgroundColor: "#e8f5e9",
  },
  sectionTitleContainer: {
    flex: 1,
  },
  sectionTitle: { 
    fontSize: 16, 
    fontWeight: "bold", 
    color: "#2e7d32",
    marginBottom: 2,
  },
  sectionCount: {
    fontSize: 12,
    color: "#757575",
  },
  lessonItem: { 
    paddingVertical: 12, 
    paddingHorizontal: 15, 
    backgroundColor: "#fff", 
    borderBottomWidth: 1, 
    borderColor: "#e8e8e8",
  },
  lockedLesson: {
    backgroundColor: "#f9f9f9",
  },
  completedLesson: {
    backgroundColor: "#f3f8f3",
  },
  lessonContent: {
    flexDirection: "row",
    alignItems: "center",
  },
  lessonIconContainer: {
    marginRight: 12,
  },
  lessonTextContainer: {
    flex: 1,
  },
  lessonTitle: { 
    fontSize: 14, 
    color: "#333",
    marginBottom: 2,
  },
  lockedText: {
    color: "#888",
  },
  completedText: {
    color: "#2e7d32",
  },
  lessonDuration: {
    fontSize: 12,
    color: "#757575",
  },
  previewTag: {
    backgroundColor: "#e3f2fd",
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 4,
    marginLeft: 8,
  },
  previewTagText: {
    fontSize: 10,
    color: "#0277bd",
    fontWeight: "bold",
  },
  enrollPrompt: {
    backgroundColor: "#fff8e1",
    padding: 16,
    borderRadius: 8,
    marginVertical: 15,
    borderWidth: 1,
    borderColor: "#ffe082",
  },
  enrollText: {
    fontSize: 14,
    color: "#ff8f00",
    textAlign: "center",
  },
  // Add these to your styles.js file
sectionStatsContainer: {
  flexDirection: 'row',
  alignItems: 'center',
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
lessonStatusContainer: {
  flexDirection: 'row',
  alignItems: 'center',
},
completionTag: {
  backgroundColor: '#e8f5e9',
  paddingHorizontal: 8,
  paddingVertical: 2,
  borderRadius: 4,
},
completionTagText: {
  color: '#2e7d32',
  fontSize: 10,
  fontWeight: '500',
},
progressSummary: {
  margin: 15,
  padding: 15,
  backgroundColor: '#f5f5f5',
  borderRadius: 8,
},
progressSummaryTitle: {
  fontSize: 16,
  fontWeight: 'bold',
  marginBottom: 10,
  color: '#2e7d32',
},
progressSummaryRow: {
  flexDirection: 'row',
  justifyContent: 'space-between',
  marginBottom: 8,
},
progressSummaryLabel: {
  color: '#616161',
},
progressSummaryValue: {
  fontWeight: '500',
}
});