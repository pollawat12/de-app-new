import { useState, useCallback, useEffect } from 'react';
import { CourseActivityData, Lesson } from '../../hooks/types';
import { TimeData } from '../../hooks/useUserActivity';

interface UseLessonTrackingProps {
  user: any;
  startContent: (contentId: number, contentType: string) => Promise<boolean>;
  logTime: (contentId: number, timeData: TimeData) => Promise<boolean>;
  completeContent: (contentId: number) => Promise<boolean>;
  activityData: CourseActivityData;
  setActivityData: React.Dispatch<React.SetStateAction<CourseActivityData>>;
}

export const useLessonTracking = ({
  user,
  startContent,
  logTime,
  completeContent,
  activityData,
  setActivityData
}: UseLessonTrackingProps) => {
  const [lastActivity, setLastActivity] = useState<Date>(new Date());
  const [activeLesson, setActiveLesson] = useState<Lesson | null>(null);
  const [trackingTimer, setTrackingTimer] = useState<NodeJS.Timeout | null>(null);

  // General user activity tracking
  const handleUserActivity = useCallback(() => {
    setLastActivity(new Date());
  }, []);

  // Track lesson activity
  const handleLessonStart = useCallback((lesson: Lesson) => {
    if (!user?.ID || !lesson?.id) return;
    
    // Update active lesson
    setActiveLesson(lesson);
    
    // Update last activity timestamp
    handleUserActivity();
    
    // Track lesson start in API
    const lessonType = getContentType(lesson);
    startContent(lesson.id, lessonType);
    
    // Set a timer to periodically log time spent
    if (trackingTimer) {
      clearInterval(trackingTimer);
    }
    
    const timer = setInterval(() => {
      logLessonTime(lesson);
    }, 30000); // Log every 30 seconds
    
    setTrackingTimer(timer);
    
    return () => {
      if (trackingTimer) {
        clearInterval(trackingTimer);
      }
    };
  }, [user, startContent, trackingTimer, handleUserActivity]);

  // Log time spent on lesson - adapted to work with TimeData object
  const logLessonTime = useCallback((lesson: Lesson) => {
    if (!user?.ID || !lesson?.id) return;
    
    const now = new Date();
    const timeSpentInSeconds = Math.floor((now.getTime() - lastActivity.getTime()) / 1000);
    
    // Only log if significant time has passed (e.g., more than 5 seconds)
    if (timeSpentInSeconds > 5) {
      // Create TimeData object to match the expected logTime parameter type
      const timeData: TimeData = {
        accessCount: 1,
        timeSpent: timeSpentInSeconds,
        idleTime: 0
      };
      
      logTime(lesson.id, timeData);
      handleUserActivity(); // Reset the timer
    }
  }, [user, logTime, lastActivity, handleUserActivity]);

  // Mark lesson as completed
  const handleLessonComplete = useCallback(async (lesson: Lesson) => {
    if (!user?.ID || !lesson?.id) return false;
    
    try {
      // Mark as completed in API
      const success = await completeContent(lesson.id);
      
      if (success) {
        // Update local state for immediate UI feedback
        setActivityData(prevState => {
          // Create a safe copy of the existing lessonStatus
          const updatedLessonStatus = { ...prevState.lessonStatus };
          
          // Update the status of this lesson
          updatedLessonStatus[lesson.id] = { completed: true };
          
          // Return updated state
          return {
            ...prevState,
            lessonStatus: updatedLessonStatus
          };
        });
        
        return true;
      }
      
      return false;
    } catch (error) {
      console.error("❌ Error completing lesson:", error);
      return false;
    }
  }, [user, completeContent, setActivityData]);

  // Get content type string from lesson
  const getContentType = useCallback((lesson: Lesson): string => {
    if (!lesson) return 'unknown';
    
    // Map lesson type to standardized content types
    switch (lesson.type) {
      case 'mto-quiz':
        return 'quiz';
      case 'mto-video':
        return 'video';
      default:
        return lesson.type || 'content';
    }
  }, []);

  // Cleanup timer when component unmounts
  useEffect(() => {
    return () => {
      if (trackingTimer) {
        clearInterval(trackingTimer);
      }
    };
  }, [trackingTimer]);

  return {
    handleUserActivity,
    handleLessonStart,
    handleLessonComplete,
    logLessonTime,
    getContentType,
    activeLesson
  };
};