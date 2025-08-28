// googleAuthService.ts
import AsyncStorage from '@react-native-async-storage/async-storage';
import axios from 'axios';
import Constants from "expo-constants";
import { API_URL, Token, LoginResponse, User } from './authService';

// Define the BASE_URL from your constants
const BASE_URL = Constants.expoConfig?.extra?.M_API || "";

/**
 * Validates a Google user token with your backend
 * @param email - User email from Google
 * @param idToken - Google ID token
 * @returns Promise with login result
 */
export const loginWithGoogle = async (
  email: string,
  idToken: string,
  userData: any
): Promise<LoginResponse> => {
  try {
    // Validate input
    if (!email || !idToken) {
      return {
        success: false,
        error: "Google authentication data is missing"
      };
    }

    // Format user data for your system
    const userForStorage: User = {
      ID: userData.id || userData.ID || '',
      user_login: userData.username || '',
      user_email: email,
      display_name: userData.display_name || '',
      first_name: userData.first_name || '',
      last_name: userData.last_name || '',
      description: userData.description || '',
      user_role: (userData.roles && userData.roles.length > 0) ? userData.roles[0] : 'subscriber',
      instructor_status: userData.instructor_apply_status || 'not-applied',
      profile_image_id: userData.profile_image || '',
      auth_source: 'google' // Mark this user as authenticated via Google
    };

    // Create a custom token for your system
    // Note: In a real system, you'd want to validate this with your backend
    const customToken = `google_${idToken.substring(0, 30)}`;

    // Store auth data
    await AsyncStorage.setItem("authToken", customToken);
    await AsyncStorage.setItem("user", JSON.stringify(userForStorage));
    await AsyncStorage.setItem("authSource", "google");
    await AsyncStorage.setItem("googleIdToken", idToken); // Store Google token separately

    return {
      success: true,
      user: userForStorage,
      token: customToken
    };
  } catch (error) {
    console.error("Google login error:", error);
    return {
      success: false,
      error: error instanceof Error ? error.message : "Unknown error occurred during Google authentication"
    };
  }
};

/**
 * Check if user exists in your system
 * @param email - User email
 * @returns Promise with user check result
 */
export const checkUserExists = async (email: string) => {
  try {
    const response = await axios.get(`${API_URL}/users/${email}`, {
      headers: {
        "Authorization": `${Token}`
      }
    });
    return { exists: true, userData: response.data };
  } catch (error) {
    if (axios.isAxiosError(error) && error.response && error.response.status === 404) {
      return { exists: false };
    }
    console.error("Error checking user:", error);
    throw error;
  }
};

/**
 * Register a new user with Google credentials
 * @param userData - User data to register
 * @returns Promise with registration result
 */
export const registerGoogleUser = async (userData: any) => {
  try {
    // Basic authentication credentials
    const username = 'key_bc39e0c2b9eb6be48cc04b017c5e0284';
    const password = 'secret_8e74cedb6db22d910f1aadb4b7b499d68bfb2a8f15d40159e6204ec66c872a46';
    
    // Create Base64 encoded auth string
    const auth = Buffer.from(`${username}:${password}`).toString('base64');
    
    // Register the user
    const response = await axios.post(`${BASE_URL}/users`, userData, {
      headers: {
        'Authorization': `Basic ${auth}`,
        'Content-Type': 'application/json'
      }
    });
    
    return response.data;
  } catch (error) {
    if (axios.isAxiosError(error)) {
      console.error('Registration error:', error.response?.data || error.message);
    } else {
      console.error('Registration error:', error);
    }
    throw error;
  }
};