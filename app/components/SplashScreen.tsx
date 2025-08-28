import React, { useEffect } from "react";
import { View, StyleSheet, Platform } from "react-native";
import LottieView from "lottie-react-native";
import * as SplashScreen from "expo-splash-screen";

type SplashScreenLoadingProps = {
  onFinish: () => void;
};

export default function SplashScreenLoading({
  onFinish,
}: SplashScreenLoadingProps) {
  useEffect(() => {
    const prepare = async () => {
      try {
        await SplashScreen.preventAutoHideAsync();
      } catch (e) {
        console.warn(e);
      } finally {
        SplashScreen.hideAsync();
      }
    };

    prepare();

    const timer = setTimeout(() => {
      onFinish();
    }, 2000);

    return () => clearTimeout(timer);
  }, [onFinish]);

return (
    <View style={styles.container}>
        <LottieView
            source={require("../../assets/animations/loader.json")}
            autoPlay
            loop
            style={styles.animation}
        />
    </View>
);
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    backgroundColor: "#006c45",
  },
  animation: {
    width: Platform.OS === "ios" ? "100%" : "70%", 
    height: Platform.OS === "ios" ? "100%" : "70%", 
  },
});
