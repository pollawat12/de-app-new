// FloatingActionBar.tsx - Updated props interface
import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet, Dimensions } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { Lesson, Section, CourseActivityData } from '../../hooks/types';

// Update the interface to match the implementation in useLessonTracking
export interface FloatingActionBarProps {
  selectedLesson: Lesson;
  activityData: CourseActivityData;
  handleLessonComplete: (lesson: Lesson) => Promise<boolean>; // Updated to match useLessonTracking implementation
  sections: Section[];
  navigateToLesson: (lesson: Lesson) => void;
}

export function FloatingActionBar({
  selectedLesson,
  activityData,
  handleLessonComplete,
  sections,
  navigateToLesson,
}: FloatingActionBarProps) {
  // Find current section
  const currentSection = sections.find(section => 
    section.items.some(item => item.id === selectedLesson.id)
  );
  
  // Find current lesson index
  const currentLessonIndex = currentSection?.items.findIndex(
    item => item.id === selectedLesson.id
  ) || 0;
  
  // Determine previous and next lessons
  const hasPrevious = currentLessonIndex > 0;
  const hasNext = currentSection && currentLessonIndex < currentSection.items.length - 1;
  
  const previousLesson = hasPrevious && currentSection 
    ? currentSection.items[currentLessonIndex - 1] 
    : null;
    
  const nextLesson = hasNext && currentSection 
    ? currentSection.items[currentLessonIndex + 1] 
    : null;
  
  // Check if current lesson is completed
  const isLessonCompleted = activityData.lessonStatus && 
    (typeof activityData.lessonStatus[selectedLesson.id] === 'string' 
      ? activityData.lessonStatus[selectedLesson.id] === 'completed'
      //@ts-ignore
      : activityData.lessonStatus[selectedLesson.id]?.completed);

  // Handle marking lesson as complete
  const onMarkComplete = async () => {
    if (!isLessonCompleted) {
      await handleLessonComplete(selectedLesson);
    }
  };
  
  // Navigate to previous lesson
  const goToPrevious = () => {
    if (previousLesson) {
      navigateToLesson(previousLesson);
    }
  };
  
  // Navigate to next lesson
  const goToNext = () => {
    if (nextLesson) {
      navigateToLesson(nextLesson);
    }
  };

  return (
    <View style={styles.container}>
      <View style={styles.actionBar}>
        <TouchableOpacity 
          style={[styles.navButton, !hasPrevious && styles.disabledButton]} 
          onPress={goToPrevious}
          disabled={!hasPrevious}
        >
          <Ionicons name="chevron-back" size={24} color={hasPrevious ? "#006C45" : "#ccc"} />
          <Text style={[styles.navText, !hasPrevious && styles.disabledText]}>Previous</Text>
        </TouchableOpacity>
        
        <TouchableOpacity 
          style={[styles.completeButton, isLessonCompleted && styles.completedButton]}
          onPress={onMarkComplete}
          disabled={isLessonCompleted}
        >
          <Text style={[styles.completeButtonText, isLessonCompleted && styles.completedButtonText]}>
            {isLessonCompleted ? 'Completed' : 'Mark Complete'}
          </Text>
          {isLessonCompleted && (
            <Ionicons name="checkmark-circle" size={18} color="#fff" style={styles.completedIcon} />
          )}
        </TouchableOpacity>
        
        <TouchableOpacity 
          style={[styles.navButton, !hasNext && styles.disabledButton]} 
          onPress={goToNext}
          disabled={!hasNext}
        >
          <Text style={[styles.navText, !hasNext && styles.disabledText]}>Next</Text>
          <Ionicons name="chevron-forward" size={24} color={hasNext ? "#006C45" : "#ccc"} />
        </TouchableOpacity>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    backgroundColor: 'white',
    borderTopWidth: 1,
    borderTopColor: '#eee',
    elevation: 5,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: -2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
  },
  actionBar: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 10,
    paddingHorizontal: 16,
  },
  navButton: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 8,
  },
  navText: {
    color: '#006C45',
    fontFamily: 'Kanit-Regular',
    fontWeight: '500',
  },
  disabledButton: {
    opacity: 0.5,
  },
  disabledText: {
    color: '#ccc',
  },
  completeButton: {
    backgroundColor: '#006C45',
    paddingVertical: 8,
    paddingHorizontal: 16,
    borderRadius: 4,
    flexDirection: 'row',
    alignItems: 'center',
  },
  completedButton: {
    backgroundColor: '#4CAF50',
  },
  completeButtonText: {
    color: 'white',
    fontFamily: 'Kanit-Regular',
    fontWeight: '500',
  },
  completedButtonText: {
    marginRight: 4,
  },
  completedIcon: {
    marginLeft: 4,
  }
});