// TopNavBar.tsx
import React, { useState } from 'react';
import { View, TouchableOpacity, StyleSheet, Image } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import SearchModal from './SearchModal';
import MenuPopup from './MenuPopup'; // Import the new MenuPopup component

interface TopNavBarProps {
  navigation?: any; // For navigation between screens
}

export default function TopNavBar({ navigation }: TopNavBarProps) {
  const [searchVisible, setSearchVisible] = useState(false);
  const [menuVisible, setMenuVisible] = useState(false);

  const openSearch = () => {
    setSearchVisible(true);
  };

  const closeSearch = () => {
    setSearchVisible(false);
  };

  const toggleMenu = () => {
    setMenuVisible(!menuVisible);
  };

  const handleNavigation = (screen: string) => {
    // Navigate to the selected screen based on the Thai route names
    if (navigation) {
      // The screen names in the menu match exactly with the route names
      navigation.navigate(screen);
    }
  };

  return (
    <>
      <View style={styles.container}>
        {/* Left Icon - Menu Button */}
        <TouchableOpacity style={styles.iconButton} onPress={toggleMenu}>
          <Ionicons name="menu" size={28} color="black" />
        </TouchableOpacity>

        {/* Logo */}
        <Image source={require('../../../assets/logo.png')} style={styles.logo} />

        {/* Right Icon - Search */}
        <TouchableOpacity style={styles.iconButton} onPress={openSearch}>
          <Ionicons name="search" size={24} color="black" />
        </TouchableOpacity>
      </View>

      {/* Menu Popup */}
      <MenuPopup 
        visible={menuVisible} 
        onClose={() => setMenuVisible(false)}
        onNavigate={handleNavigation}
      />

      {/* Search Modal */}
      <SearchModal visible={searchVisible} onClose={closeSearch} />
    </>
  );
}

const styles = StyleSheet.create({
  container: {
    height: 60,
    backgroundColor: '#f5f5f5',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 15,
    elevation: 4, // Shadow for Android
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
  },
  iconButton: {
    padding: 8,
  },
  logo: {
    height: 30,
    resizeMode: 'contain',
    flex: 1,
    marginLeft: 15,
  },
});