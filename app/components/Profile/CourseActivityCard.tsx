import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useNavigation } from "@react-navigation/native";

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

const CourseActivityCard = ({ course }: { course: Course }) => {
  const navigation = useNavigation();
  
  // Format date string to readable format
  const formatDate = (dateString: string) => {
    if (!dateString) return 'ไม่ระบุ';
    
    const date = new Date(dateString);
    return date.toLocaleDateString('th-TH', { 
      year: 'numeric', 
      month: 'short', 
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };
  
  // Calculate days since started
  const getDaysSinceStarted = (startedAt: string) => {
    if (!startedAt) return 0;
    
    const startDate = new Date(startedAt);
    const today = new Date();
    const diffTime = Math.abs(today.getTime() - startDate.getTime());
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
    
    return diffDays;
  };
  
  // Navigate to course detail
  const handlePress = () => {
    //@ts-ignore
    navigation.navigate('CourseDetail', { courseId: course.id });
  };
  
  // Get appropriate status indicator color
  const getStatusColor = (status: string, progress: string) => {
    if (progress === '100%') return '#4CAF50'; // Completed
    if (status === 'publish') return '#2196F3'; // Active
    return '#FFC107'; // Draft or other status
  };
  
  const progressValue = parseInt(course.progress) || 0;
  const statusColor = getStatusColor(course.status, course.progress);
  const daysSinceStarted = getDaysSinceStarted(course.started_at);
  
  return (
    <TouchableOpacity style={styles.container} onPress={handlePress}>
      {/* Status indicator */}
      <View style={[styles.statusDot, { backgroundColor: statusColor }]} />
      
      {/* Course Info */}
      <View style={styles.courseInfo}>
        <Text style={styles.courseTitle} numberOfLines={2}>{course.name}</Text>
        
        {/* Progress Section */}
        <View style={styles.progressContainer}>
          <View style={styles.progressBarContainer}>
            <View 
              style={[
                styles.progressBar, 
                { width: `${progressValue}%`, backgroundColor: statusColor }
              ]} 
            />
          </View>
          <Text style={styles.progressText}>{course.progress || '0%'}</Text>
        </View>
        
        {/* Activity Stats */}
        <View style={styles.statsContainer}>
          <View style={styles.stat}>
            <Ionicons name="document-text-outline" size={16} color="#666" />
            <Text style={styles.statText}>
              {course.completed_lessons}/{course.total_lessons} บทเรียน
            </Text>
          </View>
          
          <View style={styles.stat}>
            <Ionicons name="help-circle-outline" size={16} color="#666" />
            <Text style={styles.statText}>
              {course.completed_quizzes}/{course.total_quizzes} แบบทดสอบ
            </Text>
          </View>
          
          <View style={styles.stat}>
            <Ionicons name="time-outline" size={16} color="#666" />
            <Text style={styles.statText}>
              {daysSinceStarted} วันที่ผ่านมา
            </Text>
          </View>
        </View>
        
        {/* Last Activity */}
        <View style={styles.lastActivity}>
          <Text style={styles.lastActivityText}>
            เริ่มเรียนเมื่อ: {formatDate(course.started_at)}
          </Text>
        </View>
      </View>
      
      {/* Navigation Icon */}
      <Ionicons name="chevron-forward" size={20} color="#888" style={styles.navIcon} />
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    backgroundColor: 'white',
    borderRadius: 8,
    padding: 16,
    marginBottom: 12,
    marginHorizontal: 16,
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 2,
    alignItems: 'center',
  },
  statusDot: {
    width: 12,
    height: 12,
    borderRadius: 6,
    marginRight: 12,
  },
  courseInfo: {
    flex: 1,
  },
  courseTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 10,
    fontFamily: 'Kanit-Regular',
  },
  progressContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 12,
  },
  progressBarContainer: {
    flex: 1,
    height: 8,
    backgroundColor: '#e0e0e0',
    borderRadius: 4,
    marginRight: 8,
    overflow: 'hidden',
  },
  progressBar: {
    height: '100%',
    borderRadius: 4,
  },
  progressText: {
    fontSize: 12,
    color: '#666',
    width: 40,
    textAlign: 'right',
    fontFamily: 'Kanit-Regular',
  },
  statsContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 8,
  },
  stat: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  statText: {
    fontSize: 12,
    color: '#666',
    marginLeft: 4,
    fontFamily: 'Kanit-Regular',
  },
  lastActivity: {
    marginTop: 4,
  },
  lastActivityText: {
    fontSize: 11,
    color: '#888',
    fontFamily: 'Kanit-Regular',
  },
  navIcon: {
    marginLeft: 8,
  },
});

export default CourseActivityCard;