// SectionList.tsx with fixed type definitions
import React from 'react';
import { View, Text, TouchableOpacity } from 'react-native';
import Collapsible from 'react-native-collapsible';
import { Ionicons, MaterialCommunityIcons } from '@expo/vector-icons';
import { styles } from './CourseLearningStyles';
import { Section, Lesson } from '../../hooks/types';

// Update the CourseActivityData type definition to match your structure
export interface CourseActivityData {
  lessonStatus: {
    [key: number]: string | { completed: boolean }
  };
  activityId?: string | number;
  courseActivityId?: string | number;
  status?: string;
}

interface SectionListProps {
  sections: Section[];
  activeSections: number[];
  toggleSection: (sectionId: number) => void;
  selectedLesson: Lesson | null;
  setSelectedLesson: (lesson: Lesson) => void;
  activityData: CourseActivityData;
  handleUserActivity: () => void;
  setSectionMeasurements: React.Dispatch<React.SetStateAction<{[key: number]: {y: number, height: number}}>>;
  setLessonMeasurements: React.Dispatch<React.SetStateAction<{[key: number]: {y: number, height: number}}>>;
  completedLessons?: number[]; // Add this optional prop
}

export function SectionList({
  sections,
  activeSections,
  toggleSection,
  selectedLesson,
  setSelectedLesson,
  activityData,
  handleUserActivity,
  setSectionMeasurements,
  setLessonMeasurements,
  completedLessons = [] // Default to empty array
}: SectionListProps) {

  // Function to check if a lesson is completed (from either source)
  const isLessonCompleted = (lessonId: number): boolean => {
    // First check if it's in the completedLessons array
    if (completedLessons.includes(lessonId)) {
      return true;
    }
    
    // Then check if it's in the activityData
    const lessonStatus = activityData.lessonStatus[lessonId];
    
    // Check different formats of completion status
    if (lessonStatus === 'completed') {
      return true;
    }
    
    if (typeof lessonStatus === 'object' && lessonStatus?.completed) {
      return true;
    }

    
    return false;
  };

  return (
    <>
      {sections.map((section) => {
        const isActive = activeSections.includes(section.id);

        return (
          <View 
            key={section.id} 
            style={styles.sectionContainer}
            onLayout={(event) => {
              const { y, height } = event.nativeEvent.layout;
              setSectionMeasurements(prev => ({
                ...prev,
                [section.id]: { y, height }
              }));
            }}
          >
            <TouchableOpacity 
              onPress={() => toggleSection(section.id)} 
              style={styles.sectionHeader}
            >
              <Text style={styles.sectionTitle}>{section.title}</Text>
              <Ionicons 
                name={isActive ? "chevron-up" : "chevron-down"} 
                size={20} 
                color="#fff" 
              />
            </TouchableOpacity>

            <Collapsible collapsed={!isActive}>
              {section.items.map((lesson) => {
                const isSelected = selectedLesson?.id === lesson.id;
                const isCompleted = isLessonCompleted(lesson.id);

                return (
                  <LessonItem 
                    key={lesson.id}
                    lesson={lesson}
                    isSelected={isSelected}
                    isCompleted={isCompleted}
                    setSelectedLesson={setSelectedLesson}
                    handleUserActivity={handleUserActivity}
                    setLessonMeasurements={setLessonMeasurements}
                  />
                );
              })}
            </Collapsible>
          </View>
        );
      })}
    </>
  );
}

interface LessonItemProps {
  lesson: Lesson;
  isSelected: boolean;
  isCompleted: boolean;
  setSelectedLesson: (lesson: Lesson) => void;
  handleUserActivity: () => void;
  setLessonMeasurements: React.Dispatch<React.SetStateAction<{[key: number]: {y: number, height: number}}>>;
}

function LessonItem({
  lesson,
  isSelected,
  isCompleted,
  setSelectedLesson,
  handleUserActivity,
  setLessonMeasurements
}: LessonItemProps) {
  return (
    <TouchableOpacity
      style={[
        styles.lessonItem, 
        isSelected && styles.selectedLessonItem,
        isCompleted && styles.completedLessonItem
      ]}
      onLayout={(event) => {
        const { y, height } = event.nativeEvent.layout;
        setLessonMeasurements(prev => ({
          ...prev,
          [lesson.id]: { y, height }
        }));
      }}
      onPress={() => {
        setSelectedLesson(lesson);
        handleUserActivity();
      }}
    >
      <View style={styles.lessonIconContainer}>
        {lesson.type === "mto-quiz" ? (
          <MaterialCommunityIcons 
            name="file-document-outline" 
            size={22} 
            color={isCompleted ? "#4CAF50" : "#006C45"} 
          />
        ) : (
          <Ionicons 
            name="videocam-outline" 
            size={22} 
            color={isCompleted ? "#4CAF50" : "#006C45"} 
          />
        )}
      </View>
      
      <Text 
        style={[
          styles.lessonTitle, 
          isSelected && styles.selectedLessonText,
          isCompleted && styles.completedLessonText
        ]}
      >
        {lesson.title}
      </Text>
      
      {isCompleted && (
        <Ionicons 
          name="checkmark-circle" 
          size={18} 
          color="#4CAF50" 
          style={styles.completedIcon} 
        />
      )}
    </TouchableOpacity>
  );
}