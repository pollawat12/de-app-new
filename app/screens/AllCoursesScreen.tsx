import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  ActivityIndicator,
  TouchableOpacity,
  SafeAreaView,
  StatusBar,
  RefreshControl,
} from 'react-native';
import { useNavigation } from '@react-navigation/native';
import Constants from 'expo-constants';
import CourseCard from '../components/Home/CourseCard';
import { Ionicons } from '@expo/vector-icons';

const API_URL = Constants.expoConfig?.extra?.API_URL || '';
const Token = Constants.expoConfig?.extra?.Jwt_Token || '';

interface AllCoursesScreenProps {
  route: {
    params: {
      type: 'latest' | 'popular';
    };
  };
}

export default function AllCoursesScreen({ route }: AllCoursesScreenProps) {
  const [courses, setCourses] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const navigation = useNavigation();
  const { type } = route.params;

  const fetchCourses = async () => {
    try {
      const response = await fetch(`${API_URL}/courses/public-courses`, {
        headers: {
          'Content-Type': 'application/json',
          Authorization: `${Token}`,
        },
      });

      if (!response.ok) {
        throw new Error(`Error: ${response.status}`);
      }

      const data = await response.json();
      const formattedCourses = data.map((course: any) => ({
        ID: course.ID,
        image: {
          uri: `https://virtualclassroom.stou.ac.th${course.thumbnail_url}`,
        },
        title: course.post_title,
        instructor: course.first_name
          ? `${course.first_name} ${course.last_name}`
          : course.user_login,
        description: course.category_name,
        category_name: course.category_name,
        price: course.price === '0' ? 'ฟรี' : `${course.price} บาท`,
        comment_count: parseInt(course.review_count),
        duration: course.duration_hours,
        average_rating: parseFloat(course.average_rating),
      }));

      // Sort courses based on type
      const sortedCourses = [...formattedCourses].sort((a, b) => {
        if (type === 'popular') {
          return b.average_rating - a.average_rating;
        } else {
          // For latest courses, we can sort by ID assuming higher IDs are newer
          return parseInt(b.ID) - parseInt(a.ID);
        }
      });

      setCourses(sortedCourses);
    } catch (error) {
      console.error('Error fetching courses:', error);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useEffect(() => {
    fetchCourses();
  }, []);

  const onRefresh = () => {
    setRefreshing(true);
    fetchCourses();
  };

  if (loading) {
    return (
      <SafeAreaView style={styles.container}>
        <StatusBar barStyle="dark-content" backgroundColor="#f5f5f5" />
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color="#2e7d32" />
          <Text style={styles.loadingText}>กำลังโหลดคอร์สเรียน...</Text>
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar barStyle="dark-content" backgroundColor="#f5f5f5" />
      <View style={styles.header}>
        <TouchableOpacity
          style={styles.backButton}
          onPress={() => navigation.goBack()}
        >
          <Ionicons name="arrow-back" size={24} color="#333" />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>
          {type === 'latest' ? 'คอร์สใหม่ล่าสุดทั้งหมด' : 'คอร์สยอดนิยมทั้งหมด'}
        </Text>
        <View style={styles.placeholderView} />
      </View>

      <FlatList
        data={courses}
        renderItem={({ item }) => (
          <TouchableOpacity
            onPress={() =>
              /*@ts-ignore*/
              navigation.navigate('CourseDetail', {
                courseId: item.ID,
              })
            }
            activeOpacity={0.7}
          >
            <CourseCard {...item} />
          </TouchableOpacity>
        )}
        keyExtractor={(item) => item.ID.toString()}
        numColumns={2}
        contentContainerStyle={styles.courseList}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={onRefresh}
            colors={['#2e7d32']}
          />
        }
        ListEmptyComponent={
          <View style={styles.emptyContainer}>
            <Ionicons name="book-outline" size={64} color="#ccc" />
            <Text style={styles.emptyText}>ไม่พบคอร์สเรียน</Text>
          </View>
        }
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f5f5f5',
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 12,
    backgroundColor: '#f5f5f5',
  },
  backButton: {
    padding: 8,
  },
  headerTitle: {
    flex: 1,
    fontSize: 18,
    fontWeight: 'bold',
    color: '#333',
    textAlign: 'center',
  },
  placeholderView: {
    width: 40,
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  loadingText: {
    marginTop: 10,
    color: '#666',
    fontSize: 16,
  },
  courseList: {
    padding: 8,
  },
  emptyContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },
  emptyText: {
    marginTop: 10,
    color: '#666',
    fontSize: 16,
  },
}); 