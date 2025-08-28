import React, { useEffect } from "react";
import { createBottomTabNavigator } from "@react-navigation/bottom-tabs";
import { createStackNavigator } from "@react-navigation/stack";
import HomeScreen from "./screens/HomeScreen";
import CourseDetailScreen from "./screens/CourseDetailScreen";
import MyCoursesScreen from "./screens/MyCoursesScreen";
import ProfileScreen from "./screens/ProfileScreen";
import LoginScreen from "./screens/LoginScreen";
import RegisterScreen from "./screens/RegisterScreen";
import { Ionicons } from "@expo/vector-icons";
import DashboardScreen from "./screens/DashboardScreen";
import CertificateListScreen from "./screens/CerficateScreen";
import AllCoursesScreen from "./screens/AllCoursesScreen";
import { AuthProvider, useAuth } from "./contexts/AuthContext";
import { requestTrackingPermissionsAsync } from "expo-tracking-transparency";
import SubjectRegistrationScreen from "./screens/RegisteredSubjects";

type RootStackParamList = {
  MainApp: undefined;
  CourseDetail: { courseId: string };
  AllCourses: { type: string };
};

const Stack = createStackNavigator<RootStackParamList>();
const Tab = createBottomTabNavigator();
const AuthStack = createStackNavigator();

// Auth Stack Navigator for Login and Register screens
function AuthStackNavigator() {
  return (
    <AuthStack.Navigator
      initialRouteName="Login"
      screenOptions={{
        headerShown: false,
      }}
    >
      <AuthStack.Screen name="Login" component={LoginScreen} />
      <AuthStack.Screen name="Register" component={RegisterScreen} />
    </AuthStack.Navigator>
  );
}

// Main App Navigator with bottom tabs
function MainApp() {
  const { isAuthenticated } = useAuth();

  return (
    <Tab.Navigator
      screenOptions={({ route }) => ({
        tabBarIcon: ({ focused, color, size }) => {
          let iconName: string = "";

          if (route.name === "Home") {
            iconName = focused ? "home" : "home-outline";
          } else if (route.name === "คอร์สเรียนของฉัน") {
            iconName = focused ? "book" : "book-outline";
          } else if (route.name === "แดชบอร์ด") {
            iconName = focused ? "grid" : "grid-outline";
          } else if (route.name === "ใบประกาศนียบัตร") {
            iconName = focused ? "ribbon" : "ribbon-outline";
          } else if (route.name === "โปรไฟล์") {
            iconName = focused ? "person" : "person-outline";
          } else if (route.name === "วิชา") {
            iconName = focused ? "cube" : "checkmark-outline";
          } else if (route.name === "เข้าสู่ระบบ") {
            iconName = focused ? "log-in" : "log-in-outline";
          }

          return <Ionicons name={iconName as any} size={size} color={color} />;
        },
        tabBarActiveTintColor: "#2e7d32",
        tabBarInactiveTintColor: "gray",
        headerShown: false,
      })}
    >
      <Tab.Screen name="Home" component={HomeScreen} />
      {isAuthenticated ? (
        <>
          <Tab.Screen name="คอร์สเรียนของฉัน" component={MyCoursesScreen} />
          <Tab.Screen name="แดชบอร์ด" component={DashboardScreen} />
          <Tab.Screen
            name="ใบประกาศนียบัตร"
            component={CertificateListScreen}
          />
                    <Tab.Screen name="วิชา" component={SubjectRegistrationScreen} />

          <Tab.Screen name="โปรไฟล์" component={ProfileScreen} />
        </>
      ) : (
        <Tab.Screen name="เข้าสู่ระบบ" component={AuthStackNavigator} />
      )}
    </Tab.Navigator>
  );
}

// Stack Navigator for screens that need to be accessible from anywhere
function RootStack() {
  return (
    <Stack.Navigator screenOptions={{ headerShown: false }}>
      <Stack.Screen name="MainApp" component={MainApp} />
      <Stack.Screen name="CourseDetail" component={CourseDetailScreen} />
      <Stack.Screen
        name="AllCourses"
        component={AllCoursesScreen as React.ComponentType<any>}
      />
    </Stack.Navigator>
  );
}

const delay = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

export default function Layout() {
  useEffect(() => {
    (async () => {
      await delay(1000);
      const { status } = await requestTrackingPermissionsAsync();
      if (status === "granted") {
        console.log("User is tracking now.");
      } else {
        console.log("Tracking permission not granted.");
      }
    })();
  }, []);

  return (
    <AuthProvider>
      <RootStack />
    </AuthProvider>
  );
}
