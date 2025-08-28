import { useState, useCallback } from 'react';
import AsyncStorage from "@react-native-async-storage/async-storage";
import Constants from "expo-constants";

const API_URL = Constants.expoConfig?.extra?.API_URL || "";
const Token = Constants.expoConfig?.extra?.Jwt_Token || "";

/**
 * Interface for time tracking data
 */
export interface TimeData {
  accessCount: number;
  timeSpent: number;
  idleTime: number;
}

/**
 * Custom hook for tracking user activity in courses
 */
export const useUserActivity = ({ userId, courseId }: { userId?: string, courseId: number }) => {
  const [loading, setLoading] = useState(false);
  const [courseProgressId, setCourseProgressId] = useState<number | null>(null);
  
  /**
   * Fetch user progress for the current course
   */
  const fetchUserProgress = useCallback(async () => {
    if (!userId || !courseId) return null;
    
    setLoading(true);
    try {
      // Get authentication credentials from Constants
      const username = Constants.expoConfig?.extra?.Basic_Username || ""; 
      const password = Constants.expoConfig?.extra?.Basic_Password || ""; 
      const M_API = Constants.expoConfig?.extra?.M_API || "";
      
      // Create Base64 encoded auth string
      const auth = btoa(`${username}:${password}`);
      
      const response = await fetch(
        `${M_API}/course-progress?user_id=${userId}&course_id=${courseId}`,
        {
          headers: {
            "Content-Type": "application/json",
            "Authorization": `Basic ${auth}`,
          },
        }
      );
      
      // Check if the response is ok before parsing
      if (!response.ok) {
        console.error(`❌ API Error: ${response.status} ${response.statusText}`);
        setLoading(false);
        return null;
      }
      
      const data = await response.json();
      
      if (data && data.length > 0) {
        const courseProgress = data[0];
        setCourseProgressId(courseProgress.id);
        
        // Process the response to extract completed items
        const completedLessonIds: number[] = [];
        const lessonStatus: Record<number, { completed: boolean }> = {};
        
        // Process each section and its contents to find completed items
        courseProgress.items.forEach((section: any) => {
          if (section.contents && Array.isArray(section.contents)) {
            section.contents.forEach((content: any) => {
              // Store the completion status for each lesson
              lessonStatus[content.item_id] = { 
                completed: content.completed
              };
              
              if (content.completed) {
                completedLessonIds.push(content.item_id);
              }
            });
          }
        });
        
        const progressResult = {
          courseActivityId: courseProgress.id,
          lessonStatus,
          completedLessons: completedLessonIds,
          status: courseProgress.status,
          startedAt: courseProgress.started_at,
          modifiedAt: courseProgress.modified_at,
          completedAt: courseProgress.completed_at
        };
        
        setLoading(false);
        return progressResult;
      }
      
      setLoading(false);
      return null;
    } catch (error) {
      console.error("❌ Error fetching user progress:", error);
      setLoading(false);
      return null;
    }
  }, [userId, courseId]);
  
  /**
   * Enroll user in course if not already enrolled
   */
  const enrollInCourse = useCallback(async () => {
    if (!userId || !courseId) return null;
    
    try {
      // Check if user is already enrolled (has progress)
      const existingProgress = await fetchUserProgress();
      if (existingProgress) {
        return existingProgress;
      }
      
      // If not enrolled, create a new enrollment
      const username = Constants.expoConfig?.extra?.Basic_Username || ""; 
      const password = Constants.expoConfig?.extra?.Basic_Password || ""; 
      const M_API = Constants.expoConfig?.extra?.M_API || "";
      
      // Create Base64 encoded auth string
      const auth = btoa(`${username}:${password}`);
      
      const response = await fetch(`${M_API}/course-progress`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          "Authorization": `Basic ${auth}`,
        },
        body: JSON.stringify({
          user_id: userId,
          course_id: courseId
        }),
      });
      
      if (!response.ok) {
        console.error(`❌ API Error: ${response.status} ${response.statusText}`);
        return null;
      }
      
      const data = await response.json();
      
      if (data?.id) {
        setCourseProgressId(data.id);
        return {
          activityId: data.id,
          lessonStatus: {}
        };
      }
      
      return null;
    } catch (error) {
      console.error("❌ Error enrolling in course:", error);
      return null;
    }
  }, [userId, courseId, fetchUserProgress]);
  
  /**
   * Mark content as started/viewed
   */
  const startContent = useCallback(async (contentId: number, contentType: string) => {
    if (!userId || !courseId || !contentId) return false;
    
    try {
      // Your API may have a specific way to mark content as started
      return true;
    } catch (error) {
      console.error("❌ Error starting content:", error);
      return false;
    }
  }, [userId, courseId]);
  
  /**
   * Log time spent on content
   * Accepts timeData object with accessCount, timeSpent, and idleTime
   */
  const logTime = useCallback(async (contentId: number, timeData: TimeData): Promise<boolean> => {
    if (!userId || !courseId || !contentId) return false;
    
    try {
      // Your API may have a specific way to log time spent
      return true;
    } catch (error) {
      console.error("❌ Error logging time:", error);
      return false;
    }
  }, [userId, courseId]);
  
/**
 * Mark content as completed using the complete-multiple endpoint
 */
const completeContent = useCallback(async (contentId: number) => {
  if (!userId || !courseId || !contentId) return false;
  
  try {
    // Use the complete-multiple endpoint
    const response = await fetch(`${API_URL}/user-activities/complete-multiple`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        "Authorization": `${Token}`,
      },
      body: JSON.stringify({
        userId: userId,
        courseId: courseId,
        contentIds: [contentId]
      }),
    });
    
    if (!response.ok) {
      console.error(`❌ API Error: ${response.status} ${response.statusText}`);
      // Log the response text to help with debugging
      const errorText = await response.text();
      console.error("Response:", errorText);
      return false;
    }
    
    // Parse the response
    const data = await response.json();
    console.log("Successfully marked content as completed:", data);
    
    // Refresh progress data after completion
    await fetchUserProgress();
    return true;
  } catch (error) {
    console.error("❌ Error completing content:", error);
    if (error instanceof Error) {
      console.log("Error details:", error.message);
    }
    return false;
  }
}, [userId, courseId, fetchUserProgress, API_URL, Token]);
  return {
    loading,
    courseProgressId,
    fetchUserProgress,
    enrollInCourse,
    startContent,
    logTime,
    completeContent
  };
};