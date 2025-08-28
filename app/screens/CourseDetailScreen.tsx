import React, { useEffect, useState } from "react";
import { useFonts } from "expo-font";
import {
  View,
  Text,
  Image,
  TouchableOpacity,
  ActivityIndicator,
  Alert,
  StatusBar,
  SafeAreaView,
  ScrollView,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { useRoute, useNavigation } from "@react-navigation/native";
import Constants from "expo-constants";
import AsyncStorage from "@react-native-async-storage/async-storage";
import CourseLearning from "../components/MyCourse/CourseLearning";
import EbookLesson from "../components/MyCourse/EbookLesson";
import QuizLessonModal from "../components/MyCourse/QuizLessonModal";
import VideoPlayer from "../components/MyCourse/VideoPlayer";
import CourseCurriculum from "../components/MyCourse/CourseCurriculum";
import CourseDetails from "../components/MyCourse/CourseDetails";
import styles from './CourseDetailScreen.styles';

const API_URL = Constants.expoConfig?.extra?.API_URL || "";
const Token = Constants.expoConfig?.extra?.Jwt_Token || "";

interface ProgressData {
  courseActivityId?: number;
  lessonStatus: Record<number, { completed: boolean }>;
  status?: string;
  startedAt?: string;
  modifiedAt?: string;
  completedAt?: string | null;
}

export default function CourseDetailScreen() {
  const route = useRoute<any>();
  const navigation = useNavigation<any>();
  const { courseId } = route.params || {};
  const [activeTab, setActiveTab] = useState('content'); // 'details', 'content', 'instructor', 'info'
  const [learningContent, setLearningContent] = useState<any>(null);
  const [course, setCourse] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [selectedLesson, setSelectedLesson] = useState<any>(null);
  const [isEnrolled, setIsEnrolled] = useState(false); // Default to not enrolled
  const [checkingEnrollment, setCheckingEnrollment] = useState(true);
  const [quizModalVisible, setQuizModalVisible] = useState(false);
  const [quizResults, setQuizResults] = useState<{
    [key: number]: { score: number; passed: boolean };
  }>({});
  const [completedLessons, setCompletedLessons] = useState<number[]>([]);
  const [courseProgress, setCourseProgress] = useState(0);
  const [progressData, setProgressData] = useState<ProgressData | null>(null);

  const [loaded, error] = useFonts({
    "Kanit-Regular": require("../../assets/fonts/Kanit-Regular.ttf"),
  });

  // Calculate course progress
  const calculateCourseProgress = (
    content: any,
    completedLessons: number[]
  ) => {
    if (!content?.sections || !completedLessons) return 0;

    const totalLessons = content.sections.reduce(
      (total: number, section: any) => total + section.items.length,
      0
    );

    const percentage =
      totalLessons > 0
        ? Math.round((completedLessons.length / totalLessons) * 100)
        : 0;

    return percentage;
  };

  // Update the check enrollment status function
  const checkEnrollmentStatus = async () => {
    setCheckingEnrollment(true);
    try {
      const userData = await AsyncStorage.getItem("user");
      if (!userData) {
        setIsEnrolled(false);
        setCheckingEnrollment(false);
        setLoading(false);
        return;
      }

      const user = JSON.parse(userData);

      const response = await fetch(
        `${API_URL}/user-activities/enrollment-status?userId=${user.ID}&courseId=${courseId}`,
        {
          headers: {
            "Content-Type": "application/json",
            Authorization: `${Token}`,
          },
        }
      );
      const data = await response.json();

      if (data.isEnrolled) {
        setIsEnrolled(true);
        fetchCourseContent();
        fetchCompletedLessons(user.ID);
      } else {
        setIsEnrolled(false);
      }

      setCheckingEnrollment(false);
      setLoading(false);
    } catch (error) {
      console.error("❌ Error checking enrollment status:", error);
      setIsEnrolled(false);
      setCheckingEnrollment(false);
      setLoading(false);
    }
  };

  // Updated fetchUserProgress function with proper error handling and URL construction
  const fetchUserProgress = async (userId: string) => {
    try {
      // Get authentication credentials from Constants
      const username = Constants.expoConfig?.extra?.Basic_Username || ""; 
      const password = Constants.expoConfig?.extra?.Basic_Password || ""; 
      const M_API = Constants.expoConfig?.extra?.M_API || "";

      // Create Base64 encoded auth string
      const auth = btoa(`${username}:${password}`);
      
      // Check if M_API is defined
      if (!M_API) {
        console.error("❌ Error: M_API is not defined in Constants");
        return null;
      }

      // Make the API request with proper error handling
      const response = await fetch(
        `${M_API}/course-progress?user_id=${userId}&course_id=${courseId}`,
        {
          headers: {
            "Content-Type": "application/json",
            "Authorization": `Basic ${auth}`,
          },
        }
      );
      
      // Check if the response is ok before parsing
      if (!response.ok) {
        console.error(`❌ API Error: ${response.status} ${response.statusText}`);
        return null;
      }
      
      const data = await response.json();
      
      if (data && data.length > 0) {
        const courseProgress = data[0]; // Get the first item from the array
        
        // Extract completed lesson IDs from the course progress data
        const completedLessonIds: number[] = [];
        
        // Process each section and its contents to find completed items
        courseProgress.items.forEach((section: any) => {
          if (section.contents && Array.isArray(section.contents)) {
            section.contents.forEach((content: any) => {
              if (content.completed) {
                completedLessonIds.push(content.item_id);
              }
            });
          }
        });
        
        // Set the completed lessons in state
        setCompletedLessons(completedLessonIds);
        
        // Calculate course progress percentage
        if (learningContent) {
          const progress = calculateCourseProgress(learningContent, completedLessonIds);
          setCourseProgress(progress);
        }
        
        // Create progress data object
        const progressResult: ProgressData = {
          courseActivityId: courseProgress.id,
          lessonStatus: completedLessonIds.reduce((acc: Record<number, { completed: boolean }>, lessonId) => {
            acc[lessonId] = { completed: true };
            return acc;
          }, {}),
          status: courseProgress.status,
          startedAt: courseProgress.started_at,
          modifiedAt: courseProgress.modified_at,
          completedAt: courseProgress.completed_at
        };
        
        // Store the progress data in state
        setProgressData(progressResult);
        
        return progressResult;
      } else {
        console.log("No progress data found for this user/course");
      }
      
      return null;
    } catch (error) {
      console.error("❌ Error fetching user progress:", error);
      if (error instanceof Error) {
        console.log("Error details:", error.message);
      } else {
        console.log("Error details:", error);
      }
      return null;
    }
  };

  // Function to complete a lesson - to be implemented with your API
  const completeLesson = async (
    userId: string,
    courseId: string,
    lessonId: number
  ) => {
    try {
      const username = Constants.expoConfig?.extra?.Basic_Username || "";
      const password = Constants.expoConfig?.extra?.Basic_Password || "";
      const M_API = Constants.expoConfig?.extra?.M_API || "";

      // Create Base64 encoded auth string
      const auth = btoa(`${username}:${password}`);

      const response = await fetch(`${M_API}/course-progress/mark-complete`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Basic ${auth}`,
        },
        body: JSON.stringify({
          user_id: userId,
          course_id: courseId,
          item_id: lessonId,
        }),
      });

      if (!response.ok) {
        console.error(
          `❌ API Error: ${response.status} ${response.statusText}`
        );
        return false;
      }

      // Refresh the progress data
      await fetchUserProgress(userId);
      return true;
    } catch (error) {
      console.error("❌ Error completing lesson:", error);
      return false;
    }
  };

  // Updated saveCompletedLesson function
  const saveCompletedLesson = async (lessonId: number) => {
    try {
      const userData = await AsyncStorage.getItem("user");
      if (!userData) return;

      const user = JSON.parse(userData);

      // Use the new completeLesson function
      const result = await completeLesson(user.ID, courseId, lessonId);

      if (!result) {
        // Fallback to old API if the new one fails
        await fetch(`${API_URL}/user-activities/complete-course`, {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `${Token}`,
          },
          body: JSON.stringify({
            userId: user.ID,
            courseId: courseId,
            lessonId: lessonId,
          }),
        });
      }
    } catch (error) {
      console.error("❌ Error saving completed lesson:", error);
    }
  };

  // Replace the current fetchCompletedLessons function with this implementation
  const fetchCompletedLessons = async (userId: string) => {
    try {
      const progressData = await fetchUserProgress(userId);
    } catch (error) {
      console.error("❌ Error fetching completed lessons:", error);
    }
  };

  // Modified to handle preview content selection
  const handlePreviewLessonSelect = (lesson: any) => {
    if (lesson.preview) {
      setSelectedLesson(lesson);
    } else {
      Alert.alert(
        "ข้อความแจ้งเตือน",
        "คุณต้องลงทะเบียนเรียนคอร์สนี้ก่อนจึงจะสามารถดูเนื้อหาทั้งหมดได้",
        [
          { 
            text: "ลงทะเบียนเรียน", 
            onPress: handleEnroll 
          },
          { 
            text: "ยกเลิก", 
            style: "cancel" 
          }
        ]
      );
    }
  };

  // Update fetch methods to get course data
// Update fetch methods to get course data
const fetchCourseData = async () => {
  console.log("Fetching course data...", courseId);
  try {
    setLoading(true);
    
    const API_ENDPOINT = Constants.expoConfig?.extra?.M_API;
    // Get authentication credentials from Constants or use the provided ones
    const username = Constants.expoConfig?.extra?.Basic_Username;
    const password = Constants.expoConfig?.extra?.Basic_Password;
    
    // Create Base64 encoded auth string
    const auth = btoa(`${username}:${password}`);
    
    // Fetch course details using the Masteriyo API
    const BASE_URL = Constants.expoConfig?.extra?.BASE_URL || API_URL;
    const courseResponse = await fetch(
      `${API_ENDPOINT}/courses/${courseId}`,
      {
        headers: {
          "Content-Type": "application/json",
          "Authorization": `Basic ${auth}`,
        },
      }
    );
    
    if (!courseResponse.ok) {
      throw new Error(`API Error: ${courseResponse.status} ${courseResponse.statusText}`);
    }
    
    const courseData = await courseResponse.json();
    console.log("Course data fetched successfully:", courseData.name);
    
    // Format the course data to match your existing structure
    const formattedCourseData = {
      ID: courseData.id,
      post_title: courseData.name,
      thumbnail_url: courseData.featured_image || "https://example.com/placeholder.jpg",
      featured_video_url: courseData.featured_video_url,
      // Add other properties you need from the response
    };
    
    setCourse(formattedCourseData);
    
    // Check if user is enrolled
    await checkEnrollmentStatus();

  } catch (error) {
    console.error("❌ Error in initial data loading:", error);
    Alert.alert(
      "เกิดข้อผิดพลาด",
      "ไม่สามารถโหลดข้อมูลคอร์สเรียนได้ กรุณาลองอีกครั้ง"
    );
    setLoading(false);
  }
};

  // Load course details and check enrollment status
  useEffect(() => {
    fetchCourseData();
  }, [courseId]);
  
  // Handle quiz completion
  const handleQuizComplete = (score: number, passed: boolean) => {
    if (selectedLesson?.id) {
      // Update local state
      setQuizResults({
        ...quizResults,
        [selectedLesson.id]: { score, passed },
      });

      // Also mark lesson as completed
      if (!completedLessons.includes(selectedLesson.id)) {
        const updatedCompletedLessons = [
          ...completedLessons,
          selectedLesson.id,
        ];
        setCompletedLessons(updatedCompletedLessons);

        if (learningContent) {
          const progress = calculateCourseProgress(
            learningContent,
            updatedCompletedLessons
          );
          setCourseProgress(progress);
        }

        // Save to backend
        saveCompletedLesson(selectedLesson.id);
      }
    }
  };

  // Function to handle enrollment
  const handleEnroll = async () => {
    try {
      setLoading(true);
      const userData = await AsyncStorage.getItem("user");
      if (!userData) {
        Alert.alert("โปรดเข้าสู่ระบบ", "คุณต้องเข้าสู่ระบบก่อนลงทะเบียนคอร์ส");
        setLoading(false);
        return;
      }

      const user = JSON.parse(userData);

      const response = await fetch(`${API_URL}/user-activities/enroll`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `${Token}`,
        },
        body: JSON.stringify({
          userId: user.ID,
          courseId: courseId,
        }),
      });

      if (!response.ok) {
        throw new Error("Failed to enroll");
      }

      setIsEnrolled(true);
      fetchCourseContent();
      fetchCompletedLessons(user.ID);
    } catch (error) {
      console.error("❌ Error enrolling in course:", error);
      Alert.alert(
        "เกิดข้อผิดพลาด",
        "ไม่สามารถลงทะเบียนคอร์สได้ กรุณาลองอีกครั้ง"
      );
    } finally {
      setLoading(false);
    }
  };
  
  // Function to fetch course content
  const fetchCourseContent = async () => {
    try {
      const response = await fetch(`${API_URL}/courses/content/${courseId}`, {
        headers: {
          "Content-Type": "application/json",
          Authorization: `${Token}`,
        },
      });
      const data = await response.json();

      setLearningContent(data);

      if (completedLessons && completedLessons.length > 0) {
        const progress = calculateCourseProgress(data, completedLessons);
        setCourseProgress(progress);
      }
    } catch (error) {
      console.error("❌ Error fetching learning content:", error);
      Alert.alert(
        "เกิดข้อผิดพลาด",
        "ไม่สามารถโหลดเนื้อหาคอร์สเรียนได้ กรุณาลองอีกครั้ง"
      );
    }
  };

  // Add this function to calculate total lessons
const getTotalLessonsCount = () => {
  if (!learningContent?.sections) return 0;
  
  return learningContent.sections.reduce(
    (total: number, section: { items: { length: number }[] }) => total + section.items.length,
    0
  );
};

  // Handle lesson selection
  useEffect(() => {
    if (selectedLesson?.type === "mto-quiz") {
      setQuizModalVisible(true);
    } else {
      setQuizModalVisible(false);
    }
  }, [selectedLesson]);

  // Get the video source from lesson or course
  const getVideoSource = () => {
    if (selectedLesson?.video) {
      return selectedLesson.video;
    } else if (selectedLesson?.videoUrl) {
      return selectedLesson.videoUrl;
    } else if (course?.featured_video_url) {
      return course.featured_video_url;
    }
    return null;
  };

  // Function to render content based on lesson type
  const renderLessonContent = () => {
    if (!selectedLesson) {
      // Return course thumbnail if no lesson selected
      return (
        <Image
          source={{
            uri: String(course?.thumbnail_url) || "https://example.com/placeholder.jpg",
          }}
          style={styles.thumbnail}
        />
      );
    }

    // If lesson has video
    const videoSource = getVideoSource();
    if (videoSource) {
      return <VideoPlayer source={videoSource} style={styles.video} />;
    }

    // If lesson has iframe content (e.g., embedded content)
    if (
      selectedLesson.description &&
      selectedLesson.description.includes("<iframe")
    ) {
      return <EbookLesson lesson={selectedLesson} />;
    }

    // Default to quiz placeholder for other lesson types
    return (
      <View style={styles.quizPlaceholder}>
        <Text style={styles.quizPlaceholderText}>
          แบบทดสอบ: {selectedLesson.title}
        </Text>
        {quizResults[selectedLesson.id] ? (
          <View style={styles.quizResultSummary}>
            <Text style={styles.quizScoreText}>
              คะแนน: {quizResults[selectedLesson.id].score}%
            </Text>
            <Text
              style={[
                styles.quizPassStatus,
                quizResults[selectedLesson.id].passed
                  ? styles.quizPassedText
                  : styles.quizFailedText,
              ]}
            >
              {quizResults[selectedLesson.id].passed ? "ผ่าน" : "ไม่ผ่าน"}
            </Text>
          </View>
        ) : null}
        <TouchableOpacity
          style={styles.startQuizButton}
          onPress={() => setQuizModalVisible(true)}
        >
          <Text style={styles.startQuizButtonText}>
            {quizResults[selectedLesson.id]
              ? "ทำแบบทดสอบอีกครั้ง"
              : "เริ่มทำแบบทดสอบ"}
          </Text>
        </TouchableOpacity>
      </View>
    );
  };

  // Render tab content based on active tab
// Render tab content based on active tab
const renderTabContent = () => {
  switch (activeTab) {
    case 'details':
      return (
        <CourseDetails 
          course={course} 
          isEnrolled={isEnrolled} 
          onEnrollPress={handleEnroll} 
        />
      );
    case 'content':
      if (isEnrolled) {
        return (
          <CourseLearning
            courseId={courseId}
            selectedLesson={selectedLesson}
            setSelectedLesson={setSelectedLesson}
            completedLessons={completedLessons}
            quizResults={quizResults}
            activityData={progressData || undefined} // Pass the progress data to CourseLearning
          />
        );
      } else {
        return (
          <>
      <CourseCurriculum 
  courseId={courseId} 
  isEnrolled={isEnrolled}
  onSelectLesson={handlePreviewLessonSelect}
  progressData={progressData} // Add this
  completedLessons={completedLessons} // Add this
/>
            
            {/* Enrollment CTA */}
            <View style={styles.enrollButtonContainer}>
              <TouchableOpacity
                style={styles.enrollButton}
                onPress={handleEnroll}
                disabled={loading}
              >
                <Text style={styles.enrollButtonText}>ลงทะเบียนเรียนตอนนี้</Text>
              </TouchableOpacity>
            </View>
          </>
        );
      }
    case 'instructor':
      // Placeholder for instructor tab
      return (
        <View style={styles.placeholderContainer}>
          <Ionicons name="person" size={48} color="#ccc" />
          <Text style={styles.placeholderText}>ข้อมูลผู้สอนจะมาเร็วๆนี้</Text>
        </View>
      );
    case 'info':
      // Placeholder for course info tab
      return (
        <View style={styles.placeholderContainer}>
          <Ionicons name="information-circle" size={48} color="#ccc" />
          <Text style={styles.placeholderText}>ข้อมูลเพิ่มเติมจะมาเร็วๆนี้</Text>
        </View>
      );
    default:
      return null;
  }
};

  if (loading || checkingEnrollment) {
    return (
      <ActivityIndicator size="large" color="#2e7d32" style={styles.loader} />
    );
  }

  return (
    <SafeAreaView style={styles.safeArea}>
      <StatusBar backgroundColor="#006C45" barStyle="light-content" />
      <View style={styles.container}>
        {/* Course Title Banner */}
        <View style={styles.titleBanner}>
          <TouchableOpacity
            style={styles.backButton}
            onPress={() => navigation.goBack()}
          >
            <Ionicons name="arrow-back" size={24} color="white" />
          </TouchableOpacity>
          <Text style={styles.titleText} numberOfLines={1}>
            {course?.post_title || "การจัดการและการวิเคราะห์ข้อมูล: Comp..."}
          </Text>
        </View>

        {isEnrolled ? (
  <>
    {/* Learning subtitle - Only show when enrolled */}
    <View style={styles.subtitleBanner}>
      <Text style={styles.subtitleText}>
        กำลังเรียน: {selectedLesson?.title || "แนะนำหลักสูตร"}
      </Text>
    </View>

    {/* Progress Bar */}
    <View style={styles.progressContainer}>
  <View style={styles.progressBarContainer}>
    <View
      style={[styles.progressBar, { width: `${courseProgress}%` }]}
    />
  </View>
  <Text style={styles.progressText}>
    {courseProgress}% Completed 
    {progressData?.status === 'completed' && " (Course Completed!)"}
  </Text>
  {progressData?.startedAt && (
    <Text style={styles.progressDateText}>
      Started: {new Date(progressData.startedAt).toLocaleDateString()}
    </Text>
  )}
</View>
  </>
) : (
  <>
    {/* Non-enrolled UI - Just show thumbnail */}
    <View style={styles.contentArea}>
      <Image
        source={{
          uri: String(course?.thumbnail_url) || "https://example.com/placeholder.jpg",
        }}
        style={styles.thumbnail}
      />
    </View>
  </>
)}
{isEnrolled && progressData && (
  <View style={styles.progressSummaryContainer}>
    <Text style={styles.progressSummaryTitle}>ความคืบหน้าของคุณ</Text>
    <View style={styles.progressSummaryRow}>
      <Text>สถานะ: </Text>
      <Text style={styles.progressStatus}>
        {progressData.status || 'กำลังเรียน'}
      </Text>
    </View>
    <View style={styles.progressSummaryRow}>
      <Text>เริ่มเรียนเมื่อ: </Text>
      <Text>{progressData.startedAt ? 
        new Date(progressData.startedAt).toLocaleDateString() : 'ไม่มีข้อมูล'}</Text>
    </View>
    {progressData.completedAt && (
      <View style={styles.progressSummaryRow}>
        <Text>เรียนจบเมื่อ: </Text>
        <Text>{new Date(progressData.completedAt).toLocaleDateString()}</Text>
      </View>
    )}
    <View style={styles.progressSummaryRow}>
      <Text>บทเรียนที่เรียนจบ: </Text>
      <Text>{completedLessons.length} / {getTotalLessonsCount()}</Text>
    </View>
  </View>
)}
        {/* Tab Navigation */}
        <View style={styles.tabContainer}>
          <TouchableOpacity 
            style={[styles.tabItem, activeTab === 'details' && styles.activeTab]}
            onPress={() => setActiveTab('details')}
          >
            <Text style={[styles.tabText, activeTab === 'details' && styles.activeTabText]}>รายละเอียด</Text>
          </TouchableOpacity>
          <TouchableOpacity 
            style={[styles.tabItem, activeTab === 'content' && styles.activeTab]}
            onPress={() => setActiveTab('content')}
          >
            <Text style={[styles.tabText, activeTab === 'content' && styles.activeTabText]}>เนื้อหา</Text>
          </TouchableOpacity>
          <TouchableOpacity 
            style={[styles.tabItem, activeTab === 'instructor' && styles.activeTab]}
            onPress={() => setActiveTab('instructor')}
          >
            <Text style={[styles.tabText, activeTab === 'instructor' && styles.activeTabText]}>ผู้สอน</Text>
          </TouchableOpacity>
          <TouchableOpacity 
            style={[styles.tabItem, activeTab === 'info' && styles.activeTab]}
            onPress={() => setActiveTab('info')}
          >
            <Text style={[styles.tabText, activeTab === 'info' && styles.activeTabText]}>ข้อมูลหลักสูตร</Text>
          </TouchableOpacity>
        </View>

        {/* Main Content - Based on active tab */}
        <View style={styles.mainContent}>
          {renderTabContent()}
        </View>

        {/* Quiz Modal - Shown for both enrolled and preview users */}
        {selectedLesson && (
          <QuizLessonModal
            visible={quizModalVisible}
            onClose={() => setQuizModalVisible(false)}
            lesson={selectedLesson}
            courseId={courseId}
            onQuizComplete={handleQuizComplete}
          />
        )}
      </View>
    </SafeAreaView>
  );
}