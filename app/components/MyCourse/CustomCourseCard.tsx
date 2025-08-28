import React, { useState } from "react";
import {
  View,
  Text,
  Image,
  StyleSheet,
  Dimensions,
  TouchableOpacity,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { WebView } from "react-native-webview";
const banner = require("../../../assets/banner.png");

const { width } = Dimensions.get("window");

interface CustomMyCourseCardProps {
  image?: { uri: string };
  title: string;
  instructor: string;
  duration: number;
  status: string;
  videoUrl?: string;
}

// ✅ Function to extract YouTube Video ID
const getYouTubeVideoId = (url: string) => {
  const regex =
    /(?:youtube\.com\/(?:[^\/]+\/.+\/|(?:v|e(?:mbed)?)\/|.*[?&]v=)|youtu\.be\/)([^"&?\/\s]{11})/;
  const match = url.match(regex);
  return match ? match[1] : null;
};

export default function CustomMyCourseCard({
  image,
  title,
  instructor,
  duration,
  status,
  videoUrl,
}: CustomMyCourseCardProps) {
  const [isPlaying, setIsPlaying] = useState(false);

  // ✅ Get YouTube Video ID
  const videoId = videoUrl ? getYouTubeVideoId(videoUrl) : null;
  const videoSrc = videoId
    ? `https://www.youtube.com/embed/${videoId}?autoplay=1&controls=1`
    : null;
  const thumbnail = videoId
    ? `https://img.youtube.com/vi/${videoId}/hqdefault.jpg`
    : null;

  return (
    <View style={styles.card}>
      {/* ✅ Display Video if playing, otherwise show Thumbnail or Image */}
      {isPlaying && videoSrc ? (
        <WebView
          source={{ uri: videoSrc }}
          style={styles.media}
          javaScriptEnabled={true}
          domStorageEnabled={true}
          startInLoadingState={true}
        />
      ) : thumbnail ? (
        <TouchableOpacity onPress={() => setIsPlaying(true)}>
          <Image
            source={{ uri: thumbnail }}
            style={styles.media}
            resizeMode="cover"
          />
          <Ionicons
            name="play-circle"
            size={40}
            color="white"
            style={styles.playIcon}
          />
        </TouchableOpacity>
      ) : image?.uri ? (
        <Image
          source={{
            uri: image.uri,
            cache: "force-cache",
          }}
          style={styles.media}
          resizeMode="cover"
        />
      ) : (
        <Image source={banner} style={styles.media} resizeMode="cover" />
      )}

      <View style={styles.content}>
        <Text style={styles.title} numberOfLines={2}>
          {title}
        </Text>
        <View style={styles.instructorContainer}>
          <Ionicons name="school" size={14} color="#555" />
          <Text style={styles.instructor}>{instructor}</Text>
        </View>
        <View style={styles.instructorContainer}>
          <Ionicons name="time-outline" size={14} color="#555" />
          <Text style={styles.instructor}>{duration} ชั่วโมง</Text>
        </View>
        <View style={styles.statusContainer}>
          <Ionicons
            name={
              status === "completed"
                ? "checkmark-circle"
                : status === "progress"
                ? "ellipse"
                : "time-outline"
            }
            size={14}
            color={
              status === "completed"
                ? "#2e7d32"
                : status === "progress"
                ? "#ffa726"
                : "#757575"
            }
          />
          <Text style={styles.status}>{status}</Text>
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: "#fff",
    borderRadius: 10,
    marginHorizontal: 10,
    overflow: "hidden",
    marginBottom: 10,
    width: width * 0.85, // ✅ Reduced width
    elevation: 2,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.2,
    shadowRadius: 2,
  },
  media: {
    width: "100%",
    height: width * 0.4, // ✅ Reduced height for video/image
    borderTopLeftRadius: 10,
    borderTopRightRadius: 10,
  },
  playIcon: {
    position: "absolute",
    top: "35%",
    left: "35%",
    opacity: 0.8,
  },
  content: {
    flex: 1,
    padding: 8, // ✅ Reduced padding
    justifyContent: "flex-start",
  },
  title: {
    fontSize: 14, // ✅ Reduced font size
    fontWeight: "bold",
    color: "#333",
    marginBottom: 3,
  },
  instructorContainer: {
    flexDirection: "row",
    alignItems: "center",
    marginTop: 2,
  },
  instructor: {
    fontSize: 12, // ✅ Reduced font size
    color: "#555",
    marginLeft: 5,
  },
  statusContainer: {
    flexDirection: "row",
    alignItems: "center",
    marginTop: 6,
  },
  status: {
    fontSize: 12, // ✅ Reduced font size
    fontWeight: "bold",
    color: "#2e7d32",
    marginLeft: 5,
  },
});