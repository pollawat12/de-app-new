import React, { useEffect, useState, useCallback } from "react";
import {
  View,
  Text,
  ScrollView,
  StyleSheet,
  FlatList,
  ActivityIndicator,
  TouchableOpacity,
  Dimensions,
  StatusBar,
  RefreshControl,
  SafeAreaView
} from "react-native";
import Constants from "expo-constants";
import Slider from "../components/Home/Slider";
import CourseCard from "../components/Home/CourseCard";
import TopNavBar from "../components/Home/TopNavBar";
import { useNavigation } from "@react-navigation/native";
import { useFonts } from "expo-font";
import { Ionicons } from "@expo/vector-icons";

const API_URL = Constants.expoConfig?.extra?.API_URL || "";
const BASE_URL = Constants.expoConfig?.extra?.M_API || "";
const Token = Constants.expoConfig?.extra?.Jwt_Token || "";
const Basic_Username = Constants.expoConfig?.extra?.Basic_Username || "";
const Basic_Password = Constants.expoConfig?.extra?.Basic_Password || "";
const { width } = Dimensions.get("window");

// Interface for Categories
interface Category {
  id: number;
  name: string;
  slug: string;
  count: number;
}

export default function HomeScreen() {
  const [courses, setCourses] = useState<any[]>([]);
  const [popularCourses, setPopularCourses] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [categories, setCategories] = useState<Category[]>([]);
  const [selectedCategory, setSelectedCategory] = useState("ทั้งหมด");
  const [categoriesLoading, setCategoriesLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [showAllCategories, setShowAllCategories] = useState(false);
  const navigation = useNavigation();
  const [fontsLoaded, fontError] = useFonts({
    "Kanit-Regular": require("../../assets/fonts/Kanit-Regular.ttf"),
    "Kanit-Medium": require("../../assets/fonts/Kanit-Medium.ttf"),
  });

  // Fetch categories from API
  const fetchCategories = useCallback(() => {
    // Create Basic Auth token
    const auth = btoa(`${Basic_Username}:${Basic_Password}`);

    fetch(`${BASE_URL}/courses/categories`, {
      headers: {
        "Content-Type": "application/json",
        Authorization: `Basic ${auth}`,
      },
    })
      .then((response) => {
        if (!response.ok) {
          throw new Error(`API Error: ${response.status}`);
        }
        return response.json();
      })
      .then((responseData) => {
        // Add "ทั้งหมด" as the first category
        const allCategory = { id: 0, name: "ทั้งหมด", slug: "all", count: 0 };

        // Filter categories with course count > 0
        const activeCategories = responseData.data
          .filter((cat: Category) => cat.count > 0)
          .sort((a: Category, b: Category) => b.count - a.count); // Sort by count

        setCategories([allCategory, ...activeCategories]);
        setCategoriesLoading(false);
      })
      .catch((error) => {
        console.error("Error fetching categories:", error);
        // Fallback to default categories if API fails
        setCategories([
          { id: 0, name: "ทั้งหมด", slug: "all", count: 0 },
          { id: 1, name: "คอร์สฟรี", slug: "free", count: 0 },
        ]);
        setCategoriesLoading(false);
      });
  }, []);

  // Fetch courses from API
  const fetchCourses = useCallback(() => {
    fetch(`${API_URL}/courses/public-courses`, {
      headers: {
        "Content-Type": "application/json",
        Authorization: `${Token}`,
      },
    })
      .then((response) => response.json())
      .then((data) => {
        const formattedCourses = data.map(
          (course: {
            ID: string;
            thumbnail_url: string;
            post_title: string;
            first_name?: string;
            last_name?: string;
            user_login: string;
            category_name: string;
            price: string;
            review_count: string;
            duration_hours: string;
            average_rating: string;
          }) => ({
            ID: course.ID,
            image: {
              uri: `https://virtualclassroom.stou.ac.th${course.thumbnail_url}`,
            },
            title: course.post_title,
            instructor: course.first_name
              ? `${course.first_name} ${course.last_name}`
              : course.user_login,
            description: course.category_name,
            category_name: course.category_name,
            price: course.price === "0" ? "ฟรี" : `${course.price} บาท`,
            comment_count: parseInt(course.review_count),
            duration: course.duration_hours,
            average_rating: parseFloat(course.average_rating),
          })
        );

        setCourses(formattedCourses);

        // Sort courses by rating to get popular courses
        const sortedCourses = [...formattedCourses].sort(
          (a, b) => b.average_rating - a.average_rating
        );
        setPopularCourses(sortedCourses);

        setLoading(false);
        setRefreshing(false);
      })
      .catch((error) => {
        console.error("Error fetching courses:", error.message);
        setLoading(false);
        setRefreshing(false);
      });
  }, []);

  // Initial data loading
  useEffect(() => {
    fetchCategories();
    fetchCourses();
  }, []);

  // Pull to refresh functionality
  const onRefresh = useCallback(() => {
    setRefreshing(true);
    fetchCategories();
    fetchCourses();
  }, [fetchCategories, fetchCourses]);

  if (!fontsLoaded && !fontError) {
    return (
      <ActivityIndicator size="large" color="#2e7d32" style={styles.loader} />
    );
  }

  // Filter courses based on selected category
  const filteredCourses =
    selectedCategory === "ทั้งหมด"
      ? courses
      : selectedCategory === "คอร์สฟรี"
      ? courses.filter((course) => course.price === "ฟรี")
      : courses.filter((course) =>
          course.category_name.includes(selectedCategory)
        );

  // Determine which categories to show - all or just first few
  const displayCategories = showAllCategories
    ? categories
    : categories.slice(0, 5); // Show first 5 categories initially

  // Generate a key for FlatList based on display mode to force re-render
  const categoryListKey = showAllCategories ? "grid" : "list";

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar barStyle="light-content"  />
      <TopNavBar />

      <ScrollView
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={onRefresh}
            colors={["#2e7d32"]}
          />
        }
      >
        {/* Original Slider Component */}
        <Slider />

        {/* Category Tabs with View All button */}
        <View style={styles.categorySection}>
          <View style={styles.sectionHeader}>
            <Text style={styles.sectionTitle}>หมวดหมู่</Text>
            <TouchableOpacity
              onPress={() => setShowAllCategories(!showAllCategories)}
            >
              <Text style={styles.viewAllText}>
                {showAllCategories ? "แสดงน้อยลง" : "แสดงทั้งหมด"}
              </Text>
            </TouchableOpacity>
          </View>

          {categoriesLoading ? (
            <ActivityIndicator
              size="small"
              color="#2e7d32"
              style={styles.categoryLoader}
            />
          ) : (
            <View style={styles.categoryContainer}>
              {showAllCategories ? (
                // Grid view for categories
                <View style={styles.categoryGrid}>
                  {displayCategories.map((item) => (
                    <TouchableOpacity
                      key={item.id.toString()}
                      style={[
                        styles.categoryTab,
                        styles.gridCategoryTab,
                        selectedCategory === item.name &&
                          styles.selectedCategoryTab,
                      ]}
                      onPress={() => setSelectedCategory(item.name)}
                    >
                      <Text
                        style={[
                          styles.categoryText,
                          selectedCategory === item.name &&
                            styles.selectedCategoryText,
                        ]}
                        numberOfLines={1}
                      >
                        {item.name}
                        {item.count > 0 && item.id !== 0 && (
                          <Text style={styles.categoryCount}>
                            {" "}
                            ({item.count})
                          </Text>
                        )}
                      </Text>
                    </TouchableOpacity>
                  ))}
                </View>
              ) : (
                // Horizontal list for categories
                <FlatList
                  data={displayCategories}
                  horizontal={true}
                  showsHorizontalScrollIndicator={false}
                  renderItem={({ item }) => (
                    <TouchableOpacity
                      style={[
                        styles.categoryTab,
                        selectedCategory === item.name &&
                          styles.selectedCategoryTab,
                      ]}
                      onPress={() => setSelectedCategory(item.name)}
                    >
                      <Text
                        style={[
                          styles.categoryText,
                          selectedCategory === item.name &&
                            styles.selectedCategoryText,
                        ]}
                      >
                        {item.name}
                        {item.count > 0 && item.id !== 0 && (
                          <Text style={styles.categoryCount}>
                            {" "}
                            ({item.count})
                          </Text>
                        )}
                      </Text>
                    </TouchableOpacity>
                  )}
                  keyExtractor={(item) => item.id.toString()}
                  contentContainerStyle={styles.categoryList}
                />
              )}
            </View>
          )}
        </View>

        {/* Feature Section */}
        <View style={styles.featureSection}>
          <View style={styles.featureCard}>
            <Ionicons name="school-outline" size={24} color="#2e7d32" />
            <Text style={styles.featureTitle}>เรียนได้ทุกที่ทุกเวลา</Text>
            <Text style={styles.featureText}>
              เข้าถึงคอร์สเรียนบนทุกอุปกรณ์
            </Text>
          </View>
          <View style={styles.featureCard}>
            <Ionicons
              name="shield-checkmark-outline"
              size={24}
              color="#2e7d32"
            />
            <Text style={styles.featureTitle}>ผู้สอนคุณภาพ</Text>
            <Text style={styles.featureText}>ผู้เชี่ยวชาญในสาขาวิชา</Text>
          </View>
        </View>

        {loading ? (
          <ActivityIndicator
            size="large"
            color="#2e7d32"
            style={styles.loader}
          />
        ) : (
          <>
            {/* No courses message when filtered results are empty */}
            {filteredCourses.length === 0 ? (
              <View style={styles.noCourseContainer}>
                <Ionicons
                  name="alert-circle-outline"
                  size={48}
                  color="#757575"
                />
                <Text style={styles.noCourseText}>
                  ไม่พบคอร์สเรียนในหมวดหมู่นี้
                </Text>
                {selectedCategory !== "ทั้งหมด" && (
                  <TouchableOpacity
                    style={styles.resetButton}
                    onPress={() => setSelectedCategory("ทั้งหมด")}
                  >
                    <Text style={styles.resetButtonText}>แสดงคอร์สทั้งหมด</Text>
                  </TouchableOpacity>
                )}
              </View>
            ) : (
              <>
                <View style={styles.sectionHeader}>
                  <Text style={styles.sectionTitle}>คอร์สใหม่ล่าสุด</Text>
                  <TouchableOpacity
                    onPress={() =>
                      /*@ts-ignore*/
                      navigation.navigate('AllCourses', { type: 'latest' })
                    }
                  >
                    <Text style={styles.viewAllText}>ดูทั้งหมด</Text>
                  </TouchableOpacity>
                </View>

                <FlatList
                  data={filteredCourses}
                  renderItem={({ item }) => (
                    <TouchableOpacity
                      onPress={() =>
                        /*@ts-ignore*/
                        navigation.navigate("CourseDetail", {
                          courseId: item.ID,
                        })
                      }
                      activeOpacity={0.7}
                    >
                      <CourseCard {...item} />
                    </TouchableOpacity>
                  )}
                  keyExtractor={(item, index) => index.toString()}
                  horizontal
                  showsHorizontalScrollIndicator={false}
                  contentContainerStyle={styles.horizontalList}
                  snapToInterval={width * 0.75 + 20}
                  decelerationRate="fast"
                />

                <View style={styles.sectionHeader}>
                  <Text style={styles.sectionTitle}>คอร์สยอดนิยม</Text>
                  <TouchableOpacity
                    onPress={() =>
                      /*@ts-ignore*/
                      navigation.navigate('AllCourses', { type: 'popular' })
                    }
                  >
                    <Text style={styles.viewAllText}>ดูทั้งหมด</Text>
                  </TouchableOpacity>
                </View>

                <FlatList
                  data={popularCourses}
                  renderItem={({ item }) => (
                    <TouchableOpacity
                      onPress={() =>
                        /*@ts-ignore*/
                        navigation.navigate("CourseDetail", {
                          courseId: item.ID,
                        })
                      }
                      activeOpacity={0.7}
                    >
                      <CourseCard {...item} />
                    </TouchableOpacity>
                  )}
                  keyExtractor={(item, index) => `popular-${index}`}
                  horizontal
                  showsHorizontalScrollIndicator={false}
                  contentContainerStyle={styles.horizontalList}
                  snapToInterval={width * 0.75 + 20}
                  decelerationRate="fast"
                />
              </>
            )}

            {/* Promotion Banner */}
            <TouchableOpacity style={styles.promotionBanner}>
              <View style={styles.promotionContent}>
                <Text style={styles.promotionTitle}>
                  Skills Development Platform
                </Text>
                <Text style={styles.promotionSubtitle}>
                  แพลตฟอร์มพัฒนาทักษะ รองรับระบบจัดการการเรียนการสอนออนไลน์
                  สำหรับ Upskilling & Reskilling แบบครบวงจร
                  โดยมหาวิทยาลัยสุโขทัยธรรมาธิราช
                </Text>
                <View style={styles.promotionButton}>
                  <Text style={styles.promotionButtonText}>
                    ค้นหาคอร์สเรียน
                  </Text>
                </View>
              </View>
            </TouchableOpacity>
          </>
        )}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#fafafa",
  },
  categorySection: {
    marginVertical: 16,
  },
  categoryContainer: {
    minHeight: 50, // Add minimum height for loading state
  },
  categoryList: {
    paddingHorizontal: 10,
  },
  categoryGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    justifyContent: "space-between",
    paddingHorizontal: 16,
    paddingVertical: 8,
  },
  categoryTab: {
    paddingHorizontal: 20,
    paddingVertical: 10,
    marginHorizontal: 4,
    marginVertical: 4,
    borderRadius: 20,
    backgroundColor: "#f1f1f1",
  },
  gridCategoryTab: {
    width: "31%",
    textAlign: "center",
    justifyContent: "center",
    alignItems: "center",
    marginBottom: 8,
  },
  selectedCategoryTab: {
    backgroundColor: "#2e7d32",
  },
  categoryText: {
    fontFamily: "Kanit-Medium",
    fontSize: 14,
    color: "#616161",
    textAlign: "center",
  },
  categoryCount: {
    fontSize: 12,
    color: "#757575",
  },
  selectedCategoryText: {
    color: "#fff",
  },
  categoryLoader: {
    marginLeft: 20,
  },
  sectionHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingHorizontal: 16,
    marginTop: 16,
    marginBottom: 8,
  },
  sectionTitle: {
    fontSize: 20,
    fontFamily: "Kanit-Medium",
    color: "#212121",
  },
  viewAllText: {
    fontSize: 14,
    fontFamily: "Kanit-Regular",
    color: "#2e7d32",
  },
  horizontalList: {
    paddingHorizontal: 10,
    paddingBottom: 16,
  },
  loader: {
    marginTop: 20,
    alignSelf: "center",
  },
  featureSection: {
    flexDirection: "row",
    justifyContent: "space-between",
    paddingHorizontal: 16,
    marginVertical: 24,
  },
  featureCard: {
    backgroundColor: "#fff",
    borderRadius: 12,
    padding: 16,
    width: "48%",
    alignItems: "center",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 2,
  },
  featureTitle: {
    fontFamily: "Kanit-Medium",
    fontSize: 16,
    color: "#212121",
    marginTop: 8,
    textAlign: "center",
  },
  featureText: {
    fontFamily: "Kanit-Regular",
    fontSize: 12,
    color: "#757575",
    marginTop: 4,
    textAlign: "center",
  },
  promotionBanner: {
    backgroundColor: "#e1f5fe",
    marginHorizontal: 16,
    marginBottom: 24,
    borderRadius: 12,
    overflow: "hidden",
  },
  promotionContent: {
    padding: 20,
  },
  promotionTitle: {
    fontFamily: "Kanit-Medium",
    fontSize: 18,
    color: "#0277bd",
    marginBottom: 4,
  },
  promotionSubtitle: {
    fontFamily: "Kanit-Regular",
    fontSize: 14,
    color: "#0277bd",
    marginBottom: 16,
  },
  promotionButton: {
    backgroundColor: "#0277bd",
    paddingVertical: 8,
    paddingHorizontal: 16,
    borderRadius: 20,
    alignSelf: "flex-start",
  },
  promotionButtonText: {
    color: "#fff",
    fontFamily: "Kanit-Medium",
    fontSize: 14,
  },
  noCourseContainer: {
    alignItems: "center",
    justifyContent: "center",
    padding: 40,
  },
  noCourseText: {
    fontFamily: "Kanit-Medium",
    fontSize: 16,
    color: "#757575",
    marginTop: 16,
    marginBottom: 16,
  },
  resetButton: {
    backgroundColor: "#2e7d32",
    paddingVertical: 8,
    paddingHorizontal: 20,
    borderRadius: 20,
  },
  resetButtonText: {
    fontFamily: "Kanit-Medium",
    fontSize: 14,
    color: "#fff",
  },
});
