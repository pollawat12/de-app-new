import React, { useState } from "react";
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  Image,
  Alert,
  ActivityIndicator,
  Modal,
  ScrollView,
  SafeAreaView,
  KeyboardAvoidingView,
  Platform,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { LinearGradient } from "expo-linear-gradient";
import Constants from 'expo-constants';

type RegisterScreenProps = {
  navigation: {
    navigate: (screen: string, params?: any) => void;
    goBack: () => void;
  };
};

// API function to register a new user
const registerUser = async (userData: {
  username: string;
  email: string;
  password: string;
  first_name?: string;
  last_name?: string;
}): Promise<{ success: boolean; error?: string }> => {
  try {
    // Get authentication credentials from Constants
    const username = Constants.expoConfig?.extra?.Basic_Username || '';
    const password = Constants.expoConfig?.extra?.Basic_Password || '';
    const M_API = Constants.expoConfig?.extra?.M_API || '';
    
    // Create Base64 encoded auth string
    const auth = btoa(`${username}:${password}`);

    const response = await fetch(`${M_API}/users`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        'Authorization': `Basic ${auth}`
      },
      body: JSON.stringify({
        ...userData,
        roles: ["masteriyo_student"],
        status: 1, 
        instructor_apply_status: "not-applied",
      }),
    });

    const data = await response.json();

    if (!response.ok) {
      throw new Error(
        data.message || "ไม่สามารถลงทะเบียนได้ กรุณาลองใหม่อีกครั้ง"
      );
    }

    return { success: true };
  } catch (error) {
    console.error("Registration error:", error);
    return {
      success: false,
      error: error instanceof Error ? error.message : "เกิดข้อผิดพลาดที่ไม่ทราบสาเหตุ",
    };
  }
};

export default function RegisterScreen({ navigation }: RegisterScreenProps) {
  const [username, setUsername] = useState<string>("");
  const [email, setEmail] = useState<string>("");
  const [password, setPassword] = useState<string>("");
  const [confirmPassword, setConfirmPassword] = useState<string>("");
  const [firstName, setFirstName] = useState<string>("");
  const [lastName, setLastName] = useState<string>("");
  const [securePassword, setSecurePassword] = useState<boolean>(true);
  const [secureConfirmPassword, setSecureConfirmPassword] = useState<boolean>(true);
  const [loading, setLoading] = useState<boolean>(false);
  const [registerSuccess, setRegisterSuccess] = useState<boolean>(false);

  const validateEmail = (email: string): boolean => {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return emailRegex.test(email);
  };

  const handleRegister = async (): Promise<void> => {
    // Validate inputs
    if (!username || !email || !password || !confirmPassword) {
      Alert.alert("❌", "กรุณากรอกข้อมูลให้ครบทุกช่อง");
      return;
    }

    if (!validateEmail(email)) {
      Alert.alert("❌", "รูปแบบอีเมลไม่ถูกต้อง");
      return;
    }

    if (password.length < 8) {
      Alert.alert("❌", "รหัสผ่านต้องมีความยาวอย่างน้อย 8 ตัวอักษร");
      return;
    }

    if (password !== confirmPassword) {
      Alert.alert("❌", "รหัสผ่านไม่ตรงกัน");
      return;
    }

    setLoading(true);

    try {
      const result = await registerUser({
        username,
        email,
        password,
        first_name: firstName,
        last_name: lastName,
      });

      if (!result.success) {
        Alert.alert("❌", result.error || "ลงทะเบียนล้มเหลว");
        setLoading(false);
        return;
      }

      setRegisterSuccess(true);

      setTimeout(() => {
        setRegisterSuccess(false);
        navigation.navigate('Login');
      }, 2000);
    } catch (error) {
      setLoading(false);
      Alert.alert(
        "❌", 
        error instanceof Error 
          ? error.message 
          : "การเชื่อมต่อล้มเหลว กรุณาลองใหม่อีกครั้ง"
      );
    }

  };

  return (
    <SafeAreaView style={styles.safeArea}>
      <KeyboardAvoidingView
        behavior={Platform.OS === "ios" ? "padding" : "height"}
        style={styles.keyboardAvoid}
      >
        <ScrollView 
          contentContainerStyle={styles.scrollContainer}
          showsVerticalScrollIndicator={false}
        >
          <View style={styles.container}>
            {/* Top Design Element */}
            <View style={styles.topDesign}>
              <LinearGradient
                colors={['#2e7d32', '#4caf50']}
                style={styles.gradient}
                start={{ x: 0, y: 0 }}
                end={{ x: 1, y: 0 }}
              />
            </View>

            {/* Logo */}
            <View style={styles.logoContainer}>
              <Image source={require("../../assets/logo.png")} style={styles.logo} />
            </View>

            <Text style={styles.title}>สมัครบัญชีผู้ใช้</Text>

            <Text style={styles.subtitle}>
              ลงทะเบียนเพื่อเข้าถึงคอร์สเรียนของเรา
            </Text>

            {/* Form Container */}
            <View style={styles.formContainer}>
              {/* Username Input */}
              <View style={styles.inputWrapper}>
                <Ionicons name="person-outline" size={20} color="#2e7d32" style={styles.inputIcon} />
                <TextInput
                  style={styles.input}
                  placeholder="ชื่อผู้ใช้"
                  value={username}
                  onChangeText={setUsername}
                  autoCapitalize="none"
                  placeholderTextColor="#999"
                />
              </View>

              {/* Email Input */}
              <View style={styles.inputWrapper}>
                <Ionicons name="mail-outline" size={20} color="#2e7d32" style={styles.inputIcon} />
                <TextInput
                  style={styles.input}
                  placeholder="อีเมล"
                  value={email}
                  onChangeText={setEmail}
                  autoCapitalize="none"
                  keyboardType="email-address"
                  placeholderTextColor="#999"
                />
              </View>

              {/* First Name Input */}
              <View style={styles.inputWrapper}>
                <Ionicons name="card-outline" size={20} color="#2e7d32" style={styles.inputIcon} />
                <TextInput
                  style={styles.input}
                  placeholder="ชื่อ (ไม่บังคับ)"
                  value={firstName}
                  onChangeText={setFirstName}
                  placeholderTextColor="#999"
                />
              </View>

              {/* Last Name Input */}
              <View style={styles.inputWrapper}>
                <Ionicons name="card-outline" size={20} color="#2e7d32" style={styles.inputIcon} />
                <TextInput
                  style={styles.input}
                  placeholder="นามสกุล (ไม่บังคับ)"
                  value={lastName}
                  onChangeText={setLastName}
                  placeholderTextColor="#999"
                />
              </View>

              {/* Password Input */}
              <View style={styles.inputWrapper}>
                <Ionicons name="lock-closed-outline" size={20} color="#2e7d32" style={styles.inputIcon} />
                <TextInput
                  style={styles.passwordInput}
                  placeholder="รหัสผ่าน"
                  value={password}
                  onChangeText={setPassword}
                  secureTextEntry={securePassword}
                  autoCapitalize="none"
                  placeholderTextColor="#999"
                />
                <TouchableOpacity onPress={() => setSecurePassword(!securePassword)} style={styles.eyeIcon}>
                  <Ionicons name={securePassword ? "eye-off" : "eye"} size={20} color="#555" />
                </TouchableOpacity>
              </View>

              {/* Confirm Password Input */}
              <View style={styles.inputWrapper}>
                <Ionicons name="shield-checkmark-outline" size={20} color="#2e7d32" style={styles.inputIcon} />
                <TextInput
                  style={styles.passwordInput}
                  placeholder="ยืนยันรหัสผ่าน"
                  value={confirmPassword}
                  onChangeText={setConfirmPassword}
                  secureTextEntry={secureConfirmPassword}
                  autoCapitalize="none"
                  placeholderTextColor="#999"
                />
                <TouchableOpacity onPress={() => setSecureConfirmPassword(!secureConfirmPassword)} style={styles.eyeIcon}>
                  <Ionicons name={secureConfirmPassword ? "eye-off" : "eye"} size={20} color="#555" />
                </TouchableOpacity>
              </View>

              {/* Register Button */}
              <TouchableOpacity
                style={styles.registerButton}
                onPress={handleRegister}
                disabled={loading}
              >
                <LinearGradient
                  colors={['#2e7d32', '#388e3c']}
                  style={styles.buttonGradient}
                  start={{ x: 0, y: 0 }}
                  end={{ x: 1, y: 0 }}
                >
                  {loading ? (
                    <ActivityIndicator color="#fff" />
                  ) : (
                    <Text style={styles.registerText}>ลงทะเบียน</Text>
                  )}
                </LinearGradient>
              </TouchableOpacity>

              {/* Login Link */}
              <View style={styles.footer}>
                <Text style={styles.footerText}>มีบัญชีผู้ใช้อยู่แล้ว? </Text>
                <TouchableOpacity onPress={() => navigation.navigate("Login")}>
                  <Text style={styles.linkText}>เข้าสู่ระบบ</Text>
                </TouchableOpacity>
              </View>
            </View>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>

      {/* Registration Success Modal */}
      <Modal visible={registerSuccess} transparent animationType="fade">
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <Ionicons name="checkmark-circle" size={50} color="#2e7d32" />
            <Text style={styles.modalText}>ลงทะเบียนสำเร็จ</Text>
            <ActivityIndicator size="large" color="#2e7d32" />
          </View>
        </View>
      </Modal>
      
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: "#fff"
  },
  keyboardAvoid: {
    flex: 1,
  },
  scrollContainer: {
    flexGrow: 1,
  },
  container: { 
    flex: 1, 
    backgroundColor: "#fff" 
  },
  topDesign: {
    height: 150,
    width: "100%",
    overflow: "hidden",
    borderBottomLeftRadius: 30,
    borderBottomRightRadius: 30,
  },
  gradient: {
    height: "100%",
    width: "100%",
  },
  logoContainer: {
    alignItems: "center",
    marginTop: -50,
  },
  logo: { 
    width: 250, 
    height: 100, 
    resizeMode: "contain",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 3,
  },
  title: { 
    fontSize: 26, 
    textAlign: "center", 
    marginTop: 30,
    marginBottom: 8, 
    fontWeight: "bold", 
    color: "#333" 
  },
  subtitle: { 
    fontSize: 14, 
    textAlign: "center", 
    marginBottom: 30, 
    color: "#666" 
  },
  formContainer: {
    paddingHorizontal: 24,
    paddingBottom: 30,
  },
  inputWrapper: {
    flexDirection: "row",
    alignItems: "center",
    borderWidth: 1,
    borderColor: "#e0e0e0",
    borderRadius: 12,
    marginBottom: 16,
    paddingHorizontal: 12,
    backgroundColor: "#f9f9f9",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 2,
    elevation: 1,
  },
  inputIcon: {
    marginRight: 10,
  },
  input: {
    flex: 1,
    paddingVertical: 14,
    fontSize: 15,
    color: "#333",
  },
  passwordInput: {
    flex: 1,
    paddingVertical: 14,
    fontSize: 15,
    color: "#333",
  },
  eyeIcon: {
    padding: 8,
  },
  registerButton: {
    borderRadius: 12,
    overflow: "hidden",
    marginTop: 10,
    marginBottom: 20,
    elevation: 2,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 3,
  },
  buttonGradient: {
    paddingVertical: 15,
    alignItems: "center",
  },
  registerText: { 
    color: "#fff", 
    fontSize: 16, 
    fontWeight: "bold" 
  },
  footer: { 
    flexDirection: "row", 
    justifyContent: "center", 
    alignItems: "center",
    marginTop: 5 
  },
  footerText: {
    color: "#666",
    fontSize: 14,
  },
  linkText: { 
    color: "#2e7d32", 
    fontSize: 14, 
    fontWeight: "bold"
  },
  // Modal Styles
  modalOverlay: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    backgroundColor: "rgba(0,0,0,0.5)",
  },
  modalContent: {
    backgroundColor: "#fff",
    padding: 24,
    borderRadius: 16,
    alignItems: "center",
    minWidth: "70%",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.15,
    shadowRadius: 5,
    elevation: 5,
  },
  modalText: {
    fontSize: 18,
    fontWeight: "bold",
    marginTop: 12,
    marginBottom: 15,
    color: "#333",
  },
});