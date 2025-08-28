import React from 'react';
import { 
  View, 
  Text, 
  ScrollView, 
  Image, 
  TouchableOpacity, 
  Linking,
  StyleSheet 
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import HTML from 'react-native-render-html';
import { Dimensions } from 'react-native';
import CourseAssignments from './CourseAssignments';
const { width } = Dimensions.get('window');

interface CourseDetailsProps {
  course: any;
  isEnrolled: boolean;
  onEnrollPress: () => void;
}

const CourseDetails = ({ course, isEnrolled, onEnrollPress }: CourseDetailsProps) => {
  
  console.log('Course Details:', course);
  // Handle null course object
  if (!course) {
    return (
      <View style={styles.loadingContainer}>
        <Text style={styles.loadingText}>กำลังโหลดข้อมูล...</Text>
      </View>
    );
  }

  // Format date
  const formatDate = (dateString: string) => {
    if (!dateString) return 'ไม่ระบุ';
    const date = new Date(dateString);
    return date.toLocaleDateString('th-TH', {
      year: 'numeric',
      month: 'long',
      day: 'numeric'
    });
  };

  // Get difficulty level
  const getDifficultyText = (level: string) => {
    switch (level?.toLowerCase()) {
      case 'beginner':
        return 'เริ่มต้น';
      case 'intermediate':
        return 'ปานกลาง';
      case 'advanced':
        return 'ขั้นสูง';
      default:
        return level || 'ทุกระดับ';
    }
  };

  // Get learning method icon
  const getLearningMethodIcon = (method: string) => {
    switch (method?.toLowerCase()) {
      case 'video':
        return 'videocam-outline';
      case 'live':
        return 'radio-outline';
      case 'ebook':
        return 'book-outline';
      case 'audio':
        return 'headset-outline';
      default:
        return 'school-outline';
    }
  };

  return (
    <ScrollView style={styles.container}>
      {/* Course Header */}
      <View style={styles.header}>
        <View style={styles.headerContent}>
          <Text style={styles.courseTitle}>
            {course.post_title || 'ชื่อคอร์ส'}
          </Text>
          <View style={styles.metaRow}>
            <View style={styles.metaItem}>
              <Ionicons name="calendar-outline" size={16} color="#666" />
              <Text style={styles.metaText}>
                อัพเดทล่าสุด: {formatDate(course.post_modified)}
              </Text>
            </View>
            
            {course.difficulty && (
              <View style={styles.metaItem}>
                <Ionicons name="trending-up-outline" size={16} color="#666" />
                <Text style={styles.metaText}>
                  ระดับ: {getDifficultyText(course.difficulty)}
                </Text>
              </View>
            )}
          </View>
          <CourseAssignments courseId={course.ID}/>

          {course.learning_method && (
            <View style={styles.metaItem}>
              <Ionicons name={getLearningMethodIcon(course.learning_method)} size={16} color="#666" />
              <Text style={styles.metaText}>
                รูปแบบ: {course.learning_method}
              </Text>
            </View>
          )}
        </View>
      </View>
      
      {/* Course Info Cards */}
      <View style={styles.infoCardsContainer}>
        {/* What You'll Learn */}
        <View style={styles.infoCard}>
          <View style={styles.infoCardHeader}>
            <Ionicons name="bulb-outline" size={20} color="#006C45" />
            <Text style={styles.infoCardTitle}>สิ่งที่คุณจะได้เรียนรู้</Text>
          </View>
          
          {course.what_you_will_learn ? (
            <HTML 
              source={{ html: course.what_you_will_learn }} 
              contentWidth={width - 40}
              tagsStyles={{
                ul: { marginLeft: 0, paddingLeft: 20 },
                li: { marginBottom: 8, color: '#333' },
                p: { marginBottom: 10, color: '#333' }
              }}
            />
          ) : (
            <Text style={styles.emptyText}>
              ไม่มีข้อมูลสิ่งที่จะได้เรียนรู้
            </Text>
          )}
        </View>
        
        {/* Course Description */}
        <View style={styles.infoCard}>
          <View style={styles.infoCardHeader}>
            <Ionicons name="information-circle-outline" size={20} color="#006C45" />
            <Text style={styles.infoCardTitle}>รายละเอียดคอร์ส</Text>
          </View>
          
          {course.post_content ? (
            <HTML 
              source={{ html: course.post_content }} 
              contentWidth={width - 40}
              tagsStyles={{
                p: { marginBottom: 10, color: '#333', lineHeight: 22 },
                h1: { fontSize: 20, fontWeight: 'bold', marginVertical: 10 },
                h2: { fontSize: 18, fontWeight: 'bold', marginVertical: 8 },
                h3: { fontSize: 16, fontWeight: 'bold', marginVertical: 6 },
                img: { marginVertical: 10 }
              }}
            />
          ) : (
            <Text style={styles.emptyText}>
              ไม่มีรายละเอียดคอร์ส
            </Text>
          )}
        </View>
        
        {/* Requirements */}
        <View style={styles.infoCard}>
          <View style={styles.infoCardHeader}>
            <Ionicons name="list-outline" size={20} color="#006C45" />
            <Text style={styles.infoCardTitle}>คุณสมบัติผู้เรียน</Text>
          </View>
          
          {course.requirements ? (
            <HTML 
              source={{ html: course.requirements }} 
              contentWidth={width - 40}
              tagsStyles={{
                ul: { marginLeft: 0, paddingLeft: 20 },
                li: { marginBottom: 8, color: '#333' },
                p: { marginBottom: 10, color: '#333' }
              }}
            />
          ) : (
            <Text style={styles.emptyText}>
              ไม่มีข้อกำหนดเบื้องต้น
            </Text>
          )}
        </View>
        
        {/* Target Audience */}
        {course.target_audience && (
          <View style={styles.infoCard}>
            <View style={styles.infoCardHeader}>
              <Ionicons name="people-outline" size={20} color="#006C45" />
              <Text style={styles.infoCardTitle}>กลุ่มเป้าหมาย</Text>
            </View>
            
            <HTML 
              source={{ html: course.target_audience }} 
              contentWidth={width - 40}
              tagsStyles={{
                p: { marginBottom: 10, color: '#333' }
              }}
            />
          </View>
        )}
      </View>
      
      {/* Course Tags */}
      {course.tags && course.tags.length > 0 && (
        <View style={styles.tagsContainer}>
          <Text style={styles.tagsTitle}>หัวข้อที่เกี่ยวข้อง:</Text>
          <View style={styles.tagsList}>
            {course.tags.map((tag: any, index: number) => (
              <View key={index} style={styles.tagItem}>
                <Text style={styles.tagText}>{tag.name}</Text>
              </View>
            ))}
          </View>
        </View>
      )}
      
      {/* Enroll Button (only show for non-enrolled users) */}
      {!isEnrolled && (
        <TouchableOpacity 
          style={styles.enrollButton}
          onPress={onEnrollPress}
        >
          <Text style={styles.enrollButtonText}>ลงทะเบียนเรียนตอนนี้</Text>
        </TouchableOpacity>
      )}
      
      {/* Bottom Space */}
      <View style={styles.bottomSpace} />
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f5f5f7',
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },
  loadingText: {
    fontSize: 16,
    color: '#666',
  },
  header: {
    backgroundColor: '#ffffff',
    paddingHorizontal: 16,
    paddingTop: 16,
    paddingBottom: 16,
    marginBottom: 8,
    borderBottomWidth: 1,
    borderBottomColor: '#e0e0e0',
  },
  headerContent: {
    marginBottom: 10,
  },
  courseTitle: {
    fontSize: 20,
    fontWeight: '600',
    color: '#333',
    marginBottom: 10,
    fontFamily: 'Kanit-Regular',
  },
  metaRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    marginBottom: 6,
  },
  metaItem: {
    flexDirection: 'row',
    alignItems: 'center',
    marginRight: 16,
    marginBottom: 8,
  },
  metaText: {
    fontSize: 14,
    color: '#666',
    marginLeft: 6,
    fontFamily: 'Kanit-Regular',
  },
  infoCardsContainer: {
    paddingHorizontal: 16,
    paddingTop: 8,
  },
  infoCard: {
    backgroundColor: '#ffffff',
    borderRadius: 8,
    padding: 16,
    marginBottom: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.08,
    shadowRadius: 2,
    elevation: 1,
  },
  infoCardHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 12,
  },
  infoCardTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#006C45',
    marginLeft: 8,
    fontFamily: 'Kanit-Regular',
  },
  emptyText: {
    color: '#888',
    fontStyle: 'italic',
    fontFamily: 'Kanit-Regular',
  },
  tagsContainer: {
    paddingHorizontal: 16,
    marginBottom: 16,
  },
  tagsTitle: {
    fontSize: 14,
    fontWeight: '500',
    color: '#555',
    marginBottom: 8,
    fontFamily: 'Kanit-Regular',
  },
  tagsList: {
    flexDirection: 'row',
    flexWrap: 'wrap',
  },
  tagItem: {
    backgroundColor: '#e8f5e9',
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 16,
    marginRight: 8,
    marginBottom: 8,
  },
  tagText: {
    fontSize: 12,
    color: '#2e7d32',
    fontFamily: 'Kanit-Regular',
  },
  enrollButton: {
    backgroundColor: '#006C45',
    marginHorizontal: 16,
    paddingVertical: 14,
    borderRadius: 8,
    alignItems: 'center',
    marginTop: 8,
    marginBottom: 24,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 2,
  },
  enrollButtonText: {
    color: 'white',
    fontSize: 16,
    fontWeight: '600',
    fontFamily: 'Kanit-Regular',
  },
  bottomSpace: {
    height: 20,
  },
});

export default CourseDetails;