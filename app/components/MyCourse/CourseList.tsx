import React from "react";
import { View, Text, StyleSheet, FlatList,TouchableOpacity } from "react-native";
import CustomCourseCard from "./CustomCourseCard";
import { useNavigation } from "@react-navigation/native";

interface CourseListProps {
  courses: any[];
  status: string;
}

export default function CourseList({ courses, status }: CourseListProps) {
  // console.log('in course list',courses);
  if (courses.length === 0) {
    return (
      <View style={styles.noCoursesContainer}>
        <Text style={styles.noCoursesText}>ไม่มีคอร์สในหมวดหมู่นี้</Text>
      </View>
    );
  }
  const navigation = useNavigation();

  return (
    <FlatList
      data={courses}
      keyExtractor={(item) => item.ID.toString()}
      renderItem={({ item }) => (
        <TouchableOpacity
          onPress={
            () =>
              /*@ts-ignore*/
              navigation.navigate("CourseDetail", { courseId: item.ID }) // ✅ Pass only ID
          }
          activeOpacity={0.7} // Slight opacity effect on press
        >
          <CustomCourseCard
            image={{ uri: item.image?.uri }}
            videoUrl={item.videoUrl}
            title={item.title}
            instructor={item.instructor}
            duration={item.duration}
            status={item.status}
          />
        </TouchableOpacity>
      )}
      horizontal
      showsHorizontalScrollIndicator={false}
      contentContainerStyle={styles.horizontalList}
    />
  );
}

const styles = StyleSheet.create({
  horizontalList: {
    paddingHorizontal: 10,
  },
  noCoursesContainer: {
    alignItems: "center",
    justifyContent: "center",
    paddingVertical: 20,
  },
  noCoursesText: {
    color: "#555",
    fontSize: 16,
  },
});
