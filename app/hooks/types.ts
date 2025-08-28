// types.ts
import Constants from "expo-constants";
export const API_URL = Constants.expoConfig?.extra?.API_URL || "";

export interface Section {
  id: number;
  title: string;
  items: Lesson[];
}

export interface Lesson {
  id: number;
  title: string;
  type: string;
  description: string;
  video?: string;
  videoUrl?: string;
  // other lesson properties
}

// Updated CourseActivityData interface to support both formats
export interface CourseActivityData {
  // Use a more flexible type for lessonStatus to handle both string and object values
  lessonStatus: Record<number, string | { completed: boolean }>;
  activityId?: number;
  courseActivityId?: number | string;
  status?: string;
  startedAt?: string;
  modifiedAt?: string;
  completedAt?: string | null;
}