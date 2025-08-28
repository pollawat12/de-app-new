import React from "react";
import { View, StyleSheet, Text } from "react-native";
import { WebView } from "react-native-webview";

// In EbookLesson.tsx
export default function EbookLesson({ lesson = null }: { lesson?: any }) {
  console.log("EbookLesson received:", lesson);
  
  // Check if lesson exists
  if (!lesson) {
    return <View style={styles.errorContainer}><Text>ไม่สามารถโหลดเนื้อหา Ebook - ไม่พบข้อมูลบทเรียน</Text></View>;
  }
  
  // Check if description exists
  if (!lesson.description) {
    return <View style={styles.errorContainer}><Text>ไม่สามารถโหลดเนื้อหา Ebook - ไม่พบคำอธิบายบทเรียน</Text></View>;
  }
  
  console.log("Lesson description:", lesson.description);
  
  const iframeRegex = /<iframe.*?src=["'](.*?)["'].*?>/;
  const match = lesson.description.match(iframeRegex);
  const iframeSrc = match ? match[1] : null;
  
  console.log("Extracted iframe source:", iframeSrc);

  if (!iframeSrc) {
    return <View style={styles.errorContainer}><Text>ไม่สามารถโหลดเนื้อหา Ebook - ไม่พบ iframe</Text></View>;
  }

  return (
    <View style={styles.container}>
      <WebView
        source={{ uri: iframeSrc }}
        style={{ flex: 1 }}
        allowsFullscreenVideo
        javaScriptEnabled
        domStorageEnabled
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, height: 400, marginVertical: 10 },
  errorContainer: { padding: 10, alignItems: "center" },
});