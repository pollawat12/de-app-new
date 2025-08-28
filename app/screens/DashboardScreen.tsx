import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  SafeAreaView,
  StatusBar,
  ScrollView,
  TouchableOpacity,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import UserReports from '../components/Profile/UserReports';

import { NavigationProp } from '@react-navigation/native';

interface DashboardScreenProps {
  navigation: NavigationProp<any>;
}

const DashboardScreen = ({ navigation }: DashboardScreenProps) => {
  // Function to handle navigation to course list
  const navigateToCourses = () => {
    navigation.navigate('คอร์สเรียนของฉัน');
  };

  // Function to handle navigation to user profile
  const navigateToProfile = () => {
    navigation.navigate('โปรไฟล์');
  };

  const navigateToHome = () => {
    navigation.navigate('Home');
  };

  return (
    <SafeAreaView style={styles.safeArea}>
      <StatusBar backgroundColor="#006C45" barStyle="light-content" />
      
      {/* Header */}
      <View style={styles.header}>
        <Text style={styles.headerTitle}>แดชบอร์ด</Text>
        <TouchableOpacity onPress={navigateToProfile} style={styles.profileButton}>
          <Ionicons name="person-circle-outline" size={28} color="white" />
        </TouchableOpacity>
      </View>
      
      {/* Quick Actions */}
      <View style={styles.quickActions}>
        <TouchableOpacity style={styles.actionButton} onPress={navigateToCourses}>
          <View style={[styles.actionIcon, { backgroundColor: '#2196F3' }]}>
            <Ionicons name="book-outline" size={24} color="white" />
          </View>
          <Text style={styles.actionText}>คอร์สเรียนของฉัน</Text>
        </TouchableOpacity>
        
        <TouchableOpacity style={styles.actionButton} onPress={navigateToHome}>
          <View style={[styles.actionIcon, { backgroundColor: '#FF9800' }]}>
            <Ionicons name="search-outline" size={24} color="white" />
          </View>
          <Text style={styles.actionText}>ค้นหาคอร์สเรียน</Text>
        </TouchableOpacity>
        
        <TouchableOpacity style={styles.actionButton}>
          <View style={[styles.actionIcon, { backgroundColor: '#4CAF50' }]}>
            <Ionicons name="trophy-outline" size={24} color="white" />
          </View>
          <Text style={styles.actionText}>ความสำเร็จ</Text>
        </TouchableOpacity>
      </View>
      
      {/* User Reports Component */}
      <View style={styles.reportsContainer}>
        <UserReports />
      </View>
      
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: '#006C45',
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingVertical: 16,
    backgroundColor: '#006C45',
  },
  headerTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: 'white',
    fontFamily: 'Kanit-Regular',
  },
  profileButton: {
    padding: 4,
  },
  quickActions: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    paddingTop: 16,
    paddingBottom: 16,
    backgroundColor: '#006C45',
  },
  actionButton: {
    alignItems: 'center',
  },
  actionIcon: {
    width: 48,
    height: 48,
    borderRadius: 24,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 8,
  },
  actionText: {
    fontSize: 12,
    color: 'white',
    textAlign: 'center',
    fontFamily: 'Kanit-Regular',
  },
  reportsContainer: {
    flex: 1,
    backgroundColor: '#f5f5f5',
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
    overflow: 'hidden',
  },
  footerNav: {
    flexDirection: 'row',
    backgroundColor: 'white',
    borderTopWidth: 1,
    borderTopColor: '#eee',
    paddingVertical: 8,
  },
  navItem: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 4,
  },
  activeNavItem: {
    borderTopWidth: 2,
    borderTopColor: '#006C45',
  },
  navText: {
    fontSize: 12,
    color: '#888',
    marginTop: 4,
    fontFamily: 'Kanit-Regular',
  },
  activeNavText: {
    color: '#006C45',
    fontWeight: 'bold',
  },
});

export default DashboardScreen;