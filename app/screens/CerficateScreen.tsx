import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  FlatList,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  ActivityIndicator,
  SafeAreaView,
  Alert,
  Platform,
} from 'react-native';
import axios from 'axios';
import { Feather } from '@expo/vector-icons';
import * as WebBrowser from 'expo-web-browser';
import Constants from "expo-constants";
import AsyncStorage from "@react-native-async-storage/async-storage";

// Define types
interface Author {
  id: number;
  display_name: string;
  avatar_url: string | null;
}

interface Category {
  id: number;
  name: string;
}

interface Course {
  id: number;
  name: string;
  slug: string;
  permalink: string;
  preview_permalink: string;
  status: string;
  author: Author;
  date_created: string;
  date_modified: string;
  price: number;
  price_label: string;
  regular_price: number;
  sale_price: number | null;
  price_type: string;
  average_rating: number;
  review_count: number;
  categories: Category[];
  difficulty: string[];
  started_at: string;
  featured: boolean;
}

interface Certificate {
  id: number;
  download_url: string;
  view_url: string;
  course: Course;
}

interface User {
  ID: number;
  // Add other user properties as needed
}

const API_URL = Constants.expoConfig?.extra?.API_URL || "";
const Token = Constants.expoConfig?.extra?.Jwt_Token || "";

const CertificateListScreen: React.FC = () => {
  const [certificates, setCertificates] = useState<Certificate[]>([]);
  const [filteredCertificates, setFilteredCertificates] = useState<Certificate[]>([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [downloading, setDownloading] = useState<number | null>(null);
  const [userId, setUserId] = useState<number | null>(null);

  // First useEffect to load user data
  useEffect(() => {
    const fetchUserData = async () => {
      try {
        const userData = await AsyncStorage.getItem("user");
        
        if (userData) {
          const parsedUser: User = JSON.parse(userData);
          console.log("User ID from storage:", parsedUser.ID);
          setUserId(parsedUser.ID);
        } else {
          console.log("No user data found in AsyncStorage");
          setError("User information not found. Please log in again.");
        }
      } catch (error) {
        console.error("Error fetching user data:", error);
        setError("Failed to retrieve user information.");
      }
    };

    fetchUserData();
  }, []);

  // Second useEffect that depends on userId being set
  useEffect(() => {
    // Only fetch certificates when userId is available
    if (userId) {
      fetchCertificates();
    }
  }, [userId]);

  useEffect(() => {
    filterCertificates();
  }, [searchQuery, certificates]);

  const fetchCertificates = async () => {
    if (!userId) {
      console.log("Cannot fetch certificates: userId is not set");
      return;
    }
    
    try {
      setLoading(true);
      console.log(`Fetching certificates from: ${API_URL}/courses/user-certificates/${userId}`);

      const response = await axios.get(`${API_URL}/courses/user-certificates/${userId}`,
        {
          headers: {
            Authorization: `${Token}`,
          },
        }
      );
      
      console.log("Certificates fetched successfully:", response);
      setCertificates(response.data);
      setFilteredCertificates(response.data);
      setError(null);
    } catch (err) {
      console.error('Error fetching certificates:', err);
      setError('Failed to load certificates. Please try again later.');
    } finally {
      setLoading(false);
    }
  };

  const filterCertificates = () => {
    if (!searchQuery.trim()) {
      setFilteredCertificates(certificates);
      return;
    }

    const filtered = certificates.filter((cert) =>
      cert.course.name.toLowerCase().includes(searchQuery.toLowerCase())
    );
    setFilteredCertificates(filtered);
  };

  const handleViewCertificate = async (url: string) => {
    try {
      console.log(`Opening certificate preview at: ${url}`);
      
      // Open in the in-app browser with additional options for better UX
      await WebBrowser.openBrowserAsync(url, {
        toolbarColor: '#4A6FA5',
        enableBarCollapsing: true,
        showTitle: true,
      });
    } catch (error) {
      console.error('Error opening certificate:', error);
      Alert.alert('Error', 'Could not open the certificate. Please try again.');
    }
  };

  const handleDownloadCertificate = async (url: string) => {
    try {
      // Open the download URL in the in-app browser
      console.log(`Opening certificate download URL: ${url}`);
      
      await WebBrowser.openBrowserAsync(url, {
        toolbarColor: '#4CAF50',
        enableBarCollapsing: true,
        showTitle: true,
      });
    } catch (error) {
      console.error('Error opening certificate download URL:', error);
      Alert.alert('Error', 'Could not open the certificate download page. Please try again.');
    }
  };

  const getStatusColor = (status: string) => {
    switch (status.toLowerCase()) {
      case 'completed':
        return '#4CAF50';
      case 'in progress':
        return '#FF9800';
      default:
        return '#4A6FA5';
    }
  };

  const renderCertificateItem = ({ item }: { item: Certificate }) => {
    const formattedDate = new Date(item.course.date_modified).toLocaleDateString();
    const statusColor = getStatusColor(item.course.status);
    
    return (
      <View style={styles.certificateItem}>
        <View style={styles.certificateHeader}>
          <View style={styles.certificateNameContainer}>
            <Feather name="award" size={20} color="#4A6FA5" style={styles.certificateIcon} />
            <Text style={styles.courseName} numberOfLines={2}>{item.course.name}</Text>
          </View>
          <View style={[styles.statusBadge, { backgroundColor: statusColor }]}>
            <Text style={styles.statusText}>{item.course.status}</Text>
          </View>
        </View>
        
        <View style={styles.certificateBody}>
          <View style={styles.infoRow}>
            <Feather name="calendar" size={16} color="#666" />
            <Text style={styles.infoText}>Completed: {formattedDate}</Text>
          </View>
          
          {item.course.categories && item.course.categories.length > 0 && (
            <View style={styles.infoRow}>
              <Feather name="folder" size={16} color="#666" />
              <Text style={styles.infoText}>{item.course.categories[0].name}</Text>
            </View>
          )}
        </View>
        
        <View style={styles.actionsContainer}>
          <TouchableOpacity
            style={[styles.actionButton, styles.viewButton]}
            onPress={() => handleViewCertificate(item.view_url)}
          >
            <Feather name="eye" size={18} color="#fff" />
            <Text style={styles.actionText}>View</Text>
          </TouchableOpacity>
          
          <TouchableOpacity
            style={[styles.actionButton, styles.downloadButton]}
            onPress={() => handleDownloadCertificate(item.download_url)}
            disabled={downloading === item.id}
          >
            {downloading === item.id ? (
              <ActivityIndicator size="small" color="#fff" />
            ) : (
              <>
                <Feather name="download" size={18} color="#fff" />
                <Text style={styles.actionText}>Download</Text>
              </>
            )}
          </TouchableOpacity>
        </View>
      </View>
    );
  };

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.headerTitle}>ใบประกาศนียบัตร</Text>
      </View>

      <View style={styles.searchContainer}>
        <Feather name="search" size={20} color="#666" style={styles.searchIcon} />
        <TextInput
          style={styles.searchInput}
          placeholder="ค้นหา ใบประกาศนียบัตร..."
          value={searchQuery}
          onChangeText={setSearchQuery}
          placeholderTextColor="#999"
        />
        {searchQuery.length > 0 && (
          <TouchableOpacity onPress={() => setSearchQuery('')}>
            <Feather name="x" size={20} color="#666" />
          </TouchableOpacity>
        )}
      </View>

      {userId === null ? (
        <View style={styles.loaderContainer}>
          <ActivityIndicator size="large" color="#4A6FA5" />
          <Text style={styles.loaderText}>Loading user data...</Text>
        </View>
      ) : loading ? (
        <View style={styles.loaderContainer}>
          <ActivityIndicator size="large" color="#4A6FA5" />
          <Text style={styles.loaderText}>Loading certificates...</Text>
        </View>
      ) : error ? (
        <View style={styles.errorContainer}>
          <Feather name="alert-circle" size={50} color="#ff6b6b" />
          <Text style={styles.errorText}>{error}</Text>
          <TouchableOpacity style={styles.retryButton} onPress={fetchCertificates}>
            <Text style={styles.retryButtonText}>Retry</Text>
          </TouchableOpacity>
        </View>
      ) : filteredCertificates.length === 0 ? (
        <View style={styles.emptyContainer}>
          <Feather name="award" size={60} color="#E0E0E0" />
          <Text style={styles.emptyText}>
            {searchQuery.length > 0
              ? `No certificates found for "${searchQuery}"`
              : 'ยังไม่มีใบประกาศนียบัตร'}
          </Text>
          <Text style={styles.emptySubText}>
            ประกาศนียบัตรที่คุณได้รับจากการเรียนรู้ในแต่ละคอร์สจะปรากฏที่นี่
          </Text>
        </View>
      ) : (
        <FlatList
          data={filteredCertificates}
          renderItem={renderCertificateItem}
          keyExtractor={(item) => item.id.toString()}
          contentContainerStyle={styles.listContainer}
          showsVerticalScrollIndicator={false}
        />
      )}
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F8F9FA',
  },
  header: {
    paddingVertical: 16,
    paddingHorizontal: 20,
    backgroundColor: '#fff',
    borderBottomWidth: 1,
    borderBottomColor: '#E7E9ED',
  },
  headerTitle: {
    fontSize: 22,
    fontWeight: 'bold',
    color: '#2E3A59',
  },
  searchContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#fff',
    marginHorizontal: 16,
    marginVertical: 12,
    paddingHorizontal: 12,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#E7E9ED',
    height: 50,
  },
  searchIcon: {
    marginRight: 8,
  },
  searchInput: {
    flex: 1,
    height: 46,
    fontSize: 16,
    color: '#333',
  },
  listContainer: {
    padding: 16,
    paddingBottom: 32,
  },
  certificateItem: {
    backgroundColor: '#fff',
    borderRadius: 12,
    marginBottom: 16,
    overflow: 'hidden',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 4,
    elevation: 2,
    padding: 16,
  },
  certificateHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 12,
  },
  certificateNameContainer: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    flex: 1,
    marginRight: 8,
  },
  certificateIcon: {
    marginRight: 8,
    marginTop: 2,
  },
  courseName: {
    fontSize: 17,
    fontWeight: 'bold',
    color: '#2E3A59',
    flex: 1,
  },
  statusBadge: {
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 12,
    minWidth: 80,
    alignItems: 'center',
  },
  statusText: {
    fontSize: 12,
    color: '#fff',
    fontWeight: '600',
    textTransform: 'capitalize',
  },
  certificateBody: {
    marginBottom: 16,
  },
  infoRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 8,
  },
  infoText: {
    fontSize: 14,
    color: '#666',
    marginLeft: 8,
  },
  actionsContainer: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
    marginTop: 4,
  },
  actionButton: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 8,
    paddingHorizontal: 16,
    borderRadius: 8,
    marginLeft: 10,
  },
  viewButton: {
    backgroundColor: '#4A6FA5',
  },
  downloadButton: {
    backgroundColor: '#4CAF50',
  },
  actionText: {
    color: '#fff',
    fontSize: 14,
    fontWeight: '600',
    marginLeft: 6,
  },
  loaderContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  loaderText: {
    marginTop: 16,
    fontSize: 16,
    color: '#666',
  },
  errorContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },
  errorText: {
    fontSize: 16,
    color: '#666',
    textAlign: 'center',
    marginTop: 16,
    marginBottom: 24,
  },
  retryButton: {
    backgroundColor: '#4A6FA5',
    paddingVertical: 12,
    paddingHorizontal: 24,
    borderRadius: 8,
  },
  retryButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '600',
  },
  emptyContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },
  emptyText: {
    fontSize: 18,
    color: '#666',
    textAlign: 'center',
    marginTop: 16,
    fontWeight: '600',
  },
  emptySubText: {
    fontSize: 14,
    color: '#999',
    textAlign: 'center',
    marginTop: 8,
  },
});

export default CertificateListScreen;