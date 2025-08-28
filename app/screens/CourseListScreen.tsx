import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  ActivityIndicator,
  SafeAreaView,
  StatusBar,
  TouchableOpacity,
  RefreshControl,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import AsyncStorage from '@react-native-async-storage/async-storage';
import Constants from 'expo-constants';
import CourseActivityCard from '../components/Profile/CourseActivityCard';

import { NavigationProp } from '@react-navigation/native';

interface Course {
    id: string;
    name: string;
    progress: string;
    status: string;
    started_at: string;
    completed_lessons: number;
    total_lessons: number;
    completed_quizzes: number;
    total_quizzes: number;
  }
const CourseListScreen = ({ navigation }: { navigation: NavigationProp<any> }) => {
  const [courses, setCourses] = useState<Course[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [activeFilter, setActiveFilter] = useState('all'); // 'all', 'in-progress', 'completed'

  // Fetch user course activity data
  const fetchUserCourses = async () => {
    try {
      setError(null);
      
      // Get user data from AsyncStorage
      const userDataStr = await AsyncStorage.getItem('user');
      if (!userDataStr) {
        setError('User data not found');
        setLoading(false);
        setRefreshing(false);
        return;
      }
      
      const user = JSON.parse(userDataStr);
      const userId = user.ID;
      
      // Get authentication credentials from Constants
      const username = Constants.expoConfig?.extra?.Basic_Username || '';
      const password = Constants.expoConfig?.extra?.Basic_Password || '';
      const M_API = Constants.expoConfig?.extra?.M_API || '';
      
      // Create Base64 encoded auth string
      const auth = btoa(`${username}:${password}`);
      
      // Fetch user reports
      const response = await fetch(
        `${M_API}/student-reports/${userId}`,
        {
          headers: {
            'Content-Type': 'application/json',
            'Authorization': `Basic ${auth}`,
          },
        }
      );
      
      if (!response.ok) {
        throw new Error(`Error fetching courses: ${response.status}`);
      }
      
      const data = await response.json();
      
      if (data && data.enrolled_courses) {
        setCourses(data.enrolled_courses);
      } else {
        setCourses([]);
      }
    } catch (err) {
      console.error('Error fetching user courses:', err);
      if (err instanceof Error) {
        setError(err.message);
      } else {
        setError('An unknown error occurred');
      }
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  // Handle pull-to-refresh
  const onRefresh = () => {
    setRefreshing(true);
    fetchUserCourses();
  };

  // Fetch data on component mount
  useEffect(() => {
    fetchUserCourses();
  }, []);

  // Filter courses based on active filter
  const getFilteredCourses = () => {
    switch (activeFilter) {
      case 'in-progress':
        return courses.filter(course => 
          course.progress !== '100%' && 
          course.status === 'publish'
        );
      case 'completed':
        return courses.filter(course => 
          course.progress === '100%'
        );
      default: // 'all'
        return courses;
    }
  };

  // Count courses by status
  const courseCounts = {
    all: courses.length,
    inProgress: courses.filter(course => 
      course.progress !== '100%' && 
      course.status === 'publish'
    ).length,
    completed: courses.filter(course => 
      course.progress === '100%'
    ).length,
  };

  const filteredCourses = getFilteredCourses();

  // Render empty state
  const renderEmptyState = () => (
    <View style={styles.emptyContainer}>
      <Ionicons name="book-outline" size={64} color="#ccc" />
      <Text style={styles.emptyTitle}>ไม่พบคอร์สเรียน</Text>
      <Text style={styles.emptyText}>
        {activeFilter === 'all' 
          ? 'คุณยังไม่ได้ลงทะเบียนเรียนในคอร์สใดๆ' 
          : activeFilter === 'in-progress'
            ? 'คุณไม่มีคอร์สที่กำลังเรียนอยู่'
            : 'คุณยังไม่ได้เรียนจบคอร์สใดๆ'}
      </Text>
      {activeFilter !== 'all' && (
        <TouchableOpacity 
          style={styles.actionButton}
          onPress={() => {
            if (activeFilter !== 'all') {
              setActiveFilter('all');
            }
          }}        >
          <Text style={styles.actionButtonText}>แสดงคอร์สทั้งหมด</Text>
        </TouchableOpacity>
      )}
    </View>
  );

  if (loading && !refreshing) {
    return (
      <SafeAreaView style={styles.safeArea}>
        <StatusBar backgroundColor="#006C45" barStyle="light-content" />
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color="#006C45" />
          <Text style={styles.loadingText}>กำลังโหลดคอร์สเรียน...</Text>
        </View>
      </SafeAreaView>
    );
  }

  if (error && !refreshing) {
    return (
      <SafeAreaView style={styles.safeArea}>
        <StatusBar backgroundColor="#006C45" barStyle="light-content" />
        <View style={styles.errorContainer}>
          <Ionicons name="alert-circle-outline" size={48} color="#f44336" />
          <Text style={styles.errorTitle}>เกิดข้อผิดพลาด</Text>
          <Text style={styles.errorMessage}>{error}</Text>
          <TouchableOpacity style={styles.retryButton} onPress={fetchUserCourses}>
            <Text style={styles.retryButtonText}>ลองอีกครั้ง</Text>
          </TouchableOpacity>
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.safeArea}>
      <StatusBar backgroundColor="#006C45" barStyle="light-content" />
      
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backButton}>
          <Ionicons name="arrow-back" size={24} color="white" />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>คอร์สเรียนของฉัน</Text>
        <View style={styles.placeholderView} />
      </View>
      
      {/* Filter Tabs */}
      <View style={styles.filterContainer}>
        <TouchableOpacity 
          style={[
            styles.filterTab, 
            activeFilter === 'all' && styles.activeFilterTab
          ]}
          onPress={() => setActiveFilter('all')}
        >
          <Text style={[
            styles.filterText,
            activeFilter === 'all' && styles.activeFilterText
          ]}>
            ทั้งหมด ({courseCounts.all})
          </Text>
        </TouchableOpacity>
        
        <TouchableOpacity 
          style={[
            styles.filterTab, 
            activeFilter === 'in-progress' && styles.activeFilterTab
          ]}
          onPress={() => setActiveFilter('in-progress')}
        >
          <Text style={[
            styles.filterText,
            activeFilter === 'in-progress' && styles.activeFilterText
          ]}>
            กำลังเรียน ({courseCounts.inProgress})
          </Text>
        </TouchableOpacity>
        
        <TouchableOpacity 
          style={[
            styles.filterTab, 
            activeFilter === 'completed' && styles.activeFilterTab
          ]}
          onPress={() => setActiveFilter('completed')}
        >
          <Text style={[
            styles.filterText,
            activeFilter === 'completed' && styles.activeFilterText
          ]}>
            เรียนจบแล้ว ({courseCounts.completed})
          </Text>
        </TouchableOpacity>
      </View>
      
      {/* Course List */}
      <FlatList
        contentContainerStyle={styles.listContainer}
        data={filteredCourses}
        renderItem={({ item }) => <CourseActivityCard course={item} />}
        keyExtractor={(item) => item.id.toString()}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={onRefresh}
            colors={['#006C45']}
            tintColor="#006C45"
          />
        }
        ListEmptyComponent={renderEmptyState}
        showsVerticalScrollIndicator={false}
      />
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: '#006C45',
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingVertical: 16,
    backgroundColor: '#006C45',
  },
  backButton: {
    padding: 4,
  },
  headerTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: 'white',
    fontFamily: 'Kanit-Regular',
  },
  placeholderView: {
    width: 32,
  },
  filterContainer: {
    flexDirection: 'row',
    backgroundColor: '#006C45',
    paddingHorizontal: 16,
    paddingBottom: 16,
  },
  filterTab: {
    paddingVertical: 8,
    paddingHorizontal: 12,
    marginRight: 8,
    borderRadius: 16,
    backgroundColor: 'rgba(255, 255, 255, 0.2)',
  },
  activeFilterTab: {
    backgroundColor: 'white',
  },
  filterText: {
    color: 'rgba(255, 255, 255, 0.9)',
    fontSize: 14,
    fontFamily: 'Kanit-Regular',
  },
  activeFilterText: {
    color: '#006C45',
    fontWeight: 'bold',
  },
  listContainer: {
    paddingTop: 16,
    paddingBottom: 20,
    minHeight: '100%',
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
  errorTitle: {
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
    alignItems: 'center',
    justifyContent: 'center',
    padding: 40,
    marginTop: 20,
  },
  emptyTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#333',
    marginTop: 16,
    marginBottom: 8,
    fontFamily: 'Kanit-Regular',
  },
  emptyText: {
    fontSize: 14,
    color: '#666',
    textAlign: 'center',
    fontFamily: 'Kanit-Regular',
  },
  actionButton: {
    marginTop: 20,
    paddingVertical: 10,
    paddingHorizontal: 20,
    backgroundColor: '#006C45',
    borderRadius: 6,
  },
  actionButtonText: {
    color: 'white',
    fontSize: 14,
    fontFamily: 'Kanit-Regular',
  },
});

export default CourseListScreen;