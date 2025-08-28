import React from "react";
import { View, Text, Image, StyleSheet, Dimensions, TouchableOpacity } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { LinearGradient } from "expo-linear-gradient";

const { width } = Dimensions.get("window");

interface CourseCardProps {
  image: { uri: string }; 
  title: string;
  instructor: string;
  description: string;
  category_name: string;
  price: string;
  comment_count: number;
  duration: string;
  average_rating: number;
}

export default function CourseCard({
  image,
  title,
  instructor,
  description,
  category_name,
  price,
  comment_count,
  duration,
  average_rating,
}: CourseCardProps) {
  // Generate stars based on rating
  const renderStars = () => {
    const stars = [];
    const fullStars = Math.floor(average_rating);
    const hasHalfStar = average_rating - fullStars >= 0.5;
    
    for (let i = 0; i < 5; i++) {
      if (i < fullStars) {
        stars.push(<Ionicons key={`star-${i}`} name="star" size={12} color="#FFD700" />);
      } else if (i === fullStars && hasHalfStar) {
        stars.push(<Ionicons key={`star-half-${i}`} name="star-half" size={12} color="#FFD700" />);
      } else {
        stars.push(<Ionicons key={`star-outline-${i}`} name="star-outline" size={12} color="#FFD700" />);
      }
    }
    
    return stars;
  };

  return (
    <View style={styles.card}>
      <View style={styles.imageContainer}>
        <Image
          source={{
            uri: image.uri,
            cache: "force-cache",
          }}
          style={styles.image}
          resizeMode="cover"
        />
        <LinearGradient
          colors={['transparent', 'rgba(0,0,0,0.7)']}
          style={styles.gradient}
        />
        <View style={[styles.priceBadge, { backgroundColor: price.includes("ฟรี") ? '#FF6B6B' : '#2e7d32' }]}>
          <Text style={styles.priceText}>{price}</Text>
        </View>
      </View>
      
      <View style={styles.content}>
        {/* Course category Chip */}
        <View style={styles.chip}>
          <Text style={styles.chipText}>{category_name}</Text>
        </View>

        {/* Title */}
        <Text numberOfLines={2} style={styles.title}>{title}</Text>

        {/* Instructor & Duration */}
        <View style={styles.statsContainer}>
          <View style={styles.statItem}>
            <Ionicons name="person" size={14} color="#666" />
            <Text numberOfLines={1} style={styles.statText}>{instructor}</Text>
          </View>
          
          <View style={styles.statItem}>
            <Ionicons name="time-outline" size={14} color="#666" />
            <Text style={styles.statText}>{duration} ชม.</Text>
          </View>
        </View>

        {/* Rating */}
        <View style={styles.ratingContainer}>
          <View style={styles.starsContainer}>
            {renderStars()}
          </View>
          <Text style={styles.reviewText}>
            ({comment_count})
          </Text>
        </View>
      </View>
      
      {/* Progress indicator (for enrolled courses) */}
      {/* Uncomment this to show progress for enrolled courses
      <View style={styles.progressContainer}>
        <View style={[styles.progressBar, { width: `${30}%` }]} />
        <Text style={styles.progressText}>30% Completed</Text>
      </View>
      */}
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: "#fff",
    borderRadius: 12,
    overflow: "hidden",
    marginRight: 16,
    width: width * 0.55,
    height: 260,
    elevation: 4,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    marginVertical: 8,
  },
  imageContainer: {
    position: 'relative',
    height: 120,
  },
  image: {
    width: "100%",
    height: "100%",
  },
  gradient: {
    position: 'absolute',
    left: 0,
    right: 0,
    bottom: 0,
    height: 40,
  },
  priceBadge: {
    position: 'absolute',
    top: 10,
    right: 10,
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 20,
  },
  priceText: {
    color: '#fff',
    fontWeight: 'bold',
    fontSize: 12,
  },
  content: {
    flex: 1,
    padding: 12,
  },
  chip: {
    backgroundColor: 'rgba(46, 125, 50, 0.1)',
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 6,
    alignSelf: "flex-start",
    marginBottom: 8,
  },
  chipText: {
    color: "#2e7d32",
    fontSize: 10,
    fontWeight: "600",
  },
  title: {
    fontSize: 14,
    fontWeight: "700",
    color: "#333",
    marginBottom: 8,
    lineHeight: 20,
  },
  statsContainer: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginBottom: 8,
  },
  statItem: {
    flexDirection: "row",
    alignItems: "center",
    maxWidth: '48%',
  },
  statText: {
    fontSize: 12,
    color: "#666",
    marginLeft: 4,
  },
  ratingContainer: {
    flexDirection: "row",
    alignItems: "center",
  },
  starsContainer: {
    flexDirection: "row",
    marginRight: 4,
  },
  reviewText: {
    fontSize: 12,
    color: "#666",
  },
  progressContainer: {
    padding: 12,
    paddingTop: 4,
    borderTopWidth: 1,
    borderTopColor: '#f0f0f0',
  },
  progressBar: {
    height: 4,
    backgroundColor: '#2e7d32',
    borderRadius: 2,
    marginBottom: 4,
  },
  progressText: {
    fontSize: 10,
    color: '#666',
  }
});