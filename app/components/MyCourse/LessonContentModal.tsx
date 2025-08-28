// Create a new file: LessonContentModal.tsx
import React from 'react';
import { 
  View, 
  Modal, 
  StyleSheet, 
  TouchableOpacity, 
  SafeAreaView,
  StatusBar,
  Text
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import LessonController from './LessonController';

interface LessonContentModalProps {
  visible: boolean;
  onClose: () => void;
  lesson: any;
  courseId: number;
  onLessonComplete?: (lessonId: number, completed: boolean) => void;
}

export default function LessonContentModal({ 
  visible, 
  onClose, 
  lesson,
  courseId,
  onLessonComplete
}: LessonContentModalProps) {
  return (
    <Modal
      animationType="slide"
      transparent={false}
      visible={visible}
      onRequestClose={onClose}
    >
      <StatusBar backgroundColor="#006C45" barStyle="light-content" />
      <SafeAreaView style={styles.container}>
        <View style={styles.header}>
          <TouchableOpacity onPress={onClose} style={styles.closeButton}>
            <Ionicons name="close" size={28} color="#FFF" />
          </TouchableOpacity>
          <Text style={styles.headerTitle} numberOfLines={1}>
            {lesson?.title || ""}
          </Text>
        </View>
        
        <View style={styles.content}>
          {lesson && (
            <LessonController
              lesson={lesson}
              courseId={courseId}
              onLessonComplete={onLessonComplete}
            />
          )}
        </View>
      </SafeAreaView>
    </Modal>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#fff',
  },
  header: {
    backgroundColor: '#006C45',
    height: 56,
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
  },
  closeButton: {
    padding: 8,
  },
  headerTitle: {
    color: '#fff',
    fontSize: 18,
    fontWeight: 'bold',
    flex: 1,
    marginLeft: 16
  },
  content: {
    flex: 1,
  }
});