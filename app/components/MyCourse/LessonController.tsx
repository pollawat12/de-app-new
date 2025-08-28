import React, { useState, useEffect } from "react";
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ActivityIndicator,
  Linking,
  ScrollView,
  Alert,
  Platform
} from "react-native";
import { Ionicons, MaterialIcons } from "@expo/vector-icons";
import EbookLesson from "./EbookLesson";
import QuizLessonModal from "./QuizLessonModal";
import VideoPlayer from "./VideoPlayer";
import Constants from "expo-constants";
import * as FileSystem from 'expo-file-system';
import * as Sharing from 'expo-sharing';

export interface Lesson {
  id: number;
  title: string;
  description: string;
  type: string;
  video?: string;
  videoUrl?: string;
  video_source?: string;
}

interface DownloadMaterial {
  id: number;
  url: string;
  title: string;
  mime_type: string;
  file_size: number;
  formatted_file_size: string;
}

interface LessonControllerProps {
  lesson: Lesson | null;
  courseId: number;
  onBack?: () => void;
  onLessonComplete?: (lessonId: number, completed: boolean) => void;
}

/**
 * LessonController - A component that renders the appropriate lesson content 
 * based on lesson type (video, ebook, quiz)
 */
export default function LessonController({ 
  lesson,
  courseId, 
  onBack,
  onLessonComplete
}: LessonControllerProps) {
  const [quizModalVisible, setQuizModalVisible] = useState(false);
  const [quizCompleted, setQuizCompleted] = useState(false);
  const [quizScore, setQuizScore] = useState(0);
  const [quizPassed, setQuizPassed] = useState(false);
  const [downloadMaterials, setDownloadMaterials] = useState<DownloadMaterial[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [downloading, setDownloading] = useState<{[key: number]: boolean}>({});
// Fetch detailed lesson information if needed
useEffect(() => {
  if (lesson?.type === "mto-lesson" && 
      lesson?.video_source === "self-hosted" && 
      lesson?.video === null) {
    fetchLessonDetails(lesson.id);
  }
}, [lesson]);

// Function to fetch lesson details
const fetchLessonDetails = async (lessonId: number) => {
  setIsLoading(true);
  try {
    // Get authentication credentials from Constants
    const username = Constants.expoConfig?.extra?.Basic_Username ;
    const password = Constants.expoConfig?.extra?.Basic_Password ;
    const BASE_URL = Constants.expoConfig?.extra?.M_API || "";
    
    // Create Base64 encoded auth string
    const auth = btoa(`${username}:${password}`);
    
    const response = await fetch(`${BASE_URL}/lessons/${lessonId}`, {
      headers: {
        "Content-Type": "application/json",
        "Authorization": `Basic ${auth}`,
      },
    });

    // console.log("Lesson details response:", response);
    
    if (!response.ok) {
      throw new Error(`API Error: ${response.status}`);
    }
    
    const data = await response.json();
    
    // Set download materials from response
    if (data.download_materials && data.download_materials.length > 0) {
      setDownloadMaterials(data.download_materials);
    } else if (data.pdf && data.pdf.length > 0) {
      // Alternative field for PDF documents
      setDownloadMaterials(data.pdf);
    }
    
    // Mark the lesson as viewed/completed automatically
    if (onLessonComplete) {
      onLessonComplete(lessonId, true);
    }
    
  } catch (error) {
    console.error("Error fetching lesson details:", error);
    Alert.alert("ข้อผิดพลาด", "ไม่สามารถโหลดข้อมูลเอกสารได้");
  } finally {
    setIsLoading(false);
  }
};

// Handle downloading files
// Handle downloading files with both save and share options
const handleDownload = async (material: DownloadMaterial) => {
  try {
    setDownloading({...downloading, [material.id]: true});
    
    // Create a local filename
    const filename = material.title.includes('.pdf') 
      ? material.title 
      : `${material.title}.pdf`;
    
    // Local file path in app's document directory
    const fileUri = `${FileSystem.documentDirectory}${filename}`;
    
    // Download the file
    const downloadResumable = FileSystem.createDownloadResumable(
      material.url,
      fileUri,
      {},
      (downloadProgress) => {
        const progress = downloadProgress.totalBytesWritten / downloadProgress.totalBytesExpectedToWrite;
        // console.log(`Download progress: ${progress * 100}%`);
      }
    );
    
    const downloadResult = await downloadResumable.downloadAsync();
    if (!downloadResult) {
      throw new Error("Download failed");
    }
    const { uri } = downloadResult;
    
    // Mark the lesson as completed after successful download
    if (onLessonComplete && lesson) {
      onLessonComplete(lesson.id, true);
    }
    
    // Show options to user
    Alert.alert(
      "ดาวน์โหลดสำเร็จ",
      `บันทึกไฟล์ ${filename} เรียบร้อยแล้ว`,
      [
        {
          text: "บันทึกลงอุปกรณ์",
          onPress: async () => {
            try {
              if (Platform.OS === 'ios') {
                // On iOS, we share to save to Files app
                if (await Sharing.isAvailableAsync()) {
                  await Sharing.shareAsync(uri, {
                    UTI: 'com.adobe.pdf',
                    mimeType: 'application/pdf'
                  });
                }
              } else if (Platform.OS === 'android') {
                // On Android, we can try to save to a more accessible location
                const permissions = await FileSystem.StorageAccessFramework.requestDirectoryPermissionsAsync();
                
                if (permissions.granted) {
                  const destinationUri = await FileSystem.StorageAccessFramework.createFileAsync(
                    permissions.directoryUri,
                    filename,
                    'application/pdf'
                  );
                  
                  // Read the downloaded file
                  const fileContent = await FileSystem.readAsStringAsync(uri, { encoding: FileSystem.EncodingType.Base64 });
                  
                  // Write to the destination
                  await FileSystem.writeAsStringAsync(
                    destinationUri,
                    fileContent,
                    { encoding: FileSystem.EncodingType.Base64 }
                  );
                  
                  Alert.alert("บันทึกสำเร็จ", "บันทึกไฟล์ลงในอุปกรณ์ของคุณเรียบร้อยแล้ว");
                } else {
                  // Fallback to sharing if permissions not granted
                  await Sharing.shareAsync(uri);
                }
              }
            } catch (error) {
              console.error("Error saving file:", error);
              Alert.alert("ข้อผิดพลาด", "ไม่สามารถบันทึกไฟล์ได้");
            }
          }
        },
        {
          text: "เปิดไฟล์",
          onPress: async () => {
            if (await Sharing.isAvailableAsync()) {
              await Sharing.shareAsync(uri);
            } else {
              // If sharing is not available, open the file
              Linking.openURL(uri);
            }
          }
        },
        {
          text: "ปิด",
          style: "cancel"
        }
      ]
    );
    
  } catch (error) {
    console.error("Download error:", error);
    Alert.alert("ข้อผิดพลาด", "ไม่สามารถดาวน์โหลดไฟล์ได้");
  } finally {
    setDownloading({...downloading, [material.id]: false});
  }
};

  // Handle quiz completion
  const handleQuizComplete = (score: number, passed: boolean) => {
    setQuizScore(score);
    setQuizPassed(passed);
    setQuizCompleted(true);
    
    // Call the parent's completion handler if provided
    if (onLessonComplete && lesson) {
      onLessonComplete(lesson.id, true);
    }
  };

  if (!lesson) {
    return (
      <View style={styles.placeholderContainer}>
        <Text style={styles.placeholderText}>เลือกบทเรียนเพื่อเริ่มเรียน</Text>
      </View>
    );
  }

  if (!lesson) {
    return (
      <View style={styles.placeholderContainer}>
        <Text style={styles.placeholderText}>เลือกบทเรียนเพื่อเริ่มเรียน</Text>
      </View>
    );
  }


    
  if (lesson.description && lesson.description.includes("<iframe")) {
    // console.log("Rendering EbookLesson with iframe for:", lesson.title);
    return (
      <View style={styles.container}>
        <View style={styles.header}>
          <Text style={styles.lessonTitle}>{lesson.title}</Text>
        </View>
        <EbookLesson lesson={lesson} />
      </View>
    );
  }
  
  // For downloadable material lessons
  if (lesson.type === "mto-lesson" && 
    lesson.video_source === "self-hosted" && 
    lesson.video === null) {
  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.lessonTitle}>{lesson.title}</Text>
      </View>
      
      {isLoading ? (
        <View style={styles.loaderContainer}>
          <ActivityIndicator size="large" color="#006C45" />
          <Text style={styles.loaderText}>กำลังโหลดข้อมูล...</Text>
        </View>
      ) : downloadMaterials.length > 0 ? (
        <ScrollView style={styles.materialsContainer}>
          <View style={styles.materialHeaderContainer}>
            <MaterialIcons name="file-download" size={24} color="#006C45" />
            <Text style={styles.materialHeaderText}>เอกสารประกอบการเรียน</Text>
          </View>
          
          {downloadMaterials.map((material) => (
            <TouchableOpacity 
              key={material.id}
              style={styles.materialItem}
              onPress={() => handleDownload(material)}
              disabled={downloading[material.id]}
            >
              <View style={styles.materialIconContainer}>
                <MaterialIcons 
                  name={material.mime_type === "application/pdf" ? "picture-as-pdf" : "insert-drive-file"} 
                  size={36} 
                  color="#D32F2F" 
                />
              </View>
              <View style={styles.materialInfo}>
                <Text style={styles.materialTitle}>{material.title}</Text>
                <Text style={styles.materialMeta}>
                  {material.formatted_file_size} • {material.mime_type.split('/')[1].toUpperCase()}
                </Text>
              </View>
              {downloading[material.id] ? (
                <ActivityIndicator size="small" color="#006C45" />
              ) : (
                <MaterialIcons name="download" size={24} color="#006C45" />
              )}
            </TouchableOpacity>
          ))}
          
          <Text style={styles.materialNote}>
            แตะที่ไฟล์เพื่อดาวน์โหลด เมื่อดาวน์โหลดเสร็จแล้วจะมีการบันทึกไปยังอุปกรณ์ของท่าน
          </Text>
        </ScrollView>
      ) : (
        <View style={styles.placeholderContainer}>
          <MaterialIcons name="info-outline" size={48} color="#ccc" />
          <Text style={styles.placeholderText}>
            ไม่พบเอกสารสำหรับบทเรียนนี้
          </Text>
        </View>
      )}
    </View>
  );
}

  // For quiz type lessons
  if (lesson.type === "mto-quiz") {
    return (
      <View style={styles.container}>
        <View style={styles.header}>
          <Text style={styles.lessonTitle}>{lesson.title}</Text>
          {quizCompleted && (
            <View style={styles.statusBadge}>
              <Ionicons 
                name={quizPassed ? "checkmark-circle" : "close-circle"} 
                size={16} 
                color={quizPassed ? "#4caf50" : "#f44336"} 
              />
              <Text style={[
                styles.statusText,
                quizPassed ? styles.passedText : styles.failedText
              ]}>
                {quizPassed ? "ผ่าน" : "ไม่ผ่าน"}
              </Text>
            </View>
          )}
        </View>
        
        <View style={styles.quizPlaceholder}>
          <Text style={styles.quizPlaceholderText}>แบบทดสอบ: {lesson.title}</Text>
          
          {quizCompleted ? (
            <View style={styles.resultSummary}>
              <Text style={styles.resultLabel}>ผลการทดสอบ:</Text>
              <Text style={styles.scoreText}>คะแนน: {quizScore}%</Text>
              <Text style={[
                styles.statusTextLarge,
                quizPassed ? styles.passedText : styles.failedText
              ]}>
                {quizPassed ? "ผ่าน" : "ไม่ผ่าน"}
              </Text>
            </View>
          ) : (
            <Text style={styles.quizDescription}>
              ทำแบบทดสอบเพื่อวัดความเข้าใจในบทเรียน
            </Text>
          )}
          
          <TouchableOpacity 
            style={styles.quizButton}
            onPress={() => setQuizModalVisible(true)}
          >
            <Text style={styles.quizButtonText}>
              {quizCompleted ? "ทำแบบทดสอบอีกครั้ง" : "เริ่มทำแบบทดสอบ"}
            </Text>
          </TouchableOpacity>
        </View>
        
        {/* Quiz Modal */}
        <QuizLessonModal
          visible={quizModalVisible}
          onClose={() => setQuizModalVisible(false)}
          lesson={lesson}
          courseId={courseId}
          onQuizComplete={handleQuizComplete}
        />
      </View>
    );
  }


if (lesson.type === "video" || lesson.video || lesson.videoUrl) {
  const videoSource = lesson.video || lesson.videoUrl;
  
  if (videoSource) {
    return (
      <View style={styles.container}>
        <View style={styles.header}>
          <Text style={styles.lessonTitle}>{lesson.title}</Text>
        </View>
        <View style={styles.videoContainer}>
          <VideoPlayer source={videoSource} style={styles.video} />
        </View>
      </View>
    );
  }
}
  
  // Default/fallback for other lesson types
  return (
    <View style={styles.container}>
    <View style={styles.header}>
      <Text style={styles.lessonTitle}>{lesson.title}</Text>
    </View>
    <View style={styles.placeholderContainer}>
      <Text style={styles.placeholderText}>
        ไม่สามารถแสดงเนื้อหาบทเรียนประเภทนี้ได้
      </Text>
    </View>
  </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#fff",
  },
  videoContainer: {
    flex: 1,
    backgroundColor: '#000',
  },
  video: {
    flex: 1,
    height: '100%',
  },
  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    padding: 16,
    borderBottomWidth: 1,
    borderBottomColor: "#e0e0e0",
  },
  lessonTitle: {
    fontSize: 18,
    fontWeight: "bold",
    flex: 1,
  },
  statusBadge: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#f5f5f5",
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 12,
  },
  statusText: {
    fontSize: 12,
    fontWeight: "bold",
    marginLeft: 4,
  },
  statusTextLarge: {
    fontSize: 18,
    fontWeight: "bold",
    marginTop: 8,
  },
  passedText: {
    color: "#4caf50",
  },
  failedText: {
    color: "#f44336",
  },
  placeholderContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    padding: 20,
  },
  placeholderText: {
    fontSize: 16,
    color: "#666",
    textAlign: "center",
  },
  quizPlaceholder: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    padding: 20,
    backgroundColor: "#f5f5f5",
  },
  quizPlaceholderText: {
    fontSize: 20,
    fontWeight: "bold",
    marginBottom: 16,
    textAlign: "center",
  },
  quizDescription: {
    fontSize: 16,
    color: "#666",
    textAlign: "center",
    marginBottom: 24,
  },
  quizButton: {
    backgroundColor: "#006C45",
    paddingVertical: 12,
    paddingHorizontal: 24,
    borderRadius: 6,
  },
  quizButtonText: {
    color: "white",
    fontSize: 16,
    fontWeight: "bold",
  },
  resultSummary: {
    alignItems: "center",
    marginVertical: 20,
    padding: 16,
    backgroundColor: "white",
    borderRadius: 8,
    width: "80%",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 2,
    elevation: 2,
  },
  resultLabel: {
    fontSize: 16,
    marginBottom: 8,
    color: "#666",
  },
  scoreText: {
    fontSize: 22,
    fontWeight: "bold",
    marginBottom: 4,
  },
  loaderContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  loaderText: {
    marginTop: 10,
    fontSize: 14,
    color: '#666',
  },
  materialsContainer: {
    flex: 1,
    padding: 16,
  },
  materialHeaderContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 16,
  },
  materialHeaderText: {
    fontSize: 18,
    fontWeight: 'bold',
    marginLeft: 8,
    color: '#006C45',
  },
  materialItem: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#f8f8f8',
    padding: 16,
    borderRadius: 8,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: '#e0e0e0',
  },
  materialIconContainer: {
    marginRight: 12,
  },
  materialInfo: {
    flex: 1,
  },
  materialTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    marginBottom: 4,
  },
  materialMeta: {
    fontSize: 12,
    color: '#666',
  },
  materialNote: {
    fontSize: 14,
    color: '#666',
    fontStyle: 'italic',
    textAlign: 'center',
    marginTop: 16,
    marginBottom: 32,
  },
});