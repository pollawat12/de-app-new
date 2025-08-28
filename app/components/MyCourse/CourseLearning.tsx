import React, { useState, useEffect, useRef } from 'react';
import {
  View,
  ActivityIndicator,
  ScrollView,
  StyleSheet,
  Platform,
  Dimensions,
} from "react-native";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { useUserActivity } from '@/app/hooks/useUserActivity';
import { useFonts } from 'expo-font';
import Constants from "expo-constants";
const API_URL = Constants.expoConfig?.extra?.API_URL || "";
const Token = Constants.expoConfig?.extra?.Jwt_Token || "";
import LessonContentModal from './LessonContentModal';


// Import our extracted components and types
import { styles } from './CourseLearningStyles';
import { SectionList } from './SectionList';
import { FloatingActionBar } from './FloatingActionBar';
import { useLessonTracking } from './useLessonTracking';
import { Lesson, Section, CourseActivityData } from '../../hooks/types';

// Get screen dimensions
const { height: screenHeight } = Dimensions.get('window');

export default function CourseLearning({
  courseId,
  selectedLesson,
  setSelectedLesson,
  completedLessons,
  quizResults,
  activityData: initialActivityData,
}: {
  courseId: number;
  selectedLesson: Lesson | null;
  setSelectedLesson: (lesson: Lesson) => void;
  completedLessons: number[];
  quizResults: { [key: number]: { score: number; passed: boolean } };
  activityData?: CourseActivityData;
}) {
  // Initialize activityData with the passed data or default empty object
  const [activityData, setActivityData] = useState<CourseActivityData>(
    initialActivityData || {
      lessonStatus: {},
    }
  );
  const [lessonModalVisible, setLessonModalVisible] = useState(false);

  const [sections, setSections] = useState<Section[]>([]);
  const [loading, setLoading] = useState(true);
  const [activeSections, setActiveSections] = useState<number[]>([]);

  const [user, setUser] = useState<any>(null);
  const scrollViewRef = useRef<ScrollView>(null);
  const [sectionMeasurements, setSectionMeasurements] = useState<{[key: number]: {y: number, height: number}}>({});
  const [lessonMeasurements, setLessonMeasurements] = useState<{[key: number]: {y: number, height: number}}>({});

  const [loaded, error] = useFonts({
    'Kanit-Regular': require('../../../assets/fonts/Kanit-Regular.ttf'),
  });

  // Initialize activity tracking API hooks
  const { 
    enrollInCourse,
    fetchUserProgress,
    startContent,
    logTime,
    completeContent
  } = useUserActivity({ 
    userId: user?.ID, 
    courseId 
  });

  // Use our extracted custom hook for lesson tracking
  const {
    handleUserActivity,
    handleLessonStart,
    handleLessonComplete,
    logLessonTime,
    getContentType
  } = useLessonTracking({
    user,
    startContent,
    logTime,
    completeContent,
    activityData,
    setActivityData
  });

  // Update activityData when completedLessons changes
  useEffect(() => {
    if (completedLessons && completedLessons.length > 0) {
      // Create a new lessonStatus object with completed lessons
      const newLessonStatus: Record<number, { completed: boolean }> = {};
      
      // Add each completed lesson to the new status object
      completedLessons.forEach(lessonId => {
        newLessonStatus[lessonId] = { completed: true };
      });
      
      // Update the state with type-safe approach
      setActivityData(prevState => {
        // Create a new merged lessonStatus object
        const updatedLessonStatus: Record<number, string | { completed: boolean }> = {
          ...prevState.lessonStatus,
          ...newLessonStatus
        };
        
        // Return a new activityData object with the updated lessonStatus
        return {
          ...prevState,
          lessonStatus: updatedLessonStatus
        };
      });
    }
  }, [completedLessons]);

  // Function to navigate to a specific lesson
  const navigateToLesson = (lesson: Lesson) => {
    if (lesson) {
      setSelectedLesson(lesson);
      setLessonModalVisible(true); // Show the modal
      handleLessonStart(lesson);
    }
  };

  const closeLessonModal = () => {
    setLessonModalVisible(false);
  };

  const handleModalLessonComplete = (lessonId: number, completed: boolean) => {
    if (selectedLesson) {
      handleLessonComplete(selectedLesson);
    }
  };

  // Toggle section collapse/expand
  const toggleSection = (sectionId: number) => {
    // Check if we're expanding a section
    const isExpanding = !activeSections.includes(sectionId);
    
    setActiveSections((prevActive) =>
      prevActive.includes(sectionId)
        ? prevActive.filter((id) => id !== sectionId)
        : [...prevActive, sectionId]
    );
    
    // Track user activity when toggling sections
    handleUserActivity();
    
    // If expanding a section, find the section element and scroll to it
    if (isExpanding) {
      // Use setTimeout to wait for the state update and UI to render
      setTimeout(() => {
        if (sectionMeasurements[sectionId] && scrollViewRef.current) {
          scrollViewRef.current.scrollTo({
            y: sectionMeasurements[sectionId].y,
            animated: true
          });
        }
      }, 100);
    }
  };

  // Initialize course activity tracking
  const initializeCourseActivity = async () => {
    if (!user?.ID) return;
    
    try {
      const result = await enrollInCourse();
      if (result) {
        const activityId = 'activityId' in result ? result.activityId : result.courseActivityId;
        if (activityId) {
          setActivityData(prev => ({ 
            ...prev, 
            activityId 
          }));
        }
      }
    } catch (error) {
      console.error("❌ Error initializing course activity:", error);
    }
  };

  // Data loading effect
  useEffect(() => {
    const fetchUserAndCourseData = async () => {
      
      try {
        // 1. Fetch user data first
        const userData = await AsyncStorage.getItem("user");
        const parsedUser = userData ? JSON.parse(userData) : null;
        setUser(parsedUser);
  
        // 2. Fetch course content
        const contentResponse = await fetch(`${API_URL}/courses/content/${courseId}`,
          {
            headers: {
              "Content-Type": "application/json",
              "Authorization": `${Token}`,
            },
          }
        );
        const contentData = await contentResponse.json();
        setSections(contentData?.sections ?? []);
  
        // 3. Proceed only if user is logged in
        if (parsedUser?.ID) {
          const progressData = await fetchUserProgress();
          
          if (progressData) {
            setActivityData(prevState => ({
              ...prevState,
              lessonStatus: progressData.lessonStatus || {},
              activityId: progressData.courseActivityId,
            }));
          }
  
          // Initialize enrollment
          await initializeCourseActivity();
        }
      } catch (error) {
        console.error("❌ Error fetching data:", error);
      } finally {
        setLoading(false);
      }
    };
  
    fetchUserAndCourseData();
  }, [courseId]);
 
  // Track user activity and time spent
  useEffect(() => {
    if (selectedLesson) {
      const sectionWithLesson = sections.find((section) =>
        section.items.some((lesson) => lesson.id === selectedLesson?.id)
      );
  
      if (sectionWithLesson && !activeSections.includes(sectionWithLesson.id)) {
        // First update the active sections state
        setActiveSections((prevActive) => [...prevActive, sectionWithLesson.id]);
        
        // Then try to find the lesson in the DOM and scroll to it
        setTimeout(() => {
          if (scrollViewRef.current && lessonMeasurements[selectedLesson.id]) {
            scrollViewRef.current.scrollTo({
              y: lessonMeasurements[selectedLesson.id].y - 100, // Scroll to position with some offset
              animated: true
            });
          }
        }, 300); 
      }
    }
  }, [selectedLesson, sections]);

  if (loading) {
    return <ActivityIndicator size="large" color="#2e7d32" style={styles.loader} />;
  }

  // Add extra bottom padding when a lesson is selected for better appearance
  const bottomPadding = selectedLesson ? 90 : 20; // 90px for the action bar height + some margin

 // In CourseLearning.tsx, modify the return statement 
// In CourseLearning.tsx, modify the return statement to include LessonController
return (
    <View style={localStyles.mainContainer}>
      <ScrollView 
        ref={scrollViewRef}
        style={localStyles.scrollView}
        contentContainerStyle={[
          localStyles.scrollViewContent,
          { paddingBottom: bottomPadding }
        ]}
        onScrollBeginDrag={handleUserActivity}
        onTouchStart={handleUserActivity}
      >
        <SectionList 
          sections={sections}
          activeSections={activeSections}
          toggleSection={toggleSection}
          selectedLesson={selectedLesson}
          setSelectedLesson={navigateToLesson} // Use navigateToLesson here
          activityData={activityData}
          handleUserActivity={handleUserActivity}
          setSectionMeasurements={setSectionMeasurements}
          setLessonMeasurements={setLessonMeasurements}
          completedLessons={completedLessons}
        />
      </ScrollView>
      
      {/* The floating action bar for navigation between lessons */}
      {selectedLesson && (
        <FloatingActionBar 
          selectedLesson={selectedLesson}
          activityData={activityData}
          handleLessonComplete={handleLessonComplete}
          sections={sections}
          navigateToLesson={navigateToLesson}
        />
      )}
      
      {/* Lesson Content Modal */}
      <LessonContentModal
        visible={lessonModalVisible}
        onClose={closeLessonModal}
        lesson={selectedLesson}
        courseId={courseId} 
        onLessonComplete={handleModalLessonComplete}
      />
    </View>
  );
}

// Redesigned styles without progress bar
const localStyles = StyleSheet.create({
  contentLayout: {
    flex: 1,
    flexDirection: 'column',
  },
  lessonContentWrapper: {
    flex: 1,
    marginTop: 15,
    marginBottom: 20,
    backgroundColor: '#fff',
    borderRadius: 8,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: '#e0e0e0',
  },
  mainContainer: {
    flex: 1,
    padding: 10,
    backgroundColor: '#fff',
    position: 'relative', // Important for absolute positioning of children
  },
  scrollView: {
    flex: 1,
    backgroundColor: '#fff',
  },
  scrollViewContent: {
    // Bottom padding will be applied dynamically
  },
  lessonContentContainer: {
    flex: 1,
    marginTop: 10,
    backgroundColor: '#fff',
    borderRadius: 8,
    overflow: 'hidden',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  }
});