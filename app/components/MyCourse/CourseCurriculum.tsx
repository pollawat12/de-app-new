import React, { useEffect, useState } from "react";
import {
  View,
  Text,
  ActivityIndicator,
  ScrollView,
  TouchableOpacity,
  Image,
} from "react-native";
import Collapsible from "react-native-collapsible";
import { Ionicons } from "@expo/vector-icons";
import Constants from "expo-constants";
import styles from "./CourseCurriculum.styles";

const API_URL = Constants.expoConfig?.extra?.API_URL || ""; 
const Token = Constants.expoConfig?.extra?.Jwt_Token || "";

interface Lesson {
  id: number;
  title: string;
  type: string;
  order: number;
  description: string;
  video: string | null;
  video_source: string | null;
  playback_time: number;
  rating: number;
  reviews: number;
  live_chat: boolean;
  thumbnail: string | null;
  preview: boolean;
}

interface Section {
  id: number;
  title: string;
  description: string;
  order: number;
  items: Lesson[];
}

interface CourseData {
  id: number;
  title: string;
  sections: Section[];
}

interface ProgressData {
  courseActivityId?: number;
  lessonStatus: Record<number, { completed: boolean }>;
  status?: string;
  startedAt?: string;
  modifiedAt?: string;
  completedAt?: string | null;
}

interface CourseCurriculumProps {
  courseId: number;
  isEnrolled: boolean;
  onSelectLesson?: (lesson: Lesson) => void;
  completedLessons?: number[];
  progressData?: ProgressData | null;
}

export default function CourseCurriculum({ 
  courseId, 
  isEnrolled, 
  onSelectLesson, 
  completedLessons = [],
  progressData = null
}: CourseCurriculumProps) {
  const [sections, setSections] = useState<Section[]>([]);
  const [loading, setLoading] = useState(true);
  const [activeSections, setActiveSections] = useState<number[]>([]);
  const [totalLessons, setTotalLessons] = useState(0);
  const [totalDuration, setTotalDuration] = useState(0);
  
  useEffect(() => {
    fetch(`${API_URL}/courses/content/${courseId}`, {
      headers: {
        "Content-Type": "application/json",
        "Authorization": `${Token}`,
      },
    })
      .then((response) => response.json())
      .then((data: CourseData) => {
        // Sort sections by order
        const sortedSections = [...data.sections].sort((a, b) => a.order - b.order);
        
        // Sort items within each section and calculate stats
        let lessonCount = 0;
        let totalMins = 0;
        
        sortedSections.forEach(section => {
          section.items.sort((a, b) => a.order - b.order);
          lessonCount += section.items.length;
          
          // Calculate total duration from playback_time (which is in seconds)
          section.items.forEach(item => {
            if (item.playback_time) {
              totalMins += item.playback_time / 60;
            }
          });
          
          // Open first section by default
          if (section.id && sortedSections.indexOf(section) === 0) {
            setActiveSections([section.id]);
          }
        });
        
        setTotalLessons(lessonCount);
        setTotalDuration(Math.round(totalMins));
        setSections(sortedSections);
        setLoading(false);
      })
      .catch((error) => {
        console.error("Error fetching course curriculum:", error);
        setLoading(false);
      });
  }, [courseId]);

  const toggleSection = (sectionId: number) => {
    setActiveSections((prevActiveSections) =>
      prevActiveSections.includes(sectionId)
        ? prevActiveSections.filter((id) => id !== sectionId)
        : [...prevActiveSections, sectionId]
    );
  };

  // Get lesson status - completed, locked, or normal
  const getLessonStatus = (lesson: Lesson): 'completed' | 'locked' | 'normal' => {
    if (!isEnrolled && !lesson.preview) {
      return 'locked';
    }
    if (completedLessons.includes(lesson.id)) {
      return 'completed';
    }
    return 'normal';
  };

  // Handle lesson selection
  const handleLessonPress = (lesson: Lesson) => {
    // If user is not enrolled, only allow preview lessons
    if (!isEnrolled && !lesson.preview) {
      return;
    }
    
    // If enrolled or this is a preview lesson, call the onSelectLesson callback
    if (onSelectLesson) {
      onSelectLesson(lesson);
    }
  };

  if (loading) {
    return <ActivityIndicator size="large" color="#2e7d32" style={styles.loader} />;
  }

  return (
    <ScrollView style={styles.container}>
      {/* Course stats - Add progress info if available */}
      <View style={styles.statsContainer}>
        <View style={styles.statItem}>
          <Ionicons name="play-circle-outline" size={18} color="#2e7d32" />
          <Text style={styles.statText}>{totalLessons} บทเรียน</Text>
        </View>
        <View style={styles.statItem}>
          <Ionicons name="time-outline" size={18} color="#2e7d32" />
          <Text style={styles.statText}>ระยะเวลาทั้งหมด {totalDuration} นาที</Text>
        </View>
        {isEnrolled && progressData && (
          <View style={styles.statItem}>
            <Ionicons name="checkmark-circle-outline" size={18} color="#2e7d32" />
            <Text style={styles.statText}>
              {completedLessons.length}/{totalLessons} บทเรียน ({Math.round((completedLessons.length / totalLessons) * 100)}%)
            </Text>
          </View>
        )}
        {!isEnrolled && (
          <View style={styles.previewBadge}>
            <Text style={styles.previewText}>บางบทเรียนสามารถดูตัวอย่างได้</Text>
          </View>
        )}
      </View>

      {sections.map((section) => {
        const isActive = activeSections.includes(section.id);
        
        // Calculate section progress
        const sectionLessons = section.items || [];
        const completedInSection = sectionLessons.filter(lesson => 
          completedLessons.includes(lesson.id)
        ).length;
        const sectionProgress = sectionLessons.length > 0 
          ? Math.round((completedInSection / sectionLessons.length) * 100) 
          : 0;

        return (
          <View key={section.id} style={styles.sectionContainer}>
            {/* Section Header with Expand/Collapse and Progress */}
            <TouchableOpacity onPress={() => toggleSection(section.id)} style={styles.sectionHeader}>
              <View style={styles.sectionTitleContainer}>
                <Text style={styles.sectionTitle}>{section.title}</Text>
                <View style={styles.sectionStatsContainer}>
                  <Text style={styles.sectionCount}>{section.items.length} บทเรียน</Text>
                  
                  {/* Show section progress when enrolled */}
                  {isEnrolled && (
                    <View style={styles.sectionProgressContainer}>
                      <View style={styles.sectionProgressBar}>
                        <View 
                          style={[
                            styles.sectionProgressFill, 
                            { width: `${sectionProgress}%` }
                          ]} 
                        />
                      </View>
                      <Text style={styles.sectionProgressText}>
                        {completedInSection}/{sectionLessons.length}
                      </Text>
                    </View>
                  )}
                </View>
              </View>
              <Ionicons name={isActive ? "chevron-up" : "chevron-down"} size={20} color="#2e7d32" />
            </TouchableOpacity>

            {/* Collapsible Lessons */}
            <Collapsible collapsed={!isActive}>
              {section.items.map((lesson) => {
                const lessonStatus = getLessonStatus(lesson);
                
                return (
                  <TouchableOpacity 
                    key={lesson.id} 
                    style={[
                      styles.lessonItem,
                      lessonStatus === 'locked' && styles.lockedLesson,
                      lessonStatus === 'completed' && styles.completedLesson
                    ]}
                    onPress={() => handleLessonPress(lesson)}
                    disabled={lessonStatus === 'locked'}
                  >
                    <View style={styles.lessonContent}>
                      <View style={styles.lessonIconContainer}>
                        {lessonStatus === 'completed' ? (
                          <Ionicons name="checkmark-circle" size={20} color="#2e7d32" />
                        ) : (
                          <Ionicons 
                            name={lesson.type === "mto-quiz" ? "document-text" : "play-circle"} 
                            size={20} 
                            color={lessonStatus === 'locked' ? "#aaa" : "#2e7d32"} 
                          />
                        )}
                      </View>
                      
                      <View style={styles.lessonTextContainer}>
                        <Text style={[
                          styles.lessonTitle,
                          lessonStatus === 'locked' && styles.lockedText,
                          lessonStatus === 'completed' && styles.completedText
                        ]}>
                          {lesson.title}
                        </Text>
                        
                        {lesson.playback_time > 0 && (
                          <Text style={styles.lessonDuration}>
                            {Math.round(lesson.playback_time / 60)} นาที
                          </Text>
                        )}
                      </View>
                      
                      {/* Status indicators */}
                      <View style={styles.lessonStatusContainer}>
                        {/* Preview badge or lock icon for non-enrolled users */}
                        {!isEnrolled && (
                          <>
                            {lesson.preview ? (
                              <View style={styles.previewTag}>
                                <Text style={styles.previewTagText}>ดูตัวอย่าง</Text>
                              </View>
                            ) : (
                              <Ionicons name="lock-closed" size={16} color="#aaa" />
                            )}
                          </>
                        )}

                        {/* Completion status for enrolled users */}
                        {isEnrolled && lessonStatus === 'completed' && (
                          <View style={styles.completionTag}>
                            <Text style={styles.completionTagText}>เรียนแล้ว</Text>
                          </View>
                        )}
                      </View>
                    </View>
                  </TouchableOpacity>
                );
              })}
            </Collapsible>
          </View>
        );
      })}
      
      {!isEnrolled && (
        <View style={styles.enrollPrompt}>
          <Text style={styles.enrollText}>
            ลงทะเบียนเพื่อเข้าถึงเนื้อหาทั้งหมดของคอร์สนี้
          </Text>
        </View>
      )}
      
      {/* Show progress summary for enrolled users */}
      {isEnrolled && progressData && (
        <View style={styles.progressSummary}>
          <Text style={styles.progressSummaryTitle}>ความคืบหน้าของคุณ</Text>
          <View style={styles.progressSummaryRow}>
            <Text style={styles.progressSummaryLabel}>สถานะ:</Text>
            <Text style={styles.progressSummaryValue}>
              {progressData.status === 'completed' ? 'เรียนจบแล้ว' : 'กำลังเรียน'}
            </Text>
          </View>
          {progressData.startedAt && (
            <View style={styles.progressSummaryRow}>
              <Text style={styles.progressSummaryLabel}>เริ่มเรียนเมื่อ:</Text>
              <Text style={styles.progressSummaryValue}>
                {new Date(progressData.startedAt).toLocaleDateString('th-TH')}
              </Text>
            </View>
          )}
          {progressData.completedAt && (
            <View style={styles.progressSummaryRow}>
              <Text style={styles.progressSummaryLabel}>เรียนจบเมื่อ:</Text>
              <Text style={styles.progressSummaryValue}>
                {new Date(progressData.completedAt).toLocaleDateString('th-TH')}
              </Text>
            </View>
          )}
        </View>
      )}
    </ScrollView>
  );
}