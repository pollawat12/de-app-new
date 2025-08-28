import React, { useCallback, useEffect, useState } from "react";
import {
  View,
  Text,
  Image,
  StyleSheet,
  TouchableOpacity,
  Alert,
  RefreshControl,
  ScrollView,
  Modal,
  Button,
  ActivityIndicator,
} from "react-native";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { Ionicons } from "@expo/vector-icons";
import * as Updates from "expo-updates";
import * as WebBrowser from "expo-web-browser";
import axios from "axios";
import Constants from "expo-constants";
const API_URL = Constants.expoConfig?.extra?.M_API || "";
import EditProfileModal from "../components/Profile/editProfile";
import {
  checkAuthStatus,
  deleteMyAccount,
  getAuthSource,
} from "../api/authService";
import { useAuth } from "../contexts/AuthContext";

// Define types for our user data
interface DeviceInfo {
  device: string;
  os: string;
  browser: string;
}

interface SessionInfo {
  human_readable_date: string;
  device_info: DeviceInfo;
  token: string;
  umeta_id: string;
  user_id: string;
  meta_key: string;
}

interface Role {
  value: string;
  label: string;
}

interface ProfileImage {
  id: number;
  url: string;
}

interface UserData {
  id: number;
  username: string;
  nicename: string;
  email: string;
  url: string;
  date_created: string;
  status: number;
  display_name: string;
  nickname: string;
  first_name: string;
  last_name: string;
  description: string;
  rich_editing: boolean;
  syntax_highlighting: boolean;
  comment_shortcuts: boolean;
  use_ssl: boolean;
  show_admin_bar_front: boolean;
  locale: string;
  roles: string[];
  formatted_roles: Role[];
  profile_image: ProfileImage;
  avatar_url: string;
  user_sessions_info: SessionInfo[];
  user_role?: string[]; // For backward compatibility
  user_email?: string; // For backward compatibility
  auth_source?: string; // Added for auth source
}

// Web URLs for in-app browser
const WEB_URLS = {
  RESET_PASSWORD: "https://virtualclassroom.stou.ac.th/account/reset-password/",
  EDIT_PROFILE: "https://virtualclassroom.stou.ac.th/account/#/user/profile",
  LOGIN: "https://virtualclassroom.stou.ac.th/account/",
};

// Profile Header Component
interface ProfileHeaderProps {
  user: UserData | null;
}

const ProfileHeader: React.FC<ProfileHeaderProps> = ({ user }) => {
  if (!user) return null;

  return (
    <View style={styles.profileContainer}>
      <Image
        source={
          user.profile_image?.url
            ? { uri: user.profile_image.url }
            : require("../../assets/user.png")
        }
        style={styles.profileImage}
      />
      <Text style={styles.profileName}>
        {`${user.first_name} ${user.last_name}`}
      </Text>
      <Text style={styles.profileEmail}>{user.email || user.user_email}</Text>
      <View style={styles.roleContainer}>
        {user.formatted_roles?.map((role, index) => (
          <View key={index} style={styles.roleBadge}>
            <Text style={styles.roleText}>{role.label}</Text>
          </View>
        ))}
      </View>
    </View>
  );
};

// Profile Info Component
interface ProfileInfoProps {
  user: UserData | null;
}

const ProfileInfo: React.FC<ProfileInfoProps> = ({ user }) => {
  if (!user) return null;

  return (
    <View style={styles.infoContainer}>
      <Text style={styles.sectionTitle}>ข้อมูลส่วนตัว</Text>
      <View style={styles.infoItem}>
        <Text style={styles.infoLabel}>Username:</Text>
        <Text style={styles.infoValue}>{user.username}</Text>
      </View>
      <View style={styles.infoItem}>
        <Text style={styles.infoLabel}>ชื่อ:</Text>
        <Text style={styles.infoValue}>{user.first_name || "-"}</Text>
      </View>
      <View style={styles.infoItem}>
        <Text style={styles.infoLabel}>นามสกุล:</Text>
        <Text style={styles.infoValue}>{user.last_name || "-"}</Text>
      </View>
      <View style={styles.infoItem}>
        <Text style={styles.infoLabel}>URL:</Text>
        <Text style={styles.infoValue}>{user.url || "-"}</Text>
      </View>
      <View style={styles.infoItem}>
        <Text style={styles.infoLabel}>วันที่สร้าง:</Text>
        <Text style={styles.infoValue}>{formatDate(user.date_created)}</Text>
      </View>
    </View>
  );
};

// Recent Sessions Component
interface RecentSessionsProps {
  user: UserData | null;
}

const RecentSessions: React.FC<RecentSessionsProps> = ({ user }) => {
  const [showAllSessions, setShowAllSessions] = useState(false);

  if (!user || !user.user_sessions_info) return null;

  const displaySessions = showAllSessions
    ? user.user_sessions_info
    : user.user_sessions_info.slice(0, 5);

  return (
    <View style={styles.sessionsContainer}>
      <Text style={styles.sectionTitle}>การเข้าสู่ระบบล่าสุด</Text>

      {displaySessions.map((session, index) => (
        <View key={index} style={styles.sessionItem}>
          <View style={styles.sessionIconContainer}>
            <Ionicons
              name={
                session.device_info.device === "Mobile"
                  ? "phone-portrait-outline"
                  : "desktop-outline"
              }
              size={20}
              color="#555"
            />
          </View>
          <View style={styles.sessionInfo}>
            <Text style={styles.sessionDate}>
              {session.human_readable_date}
            </Text>
            <Text style={styles.deviceInfo}>
              {session.device_info.device} • {session.device_info.os}
            </Text>
          </View>
        </View>
      ))}

      {user.user_sessions_info.length > 5 && (
        <TouchableOpacity
          style={styles.toggleButton}
          onPress={() => setShowAllSessions(!showAllSessions)}
        >
          <Text style={styles.toggleButtonText}>
            {showAllSessions
              ? "แสดงน้อยลง"
              : `แสดงเพิ่มเติม (${user.user_sessions_info.length - 5})`}
          </Text>
          <Ionicons
            name={showAllSessions ? "chevron-up" : "chevron-down"}
            size={16}
            color="#0066cc"
          />
        </TouchableOpacity>
      )}
    </View>
  );
};

// Settings Component
interface SettingsProps {
  onEditProfile: () => void;
  onResetPassword: () => void;
}

const Settings: React.FC<SettingsProps> = ({
  onEditProfile,
  onResetPassword,
}) => {
  const { logout } = useAuth();

  const handleLogout = async () => {
    Alert.alert("ยืนยัน", "คุณต้องการออกจากระบบใช่หรือไม่?", [
      { text: "ยกเลิก", style: "cancel" },
      {
        text: "ออกจากระบบ",
        style: "destructive",
        onPress: async () => {
          try {
            await logout();
          } catch (error) {
            console.error("Logout error:", error);
            Alert.alert("Error", "Failed to logout. Please try again.");
          }
        },
      },
    ]);
  };

  return (
    <View style={styles.settingsContainer}>
      <Text style={styles.sectionTitle}>การตั้งค่า</Text>
      <TouchableOpacity style={styles.settingItem}>
        <Ionicons name="notifications-outline" size={22} color="#444" />
        <Text style={styles.settingText}>การแจ้งเตือน</Text>
      </TouchableOpacity>

      <TouchableOpacity style={styles.settingItem} onPress={handleLogout}>
        <Ionicons name="log-out-outline" size={22} color="red" />
        <Text style={[styles.settingText, { color: "red" }]}>ออกจากระบบ</Text>
      </TouchableOpacity>
    </View>
  );
};

// Web Links Section
interface WebLinksProps {
  onEditProfile: () => void;
  onResetPassword: () => void;
  onDeleteAccount: () => void;
}

const WebLinks: React.FC<WebLinksProps> = ({
  onEditProfile,
  onResetPassword,
  onDeleteAccount,
}) => {
  return (
    <View style={styles.webLinksContainer}>
      <Text style={styles.sectionTitle}>จัดการบัญชี</Text>

      <TouchableOpacity style={styles.webButton} onPress={onEditProfile}>
        <Ionicons
          name="globe-outline"
          size={20}
          color="#fff"
          style={styles.webButtonIcon}
        />
        <Text style={styles.webButtonText}>แก้ไขโปรไฟล์บนเว็บไซต์</Text>
      </TouchableOpacity>

      <TouchableOpacity
        style={[styles.webButton, styles.passwordButton]}
        onPress={onResetPassword}
      >
        <Ionicons
          name="key-outline"
          size={20}
          color="#fff"
          style={styles.webButtonIcon}
        />
        <Text style={styles.webButtonText}>เปลี่ยนรหัสผ่านบนเว็บไซต์</Text>
      </TouchableOpacity>

      <View style={styles.deleteAccountContainer}>
        <Text style={styles.deleteAccountTitle}>ลบบัญชีผู้ใช้</Text>
        <Text style={styles.deleteAccountDescription}>
          การลบบัญชีจะทำให้ข้อมูลทั้งหมดของคุณถูกลบอย่างถาวรและไม่สามารถกู้คืนได้
        </Text>
        <TouchableOpacity
          style={styles.deleteAccountButton}
          onPress={onDeleteAccount}
        >
          <Ionicons
            name="trash-outline"
            size={20}
            color="#fff"
            style={styles.webButtonIcon}
          />
          <Text style={styles.deleteAccountButtonText}>ลบบัญชีผู้ใช้</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
};

// Helper function to format date
const formatDate = (dateString: string): string => {
  if (!dateString) return "-";
  const date = new Date(dateString);
  return date.toLocaleDateString("th-TH", {
    year: "numeric",
    month: "long",
    day: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
};

// Main Profile Screen Component
export default function ProfileScreen(): JSX.Element {
  const [user, setUser] = useState<UserData | null>(null);
  const [userId, setUserId] = useState<number | null>(null);
  const [loading, setLoading] = useState<boolean>(true);
  const [refreshing, setRefreshing] = useState<boolean>(false);
  const [logoutSuccess, setLogoutSuccess] = useState<boolean>(false);
  const [showEditProfile, setShowEditProfile] = useState<boolean>(false);
  const [showDeleteAccountModal, setShowDeleteAccountModal] = useState(false);
  const [deleteAccountLoading, setDeleteAccountLoading] = useState(false);
  const [deleteAccountError, setDeleteAccountError] = useState<string | null>(
    null
  );
  
  const handleOpenInAppBrowserTimetable = async () => {
    try {
      await WebBrowser.openBrowserAsync("https://vcbooking.stou.ac.th/timetable-schedule", {
        toolbarColor: "#4A6FA5",
        enableBarCollapsing: true,
        showTitle: true,
      });
    } catch (error) {
      Alert.alert("Error", "ไม่สามารถเปิดลิงก์ได้");
    }
  };

  const handleOpenInAppBrowserSchedule = async () => {
    try {
      await WebBrowser.openBrowserAsync("https://calendar.google.com/calendar/u/0/r?pli=1", {
        toolbarColor: "#4A6FA5",
        enableBarCollapsing: true,
        showTitle: true,
      });
    } catch (error) {
      Alert.alert("Error", "ไม่สามารถเปิดลิงก์ได้");
    }
  };

  const fetchUserData = async (): Promise<void> => {
    try {
      setLoading(true);
      // First try to get from AsyncStorage
      const userData = await AsyncStorage.getItem("user");
      let currentUserId = userId;

      if (userData) {
        const parsedUser = JSON.parse(userData);
        currentUserId = parsedUser.ID;
        setUserId(parsedUser.ID);
      }

      // Only proceed with API call if we have a user ID
      if (currentUserId) {
        try {
          // Basic Auth credentials
          const username = "key_bc39e0c2b9eb6be48cc04b017c5e0284";
          const password =
            "secret_8e74cedb6db22d910f1aadb4b7b499d68bfb2a8f15d40159e6204ec66c872a46";

          // Create Base64 encoded auth string
          const auth = btoa(`${username}:${password}`);
          const response = await axios.get<UserData>(
            `${API_URL}/users/${currentUserId}`,
            {
              headers: {
                Authorization: `Basic ${auth}`,
              },
            }
          );

          if (response.data) {
            setUser(response.data);
            // await AsyncStorage.setItem("user", JSON.stringify(response.data));
          }
        } catch (error) {
          console.error("Error fetching user data from API:", error);
        }
      } else {
        console.log("No user ID available, skipping API call");
      }
    } catch (error) {
      console.error("Error fetching user data:", error);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  // Load user data from AsyncStorage on component mount
  useEffect(() => {
    const loadUserFromStorage = async () => {
      try {
        const userData = await AsyncStorage.getItem("user");
        if (userData) {
          const parsedUser = JSON.parse(userData);
          setUserId(parsedUser.ID);
          setUser(parsedUser);
        }
      } catch (error) {
        console.error("Error loading user from storage:", error);
      } finally {
        setLoading(false);
      }
    };

    loadUserFromStorage();
  }, []);

  // Fetch fresh user data from API whenever userId changes
  useEffect(() => {
    if (userId) {
      const fetchFromApi = async () => {
        try {
          // Basic Auth credentials
          const username = "key_bc39e0c2b9eb6be48cc04b017c5e0284";
          const password =
            "secret_8e74cedb6db22d910f1aadb4b7b499d68bfb2a8f15d40159e6204ec66c872a46";

          // Create Base64 encoded auth string
          const auth = btoa(`${username}:${password}`);

          const response = await axios.get<UserData>(
            `${API_URL}/users/${userId}`,
            {
              headers: {
                Authorization: `Basic ${auth}`,
              },
            }
          );

          if (response.data) {
            setUser(response.data);
          }
        } catch (error) {
          console.error("Error fetching user data from API:", error);
        } finally {
          setRefreshing(false);
        }
      };

      fetchFromApi();
    }
  }, [userId]);

  const onRefresh = useCallback((): void => {
    setRefreshing(true);
    fetchUserData();
  }, []);

  const handleWebEditProfile = async (): Promise<void> => {
    try {
      // First login to ensure user is authenticated
      await WebBrowser.openBrowserAsync(WEB_URLS.LOGIN, {
        toolbarColor: "#4A6FA5",
        enableBarCollapsing: true,
        showTitle: true,
      });

      // Then open the edit profile page
      await WebBrowser.openBrowserAsync(WEB_URLS.EDIT_PROFILE, {
        toolbarColor: "#4A6FA5",
        enableBarCollapsing: true,
        showTitle: true,
      });
    } catch (error) {
      console.error("Error opening edit profile page:", error);
      Alert.alert(
        "Error",
        "Could not open the edit profile page. Please try again."
      );
    }
  };

  const handleResetPassword = async (): Promise<void> => {
    try {
      await WebBrowser.openBrowserAsync(WEB_URLS.RESET_PASSWORD, {
        toolbarColor: "#4A6FA5",
        enableBarCollapsing: true,
        showTitle: true,
      });
    } catch (error) {
      console.error("Error opening reset password page:", error);
      Alert.alert(
        "Error",
        "Could not open the reset password page. Please try again."
      );
    }
  };

  const handleDeleteAccount = async (): Promise<void> => {
    Alert.alert(
      "ยืนยันการลบบัญชี",
      "การลบบัญชีจะทำให้ข้อมูลทั้งหมดของคุณถูกลบอย่างถาวรและไม่สามารถกู้คืนได้ คุณต้องการดำเนินการต่อหรือไม่?",
      [
        { text: "ยกเลิก", style: "cancel" },
        {
          text: "ลบบัญชี",
          style: "destructive",
          onPress: async () => {
            try {
              setDeleteAccountLoading(true);
              setDeleteAccountError(null);

              // Check if user logged in with Apple
              const authSource = await getAuthSource();

              if (authSource === "google" || authSource === "apple") {
                // For Apple/Google users, no password required
                const result = await deleteMyAccount("");

                if (result.success) {
                  // Clear all local data
                  await AsyncStorage.clear();
                  setLogoutSuccess(true);
                  setTimeout(async () => {
                    setLogoutSuccess(false);
                    await Updates.reloadAsync(); // Reload whole app
                  }, 2000);
                } else {
                  setDeleteAccountError(
                    result.error || "เกิดข้อผิดพลาดในการลบบัญชี"
                  );
                }
              } else {
                // For regular users, require password confirmation
                Alert.prompt(
                  "ยืนยันรหัสผ่าน",
                  "กรุณากรอกรหัสผ่านเพื่อยืนยันการลบบัญชี",
                  async (password) => {
                    if (!password) {
                      setDeleteAccountLoading(false);
                      setDeleteAccountError("กรุณากรอกรหัสผ่าน");
                      return;
                    }

                    const result = await deleteMyAccount(password);

                    if (result.success) {
                      // Clear all local data
                      await AsyncStorage.clear();
                      setLogoutSuccess(true);
                      setTimeout(async () => {
                        setLogoutSuccess(false);
                        await Updates.reloadAsync(); // Reload whole app
                      }, 2000);
                    } else {
                      setDeleteAccountError(
                        result.error || "เกิดข้อผิดพลาดในการลบบัญชี"
                      );
                    }
                  },
                  "secure-text"
                );
              }
            } catch (error) {
              console.error("Error deleting account:", error);
              setDeleteAccountError("เกิดข้อผิดพลาดในการลบบัญชี");
            } finally {
              setDeleteAccountLoading(false);
            }
          },
        },
      ]
    );
  };

  if (loading && !user) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color="#0066cc" />
        <Text style={styles.loadingText}>กำลังโหลดข้อมูล...</Text>
      </View>
    );
  }

  return (
    <>
      <ScrollView
        style={styles.container}
        contentContainerStyle={{ paddingBottom: 30 }}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
        }
      >
        <ProfileHeader user={user} />
        <ProfileInfo user={user} />

        <View style={{ paddingInline: 16,  marginTop: 16, borderRadius: 10  }}>

<TouchableOpacity style={styles.webButton} onPress={handleOpenInAppBrowserTimetable}>
        <Ionicons
          name="time-outline"
          size={20}
          color="#fff"
          style={styles.webButtonIcon}
        />
        <Text style={styles.webButtonText}>ตารางเรียนออนไลน์</Text>
      </TouchableOpacity>
</View>

<View style={{ paddingInline: 16, borderRadius: 10  }}>

<TouchableOpacity style={styles.webButton} onPress={handleOpenInAppBrowserSchedule}>
        <Ionicons
          name="calendar-outline"
          size={20}
          color="#fff"
          style={styles.webButtonIcon}
        />
        <Text style={styles.webButtonText}>จัดตารางเรียนด้วยตนเอง</Text>
      </TouchableOpacity>
</View>


        <RecentSessions user={user} />
        <Settings
          onEditProfile={handleWebEditProfile}
          onResetPassword={handleResetPassword}
        />

        <WebLinks
          onEditProfile={handleWebEditProfile}
          onResetPassword={handleResetPassword}
          onDeleteAccount={handleDeleteAccount}
        />
      </ScrollView>

      {/* Logout Success Modal */}
      <Modal visible={logoutSuccess} transparent animationType="fade">
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <Ionicons name="checkmark-circle" size={50} color="#2e7d32" />
            <Text style={styles.modalText}>กำลังออกจากระบบ</Text>
            <ActivityIndicator size="large" color="#2e7d32" />
          </View>
        </View>
      </Modal>

      {/* Delete Account Loading Modal */}
      <Modal visible={deleteAccountLoading} transparent animationType="fade">
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <ActivityIndicator size="large" color="#2e7d32" />
            <Text style={styles.modalText}>กำลังลบบัญชี...</Text>
          </View>
        </View>
      </Modal>

      {/* Delete Account Error Modal */}
      <Modal visible={!!deleteAccountError} transparent animationType="fade">
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <Ionicons name="alert-circle" size={50} color="red" />
            <Text style={styles.modalText}>{deleteAccountError}</Text>
            <TouchableOpacity
              style={styles.modalButton}
              onPress={() => setDeleteAccountError(null)}
            >
              <Text style={styles.modalButtonText}>ตกลง</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>
      <EditProfileModal
        visible={showEditProfile}
        user={user}
        onClose={() => setShowEditProfile(false)}
        onUpdate={(updatedUser: UserData) => {
          setUser((prevUser) => {
            return updatedUser ? { ...prevUser, ...updatedUser } : prevUser;
          });
          if (updatedUser) {
            AsyncStorage.setItem("user", JSON.stringify(updatedUser));
          }
        }}
      />
    </>
  );
}

// Styles
const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#f8f9fa",
  },
  loadingContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    backgroundColor: "#f8f9fa",
  },
  loadingText: {
    marginTop: 10,
    fontSize: 16,
    color: "#555",
  },

  // Profile Header Styles
  profileContainer: {
    alignItems: "center",
    backgroundColor: "#fff",
    padding: 20,
    borderBottomWidth: 1,
    borderColor: "#eee",
  },
  profileImage: {
    width: 100,
    height: 100,
    borderRadius: 50,
    marginBottom: 15,
    borderWidth: 3,
    borderColor: "#f0f0f0",
  },
  profileName: {
    fontSize: 22,
    fontWeight: "bold",
    color: "#333",
  },
  profileEmail: {
    fontSize: 14,
    color: "#666",
    marginTop: 5,
    marginBottom: 10,
  },
  roleContainer: {
    flexDirection: "row",
    flexWrap: "wrap",
    justifyContent: "center",
    marginTop: 5,
  },
  roleBadge: {
    backgroundColor: "#e9f5fe",
    paddingVertical: 4,
    paddingHorizontal: 10,
    borderRadius: 20,
    marginHorizontal: 3,
    marginVertical: 2,
  },
  roleText: {
    color: "#0066cc",
    fontSize: 12,
    fontWeight: "500",
  },

  // Section Title
  sectionTitle: {
    fontSize: 18,
    fontWeight: "600",
    color: "#333",
    marginBottom: 15,
    marginTop: 5,
  },

  // Profile Info Styles
  infoContainer: {
    backgroundColor: "#fff",
    padding: 20,
    marginTop: 15,
    borderRadius: 10,
    marginHorizontal: 15,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 2,
    elevation: 2,
  },
  infoItem: {
    flexDirection: "row",
    marginBottom: 12,
    alignItems: "center",
  },
  infoLabel: {
    width: 90,
    fontSize: 14,
    color: "#666",
    fontWeight: "500",
  },
  infoValue: {
    flex: 1,
    fontSize: 14,
    color: "#333",
  },

  // Sessions Styles
  sessionsContainer: {
    backgroundColor: "#fff",
    padding: 20,
    marginTop: 15,
    borderRadius: 10,
    marginHorizontal: 15,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 2,
    elevation: 2,
  },
  sessionItem: {
    flexDirection: "row",
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: "#f0f0f0",
  },
  sessionIconContainer: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: "#f5f5f5",
    justifyContent: "center",
    alignItems: "center",
    marginRight: 12,
  },
  sessionInfo: {
    flex: 1,
    justifyContent: "center",
  },
  sessionDate: {
    fontSize: 14,
    fontWeight: "500",
    color: "#333",
    marginBottom: 3,
  },
  deviceInfo: {
    fontSize: 12,
    color: "#777",
  },
  toggleButton: {
    flexDirection: "row",
    justifyContent: "center",
    alignItems: "center",
    marginTop: 15,
    padding: 8,
  },
  toggleButtonText: {
    color: "#0066cc",
    fontSize: 14,
    marginRight: 5,
  },

  // Settings Styles
  settingsContainer: {
    backgroundColor: "#fff",
    padding: 20,
    marginTop: 15,
    borderRadius: 10,
    marginHorizontal: 15,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 2,
    elevation: 2,
  },
  settingItem: {
    flexDirection: "row",
    alignItems: "center",
    paddingVertical: 15,
    borderBottomWidth: 1,
    borderBottomColor: "#f0f0f0",
  },
  settingText: {
    fontSize: 16,
    marginLeft: 15,
    color: "#333",
  },

  // Web Links Section
  webLinksContainer: {
    backgroundColor: "#fff",
    padding: 20,
    marginTop: 15,
    marginBottom: 15,
    borderRadius: 10,
    marginHorizontal: 15,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 2,
    elevation: 2,
  },
  webButton: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "#4A6FA5",
    paddingVertical: 14,
    borderRadius: 10,
    marginBottom: 12,
  },
  passwordButton: {
    backgroundColor: "#2e7d32",
  },
  webButtonIcon: {
    marginRight: 8,
  },
  webButtonText: {
    color: "#fff",
    fontSize: 15,
    fontWeight: "500",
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
    padding: 25,
    borderRadius: 15,
    alignItems: "center",
    minWidth: "70%",
  },
  modalText: {
    fontSize: 18,
    fontWeight: "bold",
    marginTop: 15,
    marginBottom: 20,
    textAlign: "center",
  },
  modalButton: {
    backgroundColor: "#2e7d32",
    paddingVertical: 10,
    paddingHorizontal: 20,
    borderRadius: 5,
    marginTop: 15,
  },
  modalButtonText: {
    color: "#fff",
    fontSize: 16,
    fontWeight: "bold",
  },
  deleteAccountContainer: {
    marginTop: 20,
    padding: 16,
    backgroundColor: "#fff",
    borderRadius: 10,
    borderWidth: 1,
    borderColor: "#ffebee",
  },
  deleteAccountTitle: {
    fontSize: 16,
    fontWeight: "bold",
    color: "#d32f2f",
    marginBottom: 8,
  },
  deleteAccountDescription: {
    fontSize: 14,
    color: "#666",
    marginBottom: 16,
    lineHeight: 20,
  },
  deleteAccountButton: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "#d32f2f",
    paddingVertical: 12,
    borderRadius: 8,
  },
  deleteAccountButtonText: {
    color: "#fff",
    fontSize: 16,
    fontWeight: "bold",
    marginLeft: 8,
  },
});
