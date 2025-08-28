// GoogleSignInButton.tsx
import React, { useEffect, useState } from 'react';
import { TouchableOpacity, Text, StyleSheet, ActivityIndicator, View, Alert } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import {
  GoogleSignin,
  isSuccessResponse,
} from '@react-native-google-signin/google-signin';
import Constants from "expo-constants";
import * as Updates from 'expo-updates';
import { checkUserExists, registerGoogleUser, loginWithGoogle } from '../../api/googleAuthService';

interface GoogleSignInButtonProps {
  onLoginSuccess?: (userData?: any, idToken?: string) => void;
  onLoginError?: (error: string) => void;
  label?: string;
}

interface UserData {
  username: string;
  email: string;
  password: string;
  display_name: string;
  first_name: string;
  last_name: string;
  profile_image: string;
  status: number;
  roles: string[];
  instructor_apply_status: string;
}

const GoogleSignInButton: React.FC<GoogleSignInButtonProps> = ({
  onLoginSuccess,
  onLoginError,
  label = "ดำเนินการต่อด้วย Google"
}) => {
  const [isLoading, setIsLoading] = useState(false);
  const [loginSuccess, setLoginSuccess] = useState(false);

  useEffect(() => {
    GoogleSignin.configure({
      webClientId: "9322302510-jkdl2b1ejo5g8gun34cj7nr3m1etns9u.apps.googleusercontent.com",
      iosClientId: "9322302510-sec77u832j89brkgkeq688gnfapkaaat.apps.googleusercontent.com",
      offlineAccess: true,
      scopes: ['profile', 'email']
    });
  }, []);

  const handleGoogleSignIn = async () => {
    try {
      setIsLoading(true);
      
      // Ensure Google Play Services are available (Android only)
      await GoogleSignin.hasPlayServices();
      
      // Perform Google Sign-In
      const response = await GoogleSignin.signIn();
      
      // Check if response is successful and contains data
      if (!isSuccessResponse(response)) {
        throw new Error("Google Sign-In failed: Invalid response");
      }
      
      // Extract user data
      const { idToken, user } = response.data;
      if (!idToken) {
        throw new Error("Google Sign-In failed: No idToken returned");
      }
      const { email, name, familyName, givenName, photo } = user;
      
      if (!email) {
        throw new Error("Email not provided by Google Sign-In");
      }
      
      // Check if user already exists in your system
      const userCheck = await checkUserExists(email);
      
      let userData;
      
      if (userCheck.exists) {
        console.log("Existing user found:", userCheck.userData);
        userData = userCheck.userData;
      } else {
        // User doesn't exist - register new user
        const username = email.split('@')[0].replace(/[^a-zA-Z0-9]/g, '');
        
        // Prepare user registration data
        const newUserData: UserData = {
          username: username,
          email: email,
          password: Math.random().toString(36).slice(-12) + Math.random().toString(36).slice(-12),
          display_name: name || `${givenName} ${familyName}`,
          first_name: givenName || '',
          last_name: familyName || '',
          profile_image: photo || '',
          status: 1, // Active user
          roles: ["masteriyo_student"], // Default role
          instructor_apply_status: "not-applied"
        };
        
        // Register the user
        userData = await registerGoogleUser(newUserData);
        console.log("New user registered:", userData);
      }
      
      // Process login with our authentication system
      const loginResult = await loginWithGoogle(email, idToken, userData);
      
      if (!loginResult.success) {
        throw new Error(loginResult.error || "Google authentication failed");
      }
      
      // Show success state
      setLoginSuccess(true);
      
      // Reload the app after a short delay
      setTimeout(async () => {
        if (onLoginSuccess) {
          onLoginSuccess(userData, idToken);
        }
        
        try {
          await Updates.reloadAsync(); // Reload the app to apply authentication
        } catch (updateError) {
          console.error("Failed to reload app:", updateError);
          // Fall back to manual navigation if reload fails
          if (onLoginSuccess) {
            onLoginSuccess(userData, idToken);
          }
        }
        
        setLoginSuccess(false);
      }, 2000);
      
    } catch (error) {
      console.log("Google Sign In Error", error);
      Alert.alert(
        "Authentication Error", 
        error instanceof Error ? error.message : "An unexpected error occurred"
      );
      if (onLoginError) {
        onLoginError(error instanceof Error ? error.message : "An error occurred during Google sign-in");
      }
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <>
      {loginSuccess ? (
        <View style={styles.successContainer}>
          <Ionicons name="checkmark-circle" size={50} color="#4CAF50" />
          <Text style={styles.successText}>เข้าสู่ระบบสำเร็จ</Text>
        </View>
      ) : (
        <TouchableOpacity 
          style={styles.socialButton}
          onPress={handleGoogleSignIn}
          disabled={isLoading}
        >
          {isLoading ? (
            <ActivityIndicator size="small" color="#DB4437" />
          ) : (
            <>
              <Ionicons name="logo-google" size={20} color="#DB4437" />
              <Text style={styles.socialText}>{label}</Text>
            </>
          )}
        </TouchableOpacity>
      )}
    </>
  );
};

const styles = StyleSheet.create({
  socialButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#FFFFFF',
    paddingVertical: 12,
    paddingHorizontal: 16,
    borderRadius: 4,
    marginVertical: 10,
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.2,
    shadowRadius: 2,
  },
  socialText: {
    marginLeft: 10,
    fontSize: 16,
    fontWeight: '500',
    color: '#333333',
  },
  successContainer: {
    flexDirection: 'column',
    alignItems: 'center',
    justifyContent: 'center',
    padding: 20,
  },
  successText: {
    marginTop: 10,
    fontSize: 16,
    fontWeight: '500',
    color: '#4CAF50',
  }
});

export default GoogleSignInButton;