import React, { useCallback, useEffect, useState } from "react";
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  ActivityIndicator,
  RefreshControl,
  TextInput,
  TouchableOpacity,
  ImageBackground,
  StatusBar,
  Platform,
} from "react-native";
import AsyncStorage from "@react-native-async-storage/async-storage";
import Constants from "expo-constants";
import CourseList from "../components/MyCourse/CourseList";
import { Ionicons, MaterialIcons, Feather, AntDesign } from "@expo/vector-icons";
import { LinearGradient } from "expo-linear-gradient";

const API_URL = Constants.expoConfig?.extra?.API_URL || ""; 

export default function MyCoursesScreen() {
  const [userId, setUserId] = useState<number | null>(null); 
  const [courses, setCourses] = useState<any[]>([]);
  const [filteredCourses, setFilteredCourses] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [activeFilter, setActiveFilter] = useState("all");

  // ✅ Get user ID from AsyncStorage
  useEffect(() => {
    const getUserId = async () => {
      try {
        const user = await AsyncStorage.getItem("user");
        if (user) {
          const parsedUser = JSON.parse(user);
          setUserId(parsedUser.ID); 
        }
      } catch (error) {
        console.error("❌ Error getting userId:", error);
      }
    };
    getUserId();
  }, []);

  // ✅ Fetch courses
  const fetchCourses = useCallback(() => {
    if (userId) {
      setLoading(true);
      fetch(`${API_URL}/user-activities/${userId}`,
        {
          headers: {
            "Content-Type": "application/json",
            "Authorization": Constants.expoConfig?.extra?.Jwt_Token || "",
          }
        }
      )
        .then((response) => response.json())
        .then((data) => {
          const formattedCourses = data.map(
            (course: {
              ID: string;
              post_title: string;
              first_name?: string;
              last_name?: string;
              user_login: string;
              duration_hours: string;
              activity_status: string;
              thumbnail_url?: string;
              featured_video_url?: string;
            }) => ({
              ID: course.ID,
              image: course.thumbnail_url
                ? {
                    uri: `https://virtualclassroom.stou.ac.th${course.thumbnail_url}`,
                  }
                : undefined,
              videoUrl: course.featured_video_url,
              title: course.post_title,
              instructor: course.first_name
                ? `${course.first_name} ${course.last_name}`
                : course.user_login,
              duration: course.duration_hours,
              status: course.activity_status,
            })
          );
          setCourses(formattedCourses);
          setFilteredCourses(formattedCourses);
          setLoading(false);
          setRefreshing(false);
        })
        .catch((error) => {
          console.error("❌ Error fetching user activities:", error);
          setLoading(false);
          setRefreshing(false);
        });
    }
  }, [userId]);
  
  // ✅ Trigger fetching on component mount and when userId changes
  useEffect(() => {
    fetchCourses(); 
  }, [userId, fetchCourses]);

  // ✅ Handle search and filtering
  useEffect(() => {
    if (courses.length > 0) {
      let result = [...courses];
      
      // Apply search query filter
      if (searchQuery) {
        result = result.filter(
          course => 
            course.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
            course.instructor.toLowerCase().includes(searchQuery.toLowerCase())
        );
      }
      
      // Apply status filter
      if (activeFilter !== "all") {
        result = result.filter(course => course.status === activeFilter);
      }
      
      setFilteredCourses(result);
    }
  }, [searchQuery, courses, activeFilter]);

  // ✅ Refresh Control
  const onRefresh = useCallback(() => {
    setRefreshing(true);
    setSearchQuery("");
    setActiveFilter("all");
    fetchCourses(); 
  }, [fetchCourses]);

  // ✅ Clear search
  const clearSearch = () => {
    setSearchQuery("");
  };

  if (loading) {
    return (
      <View style={styles.loaderContainer}>
        <StatusBar barStyle="dark-content" backgroundColor="#f5f5f5" />
        <ActivityIndicator size="large" color="#2e7d32" />
        <Text style={styles.loaderText}>กำลังโหลดคอร์สเรียนของคุณ...</Text>
      </View>
    );
  }

  // ✅ Group courses by status
  const startedCourses = filteredCourses.filter(
    (course) => course.status === "started"
  );
  const inProgressCourses = filteredCourses.filter(
    (course) => course.status === "progress"
  );
  const completedCourses = filteredCourses.filter(
    (course) => course.status === "completed"
  );

  return (
    <View style={styles.mainContainer}>
      <StatusBar barStyle="dark-content" backgroundColor="#f5f5f5" />
      
      {/* ✅ Header */}
      <View style={styles.header}>
        <Text style={styles.headerTitle}>คอร์สเรียนของฉัน</Text>
        <Text style={styles.headerSubtitle}>
          ทั้งหมด {courses.length} คอร์สเรียน
        </Text>
      </View>
      
      {/* ✅ Search Bar */}
      <View style={styles.searchContainer}>
        <View style={styles.searchBar}>
          <Feather name="search" size={20} color="#666" style={styles.searchIcon} />
          <TextInput
            style={styles.searchInput}
            placeholder="ค้นหาคอร์สเรียน"
            value={searchQuery}
            onChangeText={setSearchQuery}
            placeholderTextColor="#999"
          />
          {searchQuery ? (
            <TouchableOpacity onPress={clearSearch}>
              <Feather name="x" size={20} color="#666" />
            </TouchableOpacity>
          ) : null}
        </View>
      </View>
      
      {/* ✅ Filter Tabs */}
      <View style={styles.filterContainer}>
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.filterScroll}>
          <TouchableOpacity 
            style={[styles.filterTab, activeFilter === "all" && styles.activeFilterTab]} 
            onPress={() => setActiveFilter("all")}
          >
            <Text style={[styles.filterText, activeFilter === "all" && styles.activeFilterText]}>ทั้งหมด</Text>
          </TouchableOpacity>
          <TouchableOpacity 
            style={[styles.filterTab, activeFilter === "started" && styles.activeFilterTab]} 
            onPress={() => setActiveFilter("started")}
          >
            <Text style={[styles.filterText, activeFilter === "started" && styles.activeFilterText]}>ลงทะเบียนแล้ว</Text>
          </TouchableOpacity>
          <TouchableOpacity 
            style={[styles.filterTab, activeFilter === "progress" && styles.activeFilterTab]} 
            onPress={() => setActiveFilter("progress")}
          >
            <Text style={[styles.filterText, activeFilter === "progress" && styles.activeFilterText]}>กำลังเรียน</Text>
          </TouchableOpacity>
          <TouchableOpacity 
            style={[styles.filterTab, activeFilter === "completed" && styles.activeFilterTab]} 
            onPress={() => setActiveFilter("completed")}
          >
            <Text style={[styles.filterText, activeFilter === "completed" && styles.activeFilterText]}>เรียนจบ</Text>
          </TouchableOpacity>
        </ScrollView>
      </View>

      {filteredCourses.length === 0 ? (
        <View style={styles.emptyStateContainer}>
          <AntDesign name="book" size={64} color="#ccc" />
          <Text style={styles.emptyStateText}>ไม่พบคอร์สเรียน</Text>
          <Text style={styles.emptyStateSubText}>ลองค้นหาด้วยคำอื่น หรือลองกดที่แท็บประเภทอื่น</Text>
        </View>
      ) : (
        <ScrollView
          style={styles.container}
          contentContainerStyle={styles.scrollContent}
          refreshControl={
            <RefreshControl refreshing={refreshing} onRefresh={onRefresh} colors={["#2e7d32"]} />
          }
        >
          {/* ✅ Started Courses Section (Only show if there are courses or filter is all/started) */}
          {(activeFilter === "all" || activeFilter === "started") && startedCourses.length > 0 && (
            <View style={styles.section}>
              <View style={styles.sectionHeader}>
                <MaterialIcons name="play-circle-outline" size={24} color="#2e7d32" />
                <Text style={styles.sectionTitle}>ลงทะเบียนแล้ว</Text>
                <View style={styles.badgeContainer}>
                  <Text style={styles.badgeText}>{startedCourses.length}</Text>
                </View>
              </View>
              <CourseList courses={startedCourses} status="started" />
            </View>
          )}

          {/* ✅ In Progress Courses Section */}
          {(activeFilter === "all" || activeFilter === "progress") && inProgressCourses.length > 0 && (
            <View style={styles.section}>
              <View style={styles.sectionHeader}>
                <Ionicons name="time-outline" size={24} color="#ffa726" />
                <Text style={styles.sectionTitle}>กำลังเรียน</Text>
                <View style={[styles.badgeContainer, { backgroundColor: "#ffa726" }]}>
                  <Text style={styles.badgeText}>{inProgressCourses.length}</Text>
                </View>
              </View>
              <CourseList courses={inProgressCourses} status="progress" />
            </View>
          )}

          {/* ✅ Completed Courses Section */}
          {(activeFilter === "all" || activeFilter === "completed") && completedCourses.length > 0 && (
            <View style={styles.section}>
              <View style={styles.sectionHeader}>
                <Ionicons name="checkmark-circle" size={24} color="#2e7d32" />
                <Text style={styles.sectionTitle}>เรียนจบ</Text>
                <View style={styles.badgeContainer}>
                  <Text style={styles.badgeText}>{completedCourses.length}</Text>
                </View>
              </View>
              <CourseList courses={completedCourses} status="completed" />
            </View>
          )}
        </ScrollView>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  mainContainer: {
    flex: 1,
    backgroundColor: "#f5f5f5",
  },
  container: { 
    flex: 1,
    backgroundColor: "#f5f5f5",
  },
  scrollContent: {
    padding: 16,
    paddingBottom: 30,
  },
  loaderContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    backgroundColor: "#f5f5f5",
  },
  loaderText: {
    marginTop: 10,
    color: "#666",
    fontSize: 16,
  },
  header: {
    paddingTop: Platform.OS === 'ios' ? 50 : 16,
    paddingBottom: 10,
    paddingHorizontal: 16,
    backgroundColor: "#f5f5f5",
  },
  headerTitle: {
    fontSize: 24,
    fontWeight: "bold",
    color: "#333",
  },
  headerSubtitle: {
    fontSize: 14,
    color: "#666",
    marginTop: 4,
  },
  searchContainer: {
    paddingHorizontal: 16,
    paddingBottom: 10,
    backgroundColor: "#f5f5f5",
  },
  searchBar: {
    backgroundColor: "#fff",
    borderRadius: 10,
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 12,
    height: 46,
    borderWidth: 1,
    borderColor: "#e0e0e0",
  },
  searchIcon: {
    marginRight: 8,
  },
  searchInput: {
    flex: 1,
    fontSize: 16,
    color: "#333",
    paddingVertical: 8,
  },
  filterContainer: {
    backgroundColor: "#f5f5f5",
    paddingBottom: 10,
  },
  filterScroll: {
    paddingHorizontal: 16,
  },
  filterTab: {
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 20,
    marginRight: 10,
    backgroundColor: "#fff",
    borderWidth: 1,
    borderColor: "#e0e0e0",
  },
  activeFilterTab: {
    backgroundColor: "#e8f5e9",
    borderColor: "#2e7d32",
  },
  filterText: {
    fontSize: 14,
    color: "#666",
  },
  activeFilterText: {
    color: "#2e7d32",
    fontWeight: "bold",
  },
  section: {
    backgroundColor: "#fff",
    borderRadius: 10,
    padding: 16,
    marginBottom: 16,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 4,
    elevation: 2,
  },
  sectionHeader: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 12,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: "600",
    color: "#333",
    marginLeft: 10,
    flex: 1,
  },
  badgeContainer: {
    backgroundColor: "#2e7d32",
    borderRadius: 12,
    paddingHorizontal: 8,
    paddingVertical: 2,
  },
  badgeText: {
    color: "#fff",
    fontSize: 12,
    fontWeight: "bold",
  },
  emptyStateContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    padding: 20,
  },
  emptyStateText: {
    fontSize: 18,
    fontWeight: "bold",
    color: "#666",
    marginTop: 16,
  },
  emptyStateSubText: {
    fontSize: 14,
    color: "#999",
    textAlign: "center",
    marginTop: 8,
    paddingHorizontal: 20,
  },
});