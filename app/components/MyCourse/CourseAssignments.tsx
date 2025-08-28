import React, { useState, useEffect } from 'react';
import { 
  View, 
  Text, 
  ScrollView, 
  TouchableOpacity, 
  StyleSheet,
  ActivityIndicator,
  Linking,
  Platform
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import HTML from 'react-native-render-html';
import { Dimensions } from 'react-native';
import Constants from "expo-constants";

const { width } = Dimensions.get('window');

const API_URL = Constants.expoConfig?.extra?.API_URL || ""; 
const Token = Constants.expoConfig?.extra?.Jwt_Token || "";

interface Assignment {
  id: number;
  title: string;
  content: string;
  url: string;
  date: string;
  meta: {
    courseId: string;
    totalPoints: string;
    passPoints: string;
    dueDate: string;
    dueTimestamp: string;
    maxFileUploadSize: string;
    videoSource?: string;
    videoUrl?: string;
    weight: string;
    downloadUrl?: string;
  };
}

interface CourseAssignmentsProps {
  courseId: string;
}

const CourseAssignments = ({ courseId }: CourseAssignmentsProps) => {
  const [assignments, setAssignments] = useState<Assignment[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    fetchAssignments();
  }, [courseId]);

  const fetchAssignments = async () => {
    setLoading(true);
    setError(null);
    
    try {
      const response = await fetch(`${API_URL}/courses/public-course/${courseId}/assignments`, {
        headers: {
          "Content-Type": "application/json",
          "Authorization": `${Token}`,
        },});
      
      if (!response.ok) {
        throw new Error(`เกิดข้อผิดพลาด: ${response.status}`);
      }
      
      const data = await response.json();
      setAssignments(data);
    } catch (err) {
      setError('ไม่สามารถโหลดข้อมูลงานที่ได้รับมอบหมาย กรุณาลองใหม่อีกครั้ง');
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  // Format date for Thai locale
  const formatDate = (dateString: string) => {
    if (!dateString) return 'ไม่ระบุ';
    const date = new Date(dateString);
    return date.toLocaleDateString('th-TH', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  // Format due date from timestamp
  const formatDueDate = (timestamp: string) => {
    if (!timestamp) return 'ไม่ระบุ';
    const date = new Date(parseInt(timestamp) * 1000);
    return date.toLocaleDateString('th-TH', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  // Open URL
  const openUrl = (url: string) => {
    if (url) {
      Linking.openURL(url).catch(err => {
        console.error('ไม่สามารถเปิด URL:', err);
      });
    }
  };

  // Check if assignment is overdue
  const isOverdue = (timestamp: string) => {
    if (!timestamp) return false;
    const dueDate = parseInt(timestamp) * 1000;
    return Date.now() > dueDate;
  };

  if (loading) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color="#006C45" />
        <Text style={styles.loadingText}>กำลังโหลดงานที่ได้รับมอบหมาย...</Text>
      </View>
    );
  }

  if (error) {
    return (
      <View style={styles.errorContainer}>
        <Ionicons name="alert-circle-outline" size={36} color="#f44336" />
        <Text style={styles.errorText}>{error}</Text>
        <TouchableOpacity style={styles.retryButton} onPress={fetchAssignments}>
          <Text style={styles.retryButtonText}>ลองใหม่อีกครั้ง</Text>
        </TouchableOpacity>
      </View>
    );
  }

  if (assignments.length === 0) {
    return (
      <View style={styles.emptyContainer}>
        <Ionicons name="document-outline" size={36} color="#757575" />
        <Text style={styles.emptyText}>ไม่พบงานที่ได้รับมอบหมายในคอร์สนี้</Text>
      </View>
    );
  }

  return (
    <ScrollView style={styles.container}>
      <Text style={styles.sectionTitle}>งานที่ได้รับมอบหมาย</Text>
      
      {assignments.map((assignment) => (
        <View key={assignment.id} style={styles.assignmentCard}>
          <View style={styles.assignmentHeader}>
            <Text style={styles.assignmentTitle}>{assignment.title}</Text>
            {isOverdue(assignment.meta.dueTimestamp) && (
              <View style={styles.overdueTag}>
                <Text style={styles.overdueText}>หมดเวลาส่ง</Text>
              </View>
            )}
          </View>
          
          <View style={styles.metaRow}>
            <View style={styles.metaItem}>
              <Ionicons name="calendar-outline" size={16} color="#666" />
              <Text style={styles.metaText}>
                สร้างเมื่อ: {formatDate(assignment.date)}
              </Text>
            </View>
          </View>
          
          <View style={styles.metaRow}>
            <View style={styles.metaItem}>
              <Ionicons name="time-outline" size={16} color="#666" />
              <Text style={styles.metaText}>
                กำหนดส่ง: {formatDueDate(assignment.meta.dueTimestamp)}
              </Text>
            </View>
          </View>
          
          <View style={styles.metaRow}>
            <View style={styles.metaItem}>
              <Ionicons name="ribbon-outline" size={16} color="#666" />
              <Text style={styles.metaText}>
                คะแนนเต็ม: {assignment.meta.totalPoints} คะแนน
              </Text>
            </View>
            <View style={styles.metaItem}>
              <Ionicons name="checkmark-circle-outline" size={16} color="#666" />
              <Text style={styles.metaText}>
                คะแนนผ่าน: {assignment.meta.passPoints} คะแนน
              </Text>
            </View>
          </View>
          
          {assignment.content && (
            <View style={styles.contentContainer}>
              <HTML 
                source={{ html: assignment.content }} 
                contentWidth={width - 64}
                tagsStyles={{
                  p: { marginBottom: 10, color: '#333', lineHeight: 22 },
                  ul: { marginLeft: 0, paddingLeft: 20 },
                  li: { marginBottom: 8, color: '#333' }
                }}
              />
            </View>
          )}
          
          <View style={styles.buttonContainer}>
            {assignment.url && (
              <TouchableOpacity 
                style={styles.button} 
                onPress={() => openUrl(assignment.url)}
              >
                <Ionicons name="open-outline" size={16} color="#fff" />
                <Text style={styles.buttonText}>เปิดการบ้าน</Text>
              </TouchableOpacity>
            )}
            
            {assignment.meta.videoUrl && (
              <TouchableOpacity 
                style={[styles.button, styles.videoButton]} 
                onPress={() => openUrl(assignment.meta.videoUrl!)}
              >
                <Ionicons name="videocam-outline" size={16} color="#fff" />
                <Text style={styles.buttonText}>ดูวิดีโอ</Text>
              </TouchableOpacity>
            )}
            
            {assignment.meta.downloadUrl && (
              <TouchableOpacity 
                style={[styles.button, styles.downloadButton]} 
                onPress={() => openUrl(assignment.meta.downloadUrl!)}
              >
                <Ionicons name="download-outline" size={16} color="#fff" />
                <Text style={styles.buttonText}>ดาวน์โหลดไฟล์</Text>
              </TouchableOpacity>
            )}
          </View>
          
          <View style={styles.assignmentFooter}>
            <View style={styles.metaItem}>
              <Ionicons name="cloud-upload-outline" size={16} color="#666" />
              <Text style={styles.metaText}>
                ขนาดไฟล์สูงสุด: {assignment.meta.maxFileUploadSize} MB
              </Text>
            </View>
          </View>
        </View>
      ))}
      
      {/* Bottom Space */}
      <View style={styles.bottomSpace} />
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f5f5f7',
    padding: 16,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#333',
    marginBottom: 16,
    fontFamily: 'Kanit-Regular',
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
    marginTop: 10,
    fontFamily: 'Kanit-Regular',
  },
  errorContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },
  errorText: {
    fontSize: 16,
    color: '#666',
    textAlign: 'center',
    marginTop: 10,
    fontFamily: 'Kanit-Regular',
  },
  retryButton: {
    marginTop: 16,
    paddingHorizontal: 16,
    paddingVertical: 8,
    backgroundColor: '#006C45',
    borderRadius: 4,
  },
  retryButtonText: {
    color: 'white',
    fontSize: 14,
    fontFamily: 'Kanit-Regular',
  },
  emptyContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 40,
  },
  emptyText: {
    fontSize: 16,
    color: '#666',
    textAlign: 'center',
    marginTop: 10,
    fontFamily: 'Kanit-Regular',
  },
  assignmentCard: {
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
  assignmentHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  assignmentTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#333',
    flex: 1,
    fontFamily: 'Kanit-Regular',
  },
  overdueTag: {
    backgroundColor: '#ffebee',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 4,
    marginLeft: 8,
  },
  overdueText: {
    fontSize: 12,
    color: '#d32f2f',
    fontFamily: 'Kanit-Regular',
  },
  metaRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    marginBottom: 8,
  },
  metaItem: {
    flexDirection: 'row',
    alignItems: 'center',
    marginRight: 16,
    marginBottom: 4,
  },
  metaText: {
    fontSize: 14,
    color: '#666',
    marginLeft: 6,
    fontFamily: 'Kanit-Regular',
  },
  contentContainer: {
    borderTopWidth: 1,
    borderTopColor: '#eee',
    paddingTop: 12,
    marginTop: 8,
    marginBottom: 12,
  },
  buttonContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    marginTop: 8,
    marginBottom: 12,
  },
  button: {
    backgroundColor: '#006C45',
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 4,
    flexDirection: 'row',
    alignItems: 'center',
    marginRight: 8,
    marginBottom: 8,
  },
  videoButton: {
    backgroundColor: '#f44336',
  },
  downloadButton: {
    backgroundColor: '#2196f3',
  },
  buttonText: {
    color: 'white',
    fontSize: 14,
    marginLeft: 4,
    fontFamily: 'Kanit-Regular',
  },
  assignmentFooter: {
    borderTopWidth: 1,
    borderTopColor: '#eee',
    paddingTop: 12,
  },
  bottomSpace: {
    height: 20,
  },
});

export default CourseAssignments;