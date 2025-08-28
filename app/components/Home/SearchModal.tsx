// SearchModal.tsx
import React, { useState } from 'react';
import { 
  View, 
  Text, 
  StyleSheet, 
  Modal, 
  TextInput, 
  TouchableOpacity, 
  FlatList, 
  ActivityIndicator,
  TouchableWithoutFeedback,
  Keyboard 
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import CustomMyCourseCard from '../MyCourse/CustomCourseCard'; // Import your card component
import { searchCourses } from '../../api/courseApi'; // We'll create this API service
import { useNavigation } from "@react-navigation/native";

// Define the course type based on your API response
interface Course {
  ID: number;
  post_title: string;
  first_name: string;
  last_name: string;
  thumbnail_url: string;
  duration_hours: number;
  featured_video_url: string;
  post_status: string;
}

interface SearchModalProps {
  visible: boolean;
  onClose: () => void;
}

const SearchModal: React.FC<SearchModalProps> = ({ visible, onClose }) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [courses, setCourses] = useState<Course[]>([]);
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState('');
  const navigation = useNavigation();

  // Handle search submission
  const handleSearch = async () => {
    if (searchQuery.trim() === '') {
      setMessage('Please enter a search term');
      setCourses([]);
      return;
    }
    
    try {
      setLoading(true);
      setMessage('');
      
      // Call the API to search courses
      const results = await searchCourses({ 
        keyword: searchQuery,
        limit: 20
      });
      
      // Remove duplicates based on ID
      const uniqueResults = Array.isArray(results) 
        ? [...new Map(results.map(item => [item.ID, item])).values()]
        : [];
      
      setCourses(uniqueResults);
      if (uniqueResults.length === 0) {
        setMessage('No courses found. Try different keywords.');
      }
    } catch (error) {
      console.error('Search error:', error);
      setMessage('Failed to search courses. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  // Clear search
  const clearSearch = () => {
    setSearchQuery('');
    setCourses([]);
    setMessage('');
  };

  const getFullImageUrl = (url: string) => {
    if (!url) return '';
    // If it already starts with http/https, return as is
    if (url.startsWith('http')) return url;
    // Add the base domain to the path
    return `https://virtualclassroom.stou.ac.th${url}`;
  };

  // Render each course item
  const renderCourseItem = ({ item }: { item: Course }) => {
    return (
       <TouchableOpacity
                onPress={
                  () =>
                    /*@ts-ignore*/
                    navigation.navigate("CourseDetail", { courseId: item.ID }) // ✅ Pass only ID
                }
                activeOpacity={0.7} // Slight opacity effect on press
              >
      <CustomMyCourseCard
      image={{ uri: getFullImageUrl(item.thumbnail_url) }}
      title={item.post_title}
      instructor={`${item.first_name} ${item.last_name}`.trim()}
      duration={item.duration_hours}
      status={item.post_status}
      videoUrl={item.featured_video_url}
    />
    </TouchableOpacity>
    );
  };

  
  return (
    <Modal
      visible={visible}
      animationType="slide"
      transparent={true}
      onRequestClose={onClose}
    >
      <TouchableWithoutFeedback onPress={Keyboard.dismiss}>
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            {/* Search Header */}
            <View style={styles.searchHeader}>
              <TouchableOpacity onPress={onClose} style={styles.backButton}>
                <Ionicons name="arrow-back" size={24} color="black" />
              </TouchableOpacity>
              
              <View style={styles.searchInputContainer}>
                <TextInput
                  style={styles.searchInput}
                  placeholder="Search for courses..."
                  value={searchQuery}
                  onChangeText={setSearchQuery}
                  onSubmitEditing={handleSearch}
                  autoFocus={true}
                  returnKeyType="search"
                />
                {searchQuery !== '' && (
                  <TouchableOpacity onPress={clearSearch} style={styles.clearButton}>
                    <Ionicons name="close-circle" size={18} color="gray" />
                  </TouchableOpacity>
                )}
              </View>
              
              <TouchableOpacity onPress={handleSearch} style={styles.searchButton}>
                <Ionicons name="search" size={24} color="black" />
              </TouchableOpacity>
            </View>
            
            {/* Search Results */}
            {loading ? (
              <View style={styles.centered}>
                <ActivityIndicator size="large" color="#0066cc" />
                <Text style={styles.loadingText}>Searching courses...</Text>
              </View>
            ) : message ? (
              <View style={styles.centered}>
                <Text style={styles.messageText}>{message}</Text>
              </View>
            ) : (
              <FlatList
                data={courses}
                renderItem={renderCourseItem}
                keyExtractor={(item, index) => `course-${item.ID}-${index}`}
                contentContainerStyle={styles.courseList}
                showsVerticalScrollIndicator={false}
                numColumns={2}
                columnWrapperStyle={styles.columnWrapper}
                ListEmptyComponent={
                  searchQuery !== '' ? null : (
                    <View style={styles.centered}>
                      <Ionicons name="search-outline" size={64} color="#dddddd" />
                      <Text style={styles.emptyText}>
                        Enter keywords to search for courses
                      </Text>
                    </View>
                  )
                }
              />
            )}
          </View>
        </View>
      </TouchableWithoutFeedback>
    </Modal>
  );
};

const styles = StyleSheet.create({
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
  },
  modalContent: {
    flex: 1,
    backgroundColor: 'white',
    marginTop: 20,
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
  },
  searchHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 15,
    borderBottomWidth: 1,
    borderBottomColor: '#eeeeee',
  },
  backButton: {
    padding: 8,
  },
  searchInputContainer: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#f5f5f5',
    borderRadius: 20,
    paddingHorizontal: 15,
    marginHorizontal: 10,
  },
  searchInput: {
    flex: 1,
    height: 40,
    fontSize: 16,
  },
  clearButton: {
    padding: 5,
  },
  searchButton: {
    padding: 8,
  },
  courseList: {
    padding: 10,
  },
  columnWrapper: {
    justifyContent: 'space-between',
    marginBottom: 5,
  },
  centered: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },
  loadingText: {
    marginTop: 10,
    fontSize: 16,
    color: '#666666',
  },
  messageText: {
    fontSize: 16,
    color: '#666666',
    textAlign: 'center',
  },
  emptyText: {
    marginTop: 10,
    fontSize: 16,
    color: '#999999',
    textAlign: 'center',
  },
});

export default SearchModal;