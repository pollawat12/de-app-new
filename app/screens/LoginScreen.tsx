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
  SafeAreaView,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import * as Updates from "expo-updates";
import * as WebBrowser from "expo-web-browser";
import { useAuth } from "../contexts/AuthContext";
import GoogleSignInButton from "../components/Auth/GoogleSignInButton";
import { LinearGradient } from "expo-linear-gradient";
import { useNavigation } from "@react-navigation/native";
import * as AppleAuthentication from "expo-apple-authentication";

export default function LoginScreen() {
  const [identifier, setIdentifier] = useState<string>("");
  const [password, setPassword] = useState<string>("");
  const [secureText, setSecureText] = useState<boolean>(true);
  const [loginSuccess, setLoginSuccess] = useState<boolean>(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const { login, loading, loginWithApple } = useAuth();
  const navigation = useNavigation();

  const SIGNUP_URL =
    "https://virtualclassroom.stou.ac.th/account/signup/?redirect_to=https://virtualclassroom.stou.ac.th/account";

  const handleGoogleError = (error: string) => {
    setErrorMessage(error);
  };

  const handleLogin = async (): Promise<void> => {
    if (!identifier || !password) {
      Alert.alert("❌", "กรุณากรอกอีเมล/ชื่อผู้ใช้และรหัสผ่าน");
      return;
    }

    try {
      await login(identifier, password);
      setLoginSuccess(true);
    } catch (error) {
      Alert.alert(
        "❌",
        error instanceof Error
          ? error.message
          : "การเชื่อมต่อล้มเหลว กรุณาลองใหม่อีกครั้ง"
      );
    }
  };

  const handleAppleLogin = async (
    credential: AppleAuthentication.AppleAuthenticationCredential
  ) => {
    try {
      const payload = {
        user: credential.user,
        ...(credential.email && { email: credential.email }),
      };

      await loginWithApple(payload);
      setLoginSuccess(true);
    } catch (error) {
      Alert.alert(
        "❌",
        error instanceof Error
          ? error.message
          : "การเชื่อมต่อล้มเหลว กรุณาลองใหม่อีกครั้ง"
      );
    }
  };

  const formatFullName = (
    fullName: AppleAuthentication.AppleAuthenticationFullName | null
  ) => {
    if (!fullName) return null;

    const { familyName, givenName } = fullName;
    let formattedName = "";

    if (givenName) formattedName += givenName;
    if (familyName)
      formattedName += formattedName ? ` ${familyName}` : familyName;

    return formattedName || null;
  };

  const handleOpenSignup = async (): Promise<void> => {
    try {
      console.log(`Opening signup page at: ${SIGNUP_URL}`);

      await WebBrowser.openBrowserAsync(SIGNUP_URL, {
        toolbarColor: "#2e7d32",
        enableBarCollapsing: true,
        showTitle: true,
      });
    } catch (error) {
      console.error("Error opening signup page:", error);
      Alert.alert("Error", "Could not open the signup page. Please try again.");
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
                colors={["#2e7d32", "#4caf50"]}
                style={styles.gradient}
                start={{ x: 0, y: 0 }}
                end={{ x: 1, y: 0 }}
              />
            </View>

            {/* Logo */}
            <View style={styles.logoContainer}>
              <Image
                source={require("../../assets/logo.png")}
                style={styles.logo}
              />
            </View>

            <Text style={styles.title}>เข้าสู่ระบบ</Text>

            <Text style={styles.subtitle}>
              ใช้อีเมลหรือชื่อผู้ใช้เพื่อเข้าสู่ระบบ
            </Text>

            {/* Form Container */}
            <View style={styles.formContainer}>
              {/* Email/Username Input */}
              <View style={styles.inputWrapper}>
                <Ionicons
                  name="mail-outline"
                  size={20}
                  color="#2e7d32"
                  style={styles.inputIcon}
                />
                <TextInput
                  style={styles.input}
                  placeholder="อีเมล หรือ ชื่อผู้ใช้"
                  value={identifier}
                  onChangeText={setIdentifier}
                  autoCapitalize="none"
                  placeholderTextColor="#999"
                />
              </View>

              {/* Password Input */}
              <View style={styles.inputWrapper}>
                <Ionicons
                  name="lock-closed-outline"
                  size={20}
                  color="#2e7d32"
                  style={styles.inputIcon}
                />
                <TextInput
                  style={styles.passwordInput}
                  placeholder="รหัสผ่าน"
                  value={password}
                  onChangeText={setPassword}
                  secureTextEntry={secureText}
                  autoCapitalize="none"
                  placeholderTextColor="#999"
                />
                <TouchableOpacity
                  onPress={() => setSecureText(!secureText)}
                  style={styles.eyeIcon}
                >
                  <Ionicons
                    name={secureText ? "eye-off" : "eye"}
                    size={20}
                    color="#555"
                  />
                </TouchableOpacity>
              </View>

              {/* Forgot Password Link */}
              <TouchableOpacity
                style={styles.forgotPassword}
                onPress={handleOpenSignup}
              >
                <Text style={styles.forgotPasswordText}>ลืมรหัสผ่าน?</Text>
              </TouchableOpacity>

              {/* Login Button */}
              <TouchableOpacity
                style={styles.loginButton}
                onPress={handleLogin}
                disabled={loading}
              >
                {loading ? (
                  <ActivityIndicator size="small" color="#fff" />
                ) : (
                  <Text style={styles.loginButtonText}>เข้าสู่ระบบ</Text>
                )}
              </TouchableOpacity>

              {/* Social Login Buttons */}
              <View style={styles.socialButtonsContainer}>
                {Platform.OS === "ios" && (
                  <AppleAuthentication.AppleAuthenticationButton
                    buttonType={
                      AppleAuthentication.AppleAuthenticationButtonType.CONTINUE
                    }
                    buttonStyle={
                      AppleAuthentication.AppleAuthenticationButtonStyle.BLACK
                    }
                    cornerRadius={5}
                    style={styles.button}
                    onPress={async () => {
                      try {
                        const credential =
                          await AppleAuthentication.signInAsync({
                            requestedScopes: [
                              AppleAuthentication.AppleAuthenticationScope
                                .FULL_NAME,
                              AppleAuthentication.AppleAuthenticationScope
                                .EMAIL,
                            ],
                          });

                        await handleAppleLogin(credential);
                      } catch (e) {
                        // @ts-ignore
                        if (e.code === "ERR_REQUEST_CANCELED") {
                        } else {
                          Alert.alert(
                            "❌",
                            "การเข้าสู่ระบบด้วย Apple ล้มเหลว กรุณาลองใหม่อีกครั้ง"
                          );
                        }
                      }
                    }}
                  />
                )}

                <GoogleSignInButton onLoginError={handleGoogleError} />

                {/* Facebook and Apple buttons are hidden until supported */}
                {/* <TouchableOpacity style={styles.socialButton}>
                  <Ionicons name="logo-facebook" size={22} color="#1877F2" />
                  <Text style={styles.socialText}>Facebook (Coming Soon...)</Text>
                </TouchableOpacity>
*/}
                {/* <TouchableOpacity style={styles.socialButton}>
                  <Ionicons
                    name="logo-apple"
                    size={18}
                    color="#000"
                    style={styles.icon}
                  />
                  <Text style={styles.text}>
                    <Text style={styles.boldText}>ดำเนินการต่อด้วย </Text>
                    <Text style={styles.platformText}>Apple ID</Text>
                  </Text>
                </TouchableOpacity> */}

                {/* Create Account Web Button */}
                <TouchableOpacity
                  style={styles.webAccountButton}
                  onPress={handleOpenSignup}
                >
                  <Ionicons
                    name="globe-outline"
                    size={20}
                    color="#fff"
                    style={styles.webButtonIcon}
                  />
                  <Text style={styles.webAccountText}>
                    สมัครบัญชีบนเว็บไซต์
                  </Text>
                </TouchableOpacity>
              </View>
            </View>

            <View style={styles.footer}>
              <Text style={styles.footerText}>ยังไม่มีบัญชี?</Text>
              <TouchableOpacity onPress={handleOpenSignup}>
                <Text style={styles.footerLink}>สมัครสมาชิก</Text>
              </TouchableOpacity>
            </View>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>

      {/* Login Success Modal */}
      <Modal visible={loginSuccess} transparent animationType="fade">
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <Ionicons name="checkmark-circle" size={50} color="#2e7d32" />
            <Text style={styles.modalText}>กำลังเข้าสู่ระบบ</Text>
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
    backgroundColor: "#fff",
  },
  keyboardAvoid: {
    flex: 1,
  },
  scrollContainer: {
    flexGrow: 1,
  },
  container: {
    flex: 1,
    backgroundColor: "#fff",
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
    color: "#333",
  },
  subtitle: {
    fontSize: 14,
    textAlign: "center",
    marginBottom: 30,
    color: "#666",
  },
  formContainer: {
    paddingHorizontal: 24,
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
  loginButton: {
    backgroundColor: "#006C45",
    paddingVertical: 12,
    borderRadius: 8,
    alignItems: "center",
    marginTop: 8,
  },
  loginButtonText: {
    color: "#fff",
    fontSize: 16,
    fontWeight: "bold",
  },
  forgotPassword: {
    alignSelf: "flex-end",
    marginBottom: 16,
  },
  forgotPasswordText: {
    color: "#2e7d32",
    fontSize: 14,
  },
  socialButtonsContainer: {
    flexDirection: "column",
    alignItems: "stretch",
    marginBottom: 30,
    paddingVertical: 12,
  },
  socialButton: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 1,
    borderColor: "#e0e0e0",
    padding: 14,
    borderRadius: 12,
    marginBottom: 14,
    backgroundColor: "#fff",
    width: "100%",
  },
  socialText: {
    marginLeft: 10,
    fontSize: 15,
    color: "#555",
    flex: 1,
    textAlign: "center",
  },
  webAccountButton: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "#2e7d32",
    padding: 14,
    borderRadius: 12,
    marginTop: 6,
    marginBottom: 20,
  },
  webButtonIcon: {
    marginRight: 8,
  },
  webAccountText: {
    color: "#fff",
    fontSize: 15,
    fontWeight: "500",
  },
  footer: {
    flexDirection: "row",
    justifyContent: "center",
    alignItems: "center",
    paddingVertical: 16,
    borderTopWidth: 1,
    borderTopColor: "#e0e0e0",
  },
  footerText: {
    color: "#666",
  },
  footerLink: {
    color: "#2e7d32",
    marginLeft: 4,
    fontWeight: "bold",
  },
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
  button: {
    width: "100%",
    height: 44,
  },

  icon: {
    marginRight: 10,
  },
  text: {
    color: "#000",
    fontSize: 16,
  },
  boldText: {
    fontWeight: "400",
  },
  platformText: {
    fontWeight: "600",
  },
});
