// api/courseApi.ts
import axios from 'axios';

// Update this with your actual API base URL
import Constants from "expo-constants";
const API_URL = Constants.expoConfig?.extra?.API_URL || ""; 
const Token = Constants.expoConfig?.extra?.Jwt_Token || "";

// Define the search params interface based on your API
interface SearchParams {
  categoryId?: number | string;
  keyword?: string;
  instructor?: string;
  minRating?: number;
  maxPrice?: number;
  minPrice?: number;
  sortBy?: 'rating' | 'price' | 'date' | 'popularity';
  sortOrder?: 'asc' | 'desc';
  limit?: number;
  offset?: number;
}

// Search for courses
export const searchCourses = async (params: SearchParams = {}) => {
  try {
    const response = await axios.get(`${API_URL}/courses/search`, {
      params: params,
      headers: {
        "Content-Type": "application/json",
        "Authorization": `${Token}`,
      }
    });
    
    // Check if response contains courses array or direct data
    const coursesData = response.data.courses || response.data;
    
    // Remove duplicates based on ID
    if (Array.isArray(coursesData)) {
      return [...new Map(coursesData.map(item => [item.ID, item])).values()];
    }
    
    return coursesData;
  } catch (error) {
    console.error('API Error - searchCourses:', error);
    throw new Error('Failed to search courses');
  }
};

// Get a single course by ID
export const getCourseById = async (courseId: number) => {
  try {
    const response = await axios.get(`${API_URL}/courses/${courseId}`,
      {
        headers: {
          "Content-Type": "application/json",
          "Authorization": `${Token}`,
        },
      }
    );
    return response.data;
  } catch (error) {
    console.error('API Error - getCourseById:', error);
    throw new Error('Failed to fetch course details');
  }
};

// Get featured courses
export const getFeaturedCourses = async (limit: number = 4) => {
  try {
    const response = await axios.get(`${API_URL}/courses/featured`, {
      params: { limit },
      headers: {
        "Content-Type": "application/json",
        "Authorization": `${Token}`,
      }
    });
    return response.data;
  } catch (error) {
    console.error('API Error - getFeaturedCourses:', error);
    throw new Error('Failed to fetch featured courses');
  }
};

// Get popular courses
export const getPopularCourses = async (limit: number = 4) => {
  try {
    const response = await axios.get(`${API_URL}/courses/popular`, {
      params: { limit },
      headers: {
        "Content-Type": "application/json",
        "Authorization": `${Token}`,
      }
    });
    return response.data;
  } catch (error) {
    console.error('API Error - getPopularCourses:', error);
    throw new Error('Failed to fetch popular courses');
  }
};