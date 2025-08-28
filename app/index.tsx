import React, { useEffect } from "react";
import { NavigationContainer } from "@react-navigation/native";
import Layout from "./_layout";
import { View, ActivityIndicator } from "react-native";
import "react-native-gesture-handler";
import {
  useFonts,
  Kanit_400Regular,
  Kanit_700Bold,
} from "@expo-google-fonts/kanit";

export default function App() {
  const [fontsLoaded] = useFonts({
    Kanit_400Regular,
    Kanit_700Bold,
  });

  if (!fontsLoaded) {
    return <ActivityIndicator size="large" color="#2e7d32" />;
  }

  return (
    <NavigationContainer>
      <Layout />
    </NavigationContainer>
  );
}
