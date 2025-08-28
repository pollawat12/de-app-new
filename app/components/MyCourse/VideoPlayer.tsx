import React from 'react';
import { View, StyleSheet, Dimensions } from 'react-native';
import { Video } from 'expo-av';
import WebView from 'react-native-webview';

interface VideoPlayerProps {
  source: string;
  style?: any;
}

// Function to check if URL is a YouTube link
const isYouTubeLink = (url: string): boolean => {
  return /youtu\.?be/.test(url);
};

// Function to extract YouTube video ID
const getYouTubeVideoId = (url: string): string | null => {
  const regExp = /^.*(youtu.be\/|v\/|u\/\w\/|embed\/|watch\?v=|&v=)([^#&?]*).*/;
  const match = url.match(regExp);

  return (match && match[2].length === 11) ? match[2] : null;
};

// Function to create YouTube embed URL
const getYouTubeEmbedUrl = (videoId: string): string => {
  return `https://www.youtube.com/embed/${videoId}?playsinline=1&autoplay=1&rel=0`;
};

const VideoPlayer: React.FC<VideoPlayerProps> = ({ source, style }) => {
  // Check if the source is a YouTube link
  if (typeof source === 'string' && isYouTubeLink(source)) {
    const videoId = getYouTubeVideoId(source);
    
    if (videoId) {
      const embedUrl = getYouTubeEmbedUrl(videoId);
      
      return (
        <WebView
          style={[styles.webview, style]}
          source={{ uri: embedUrl }}
          allowsFullscreenVideo
          allowsInlineMediaPlayback
          mediaPlaybackRequiresUserAction={false}
          javaScriptEnabled={true}
        />
      );
    }
  }
  
  // If not YouTube, use regular Video component
  return (
    <Video
      source={{ uri: source }}
      style={[styles.video, style]}
      useNativeControls
      //@ts-ignore
      resizeMode="contain"
      isLooping={false}
    />
  );
};

const styles = StyleSheet.create({
  video: {
    width: '100%',
    height: '100%',
    backgroundColor: '#000',
  },
  webview: {
    width: '100%',
    height: '100%',
    backgroundColor: '#000',
  },
});

export default VideoPlayer;