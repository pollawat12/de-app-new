import { RouteProp } from "@react-navigation/native";
import { StackNavigationProp } from "@react-navigation/stack";

// ✅ Define navigation stack parameters
export type RootStackParamList = {
  HomeScreen: undefined;
  MainApp: undefined; // ✅ Ensure this exists!
  CourseDetail: { courseId: string };
  Login: undefined;
};

// ✅ Define props for CourseDetailScreen
export type CourseDetailRouteProp = RouteProp<RootStackParamList, "CourseDetail">;
export type CourseDetailNavigationProp = StackNavigationProp<RootStackParamList, "CourseDetail">;

export interface CourseDetailProps {
  route: CourseDetailRouteProp;
  navigation: CourseDetailNavigationProp;
}

