import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  Image,
  StyleSheet,
  ScrollView,
  ActivityIndicator,
  TouchableOpacity,
  RefreshControl,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import AsyncStorage from '@react-native-async-storage/async-storage';
import Constants from 'expo-constants';
import { useNavigation } from '@react-navigation/native';
import { StackNavigationProp } from '@react-navigation/stack';

// Define navigation types
type RootStackParamList = {
  CourseDetail: { courseId: string };
};

type NavigationProp = StackNavigationProp<RootStackParamList, 'CourseDetail'>;

// Define component prop types
interface StatCardProps {
  title: string;
  value: number | string;
  subtitle?: string;
  icon: string;
  color: string;
}

const StatCard: React.FC<StatCardProps> = ({
  title,
  value,
  subtitle,
  icon,
  color,
}) => (
  <View style={[styles.card, { borderLeftColor: color }]}>
    <View style={styles.cardIconContainer}>
      <Ionicons name={icon as any} size={28} color={color} />
    </View>
    <View style={styles.cardContent}>
      <Text style={styles.cardTitle}>{title}</Text>
      <Text style={styles.cardValue}>{value}</Text>
      {subtitle && <Text style={styles.cardSubtitle}>{subtitle}</Text>}
    </View>
  </View>
);

// Progress bar component
interface ProgressBarProps {
  progress: number;
  color: string;
}

const ProgressBar: React.FC<ProgressBarProps> = ({ progress, color }) => (
  <View style={styles.progressBarContainer}>
    <View
      style={[
        styles.progressBar,
        { width: `${progress}%`, backgroundColor: color },
      ]}
    />
  </View>
);

// Component for displaying recent courses
interface Course {
  id: string;
  name: string;
  progress: string;
  started_at: string; // Add this line
}

interface RecentCoursesProps {
  courses: Course[];
}

const RecentCourses: React.FC<RecentCoursesProps> = ({ courses }) => {
  const navigation = useNavigation<NavigationProp>();
  
  return (
    <View style={styles.recentCoursesContainer}>
      <Text style={styles.sectionTitle}>คอร์สเรียนล่าสุด</Text>
      {courses.slice(0, 5).map((course, index) => (
        <TouchableOpacity
          key={index}
          onPress={() =>
            navigation.navigate("CourseDetail", { courseId: course.id })
          }
          activeOpacity={0.7} 
        >
          <View style={styles.courseItem}>
            <View style={styles.courseInfo}>
              <Text style={styles.courseName} numberOfLines={1}>
                {course.name}
              </Text>
              <View style={styles.courseProgressContainer}>
                <ProgressBar
                  progress={parseFloat(course.progress) || 0}
                  color="#006C45"
                />
                <Text style={styles.progressText}>{course.progress || "0%"}</Text>
              </View>
            </View>
            <Ionicons name="chevron-forward" size={20} color="#888" />
          </View>
        </TouchableOpacity>
      ))}
    </View>
  );
};

// Define user data interface
interface UserData {
  user_info: {
    avatar_url: string;
    first_name: string;
    last_name: string;
    display_name: string;
    email: string;
  };
  course_info: {
    enrolled_courses_count: number;
    completed_courses_count: number;
  };
  lesson_info: {
    total_lessons_count: number;
    completed_lessons: number;
  };
  quiz_info: {
    total_quizzes_count: number;
    completed_quizzes: number;
  };
  question_info: {
    completed_questions: number;
    total_correct_answers: number;
  };
  enrolled_courses: Course[];
}

// Main UserReports component
const UserReports: React.FC = () => {
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [userData, setUserData] = useState<UserData | null>(null);
  const [error, setError] = useState<string | null>(null);

  // Function to filter out duplicate courses by course ID
const filterDuplicateCourses = (courses: Course[]) => {
    const uniqueCourses = new Map();
    
    // For each course, keep only the most recent enrollment
    courses.forEach(course => {
      const existingCourse = uniqueCourses.get(course.id);
      
      // If this is the first time we've seen this course ID, or
      // if this enrollment is more recent than the one we've seen before
      if (!existingCourse || new Date(course.started_at) > new Date(existingCourse.started_at)) {
        uniqueCourses.set(course.id, course);
      }
    });
    
    // Convert the Map back to an array
    return Array.from(uniqueCourses.values());
  };

  // Fetch user reports data
  const fetchUserReports = async () => {
    try {
      setLoading(true);
      setError(null);

      // Get user data from AsyncStorage
      const userDataStr = await AsyncStorage.getItem("user");
      if (!userDataStr) {
        setError("User data not found");
        setLoading(false);
        return;
      }

      const user = JSON.parse(userDataStr);
      const userId = user.ID;

      // Get authentication credentials from Constants
      const username = Constants.expoConfig?.extra?.Basic_Username || "";
      const password = Constants.expoConfig?.extra?.Basic_Password || "";
      const M_API = Constants.expoConfig?.extra?.M_API || "";

      // Create Base64 encoded auth string
      const auth = btoa(`${username}:${password}`);

      // Fetch user reports
      const response = await fetch(`${M_API}/student-reports/${userId}`, {
        headers: {
          "Content-Type": "application/json",
          Authorization: `Basic ${auth}`,
        },
      });

      if (!response.ok) {
        throw new Error(`Error fetching reports: ${response.status}`);
      }

      const data = await response.json();
      if (data && data.enrolled_courses) {
        // Filter out duplicate courses
        const uniqueCourses = filterDuplicateCourses(data.enrolled_courses);
        
        // Create a new data object with the filtered courses
        const filteredData = {
          ...data,
          enrolled_courses: uniqueCourses
        };
        
        setUserData(filteredData);
      }
    } catch (err) {
      console.error("Error fetching user reports:", err);
      if (err instanceof Error) {
        setError(err.message);
      } else {
        setError("An unknown error occurred");
      }
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  // Handle pull-to-refresh
  const onRefresh = () => {
    setRefreshing(true);
    fetchUserReports();
  };

  // Fetch data on component mount
  useEffect(() => {
    fetchUserReports();
  }, []);

  if (loading && !refreshing) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color="#006C45" />
        <Text style={styles.loadingText}>กำลังโหลดข้อมูล...</Text>
      </View>
    );
  }

  if (error) {
    return (
      <View style={styles.errorContainer}>
        <Ionicons name="alert-circle-outline" size={48} color="#f44336" />
        <Text style={styles.errorText}>เกิดข้อผิดพลาด</Text>
        <Text style={styles.errorMessage}>{error}</Text>
        <TouchableOpacity style={styles.retryButton} onPress={fetchUserReports}>
          <Text style={styles.retryButtonText}>ลองอีกครั้ง</Text>
        </TouchableOpacity>
      </View>
    );
  }

  // If no data, show empty state
  if (!userData) {
    return (
      <View style={styles.emptyContainer}>
        <Ionicons name="document-outline" size={48} color="#888" />
        <Text style={styles.emptyText}>ไม่พบข้อมูลกิจกรรมผู้เรียน</Text>
        <TouchableOpacity style={styles.retryButton} onPress={fetchUserReports}>
          <Text style={styles.retryButtonText}>ลองอีกครั้ง</Text>
        </TouchableOpacity>
      </View>
    );
  }

  // Calculate completion percentages for cards
  const courseCompletionRate =
    userData.course_info.enrolled_courses_count > 0
      ? Math.round(
          (userData.course_info.completed_courses_count /
            userData.course_info.enrolled_courses_count) *
            100
        )
      : 0;

  const lessonCompletionRate =
    userData.lesson_info.total_lessons_count > 0
      ? Math.round(
          (userData.lesson_info.completed_lessons /
            userData.lesson_info.total_lessons_count) *
            100
        )
      : 0;

  const quizCompletionRate =
    userData.quiz_info.total_quizzes_count > 0
      ? Math.round(
          (userData.quiz_info.completed_quizzes /
            userData.quiz_info.total_quizzes_count) *
            100
        )
      : 0;

  return (
    <ScrollView
      style={styles.container}
      refreshControl={
        <RefreshControl
          refreshing={refreshing}
          onRefresh={onRefresh}
          colors={["#006C45"]}
          tintColor="#006C45"
        />
      }
    >
      {/* User Header */}
      <View style={styles.userHeader}>
        <Image
          source={{ uri: userData.user_info.avatar_url }}
          style={styles.avatar}
          defaultSource={require("../../../assets/user.png")}
        />
        <View style={styles.userInfo}>
          <Text style={styles.userName}>{userData.user_info.first_name} {userData.user_info.last_name}</Text>
          <Text style={styles.userEmail}>{userData.user_info.email}</Text>
        </View>
      </View>

      {/* Stats Cards */}
      <View style={styles.cardsContainer}>
        <StatCard
          title="คอร์สเรียน"
          value={userData.course_info.enrolled_courses_count}
          subtitle={`${userData.course_info.completed_courses_count} คอร์สสำเร็จ (${courseCompletionRate}%)`}
          icon="book-outline"
          color="#006C45"
        />

        <StatCard
          title="บทเรียน"
          value={userData.lesson_info.completed_lessons}
          subtitle={`จาก ${userData.lesson_info.total_lessons_count} บทเรียน (${lessonCompletionRate}%)`}
          icon="document-text-outline"
          color="#2196F3"
        />

        <StatCard
          title="แบบทดสอบ"
          value={userData.quiz_info.completed_quizzes}
          subtitle={`จาก ${userData.quiz_info.total_quizzes_count} แบบทดสอบ (${quizCompletionRate}%)`}
          icon="help-circle-outline"
          color="#FF9800"
        />

        <StatCard
          title="คำถามที่ตอบ"
          value={userData.question_info.completed_questions}
          subtitle={`ตอบถูก ${userData.question_info.total_correct_answers} คำถาม`}
          icon="chatbox-outline"
          color="#9C27B0"
        />
      </View>

      {/* Recent Courses */}
      {userData.enrolled_courses && userData.enrolled_courses.length > 0 && (
        <RecentCourses courses={userData.enrolled_courses} />
      )}

      {/* Overall Progress Card */}
      <View style={styles.overallProgressCard}>
        <Text style={styles.overallProgressTitle}>ความก้าวหน้าโดยรวม</Text>

        <View style={styles.progressRow}>
          <Text style={styles.progressLabel}>คอร์สที่กำลังเรียน</Text>
          <View style={styles.progressBarWrapper}>
            <ProgressBar progress={courseCompletionRate} color="#006C45" />
            <Text style={styles.progressPercentage}>
              {courseCompletionRate}%
            </Text>
          </View>
        </View>

        <View style={styles.progressRow}>
          <Text style={styles.progressLabel}>บทเรียนที่เรียนจบ</Text>
          <View style={styles.progressBarWrapper}>
            <ProgressBar progress={lessonCompletionRate} color="#2196F3" />
            <Text style={styles.progressPercentage}>
              {lessonCompletionRate}%
            </Text>
          </View>
        </View>

        <View style={styles.progressRow}>
          <Text style={styles.progressLabel}>แบบทดสอบที่ทำสำเร็จ</Text>
          <View style={styles.progressBarWrapper}>
            <ProgressBar progress={quizCompletionRate} color="#FF9800" />
            <Text style={styles.progressPercentage}>{quizCompletionRate}%</Text>
          </View>
        </View>
      </View>
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f5f5f5',
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#f5f5f5',
  },
  loadingText: {
    marginTop: 12,
    fontSize: 16,
    color: '#555',
    fontFamily: 'Kanit-Regular',
  },
  errorContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
    backgroundColor: '#f5f5f5',
  },
  errorText: {
    fontSize: 18,
    fontWeight: 'bold',
    marginTop: 12,
    color: '#333',
    fontFamily: 'Kanit-Regular',
  },
  errorMessage: {
    fontSize: 14,
    color: '#666',
    textAlign: 'center',
    marginTop: 8,
    fontFamily: 'Kanit-Regular',
  },
  retryButton: {
    marginTop: 20,
    paddingVertical: 10,
    paddingHorizontal: 20,
    backgroundColor: '#006C45',
    borderRadius: 6,
  },
  retryButtonText: {
    color: 'white',
    fontSize: 16,
    fontWeight: 'bold',
    fontFamily: 'Kanit-Regular',
  },
  emptyContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
    backgroundColor: '#f5f5f5',
  },
  emptyText: {
    fontSize: 16,
    color: '#666',
    textAlign: 'center',
    marginTop: 12,
    fontFamily: 'Kanit-Regular',
  },
  userHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 16,
    backgroundColor: '#006C45',
  },
  avatar: {
    width: 60,
    height: 60,
    borderRadius: 30,
    backgroundColor: '#e0e0e0',
  },
  userInfo: {
    marginLeft: 16,
    flex: 1,
  },
  userName: {
    fontSize: 18,
    fontWeight: 'bold',
    color: 'white',
    fontFamily: 'Kanit-Regular',
  },
  userEmail: {
    fontSize: 14,
    color: 'rgba(255, 255, 255, 0.8)',
    fontFamily: 'Kanit-Regular',
  },
  cardsContainer: {
    padding: 16,
  },
  card: {
    flexDirection: 'row',
    backgroundColor: 'white',
    borderRadius: 8,
    padding: 16,
    marginBottom: 12,
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 2,
    borderLeftWidth: 4,
  },
  cardIconContainer: {
    marginRight: 16,
    justifyContent: 'center',
  },
  cardContent: {
    flex: 1,
  },
  cardTitle: {
    fontSize: 14,
    color: '#555',
    marginBottom: 4,
    fontFamily: 'Kanit-Regular',
  },
  cardValue: {
    fontSize: 22,
    fontWeight: 'bold',
    color: '#333',
    fontFamily: 'Kanit-Regular',
  },
  cardSubtitle: {
    fontSize: 12,
    color: '#888',
    marginTop: 4,
    fontFamily: 'Kanit-Regular',
  },
  recentCoursesContainer: {
    padding: 16,
    backgroundColor: 'white',
    marginBottom: 16,
    borderRadius: 8,
    marginHorizontal: 16,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 16,
    fontFamily: 'Kanit-Regular',
  },
  courseItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#eee',
  },
  courseInfo: {
    flex: 1,
    marginRight: 8,
  },
  courseName: {
    fontSize: 16,
    color: '#333',
    marginBottom: 8,
    fontFamily: 'Kanit-Regular',
  },
  courseProgressContainer: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  progressText: {
    fontSize: 12,
    color: '#666',
    marginLeft: 8,
    fontFamily: 'Kanit-Regular',
  },
  progressBarContainer: {
    height: 8,
    backgroundColor: '#e0e0e0',
    borderRadius: 4,
    overflow: 'hidden',
    flex: 1,
  },
  progressBar: {
    height: '100%',
    borderRadius: 4,
  },
  overallProgressCard: {
    padding: 16,
    backgroundColor: 'white',
    marginBottom: 20,
    borderRadius: 8,
    marginHorizontal: 16,
  },
  overallProgressTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 16,
    fontFamily: 'Kanit-Regular',
  },
  progressRow: {
    marginBottom: 16,
  },
  progressLabel: {
    fontSize: 14,
    color: '#555',
    marginBottom: 8,
    fontFamily: 'Kanit-Regular',
  },
  progressBarWrapper: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  progressPercentage: {
    fontSize: 12,
    color: '#666',
    marginLeft: 8,
    width: 40,
    fontFamily: 'Kanit-Regular',
  },
});

export default UserReports;