import React, { useState, useEffect } from 'react';
import { View, Image, Dimensions, StyleSheet } from 'react-native';
import Swiper from 'react-native-swiper';

const { width } = Dimensions.get('window');

const banners = [
  require('../../../assets/ba1.jpg'),
  require('../../../assets/ba2.webp'),
  require('../../../assets/ba3.webp'),
  require('../../../assets/ba4.webp'),
];

export default function Slider() {
  return (
    <View style={styles.container}>
      <Swiper 
        autoplay
        autoplayTimeout={4} 
        loop
        dotStyle={styles.dot}
        activeDotStyle={styles.activeDot}
      >
        {banners.map((image, index) => (
          <Image key={index} source={image} style={styles.bannerImage} />
        ))}
      </Swiper>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    width: '100%',
    height: 180,
  },
  bannerImage: {
    width: width,
    height: 180,
    resizeMode: 'contain',
    borderRadius: 8,
  },
  dot: {
    backgroundColor: '#ddd',
    width: 8,
    height: 8,
    borderRadius: 4,
    marginHorizontal: 5,
  },
  activeDot: {
    backgroundColor: '#2e7d32',
    width: 10,
    height: 10,
    borderRadius: 5,
  },
});