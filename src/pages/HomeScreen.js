import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity, Image, SafeAreaView } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import * as Haptics from 'expo-haptics'; // Import Haptics

import AppIcon from '../../assets/icon.png';

const HomeScreen = () => {
  const navigation = useNavigation();

  const handlePress = (screenName) => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium); // Haptic feedback on button press
    navigation.navigate(screenName);
  };

  return (
    <SafeAreaView style={styles.safeArea}>
      <View style={styles.container}>
        <Text style={styles.appName}>Bus Yatri</Text>
        <Image source={AppIcon} style={styles.logo} resizeMode="contain" />
        
        <Text style={styles.tagline}>Your companion for seamless bus travels</Text>

        <TouchableOpacity
          style={styles.button}
          onPress={() => handlePress('QRScanner')}
        >
          <Text style={styles.buttonText}>Scan QR Code</Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={styles.button}
          onPress={() => handlePress('VoiceInput')}
        >
          <Text style={styles.buttonText}>Speak Bus Number</Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={styles.button}
          onPress={() => handlePress('ManualEntry')}
        >
          <Text style={styles.buttonText}>Type Bus Number</Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={styles.historyButton}
          onPress={() => handlePress('RecentTravels')}
        >
          <Text style={styles.historyButtonText}>View Recent Travels</Text>
        </TouchableOpacity>
      </View>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: '#133C8A',
  },
  container: {
    flex: 1,
    backgroundColor: '#F3F9FF',
    alignItems: 'center',
    justifyContent: 'flex-start',
    paddingTop: 50,
  },
  appName: {
    fontSize: 34,
    fontWeight: 'bold',
    color: '#133C8A',
    marginBottom: 20,
  },
  logo: {
    width: 150,
    height: 150,
    marginBottom: 20,
  },
  tagline: {
    fontSize: 18,
    color: '#333',
    marginBottom: 40,
    textAlign: 'center',
    paddingHorizontal: 20,
  },
  button: {
    backgroundColor: '#133C8A',
    paddingVertical: 18,
    paddingHorizontal: 30,
    borderRadius: 10,
    marginBottom: 15,
    width: '80%',
    alignItems: 'center',
    elevation: 5,
  },
  buttonText: {
    color: 'white',
    fontSize: 18,
    fontWeight: '600',
  },
  historyButton: {
    marginTop: 30,
    backgroundColor: '#E0E0E0',
    paddingVertical: 15,
    paddingHorizontal: 25,
    borderRadius: 10,
    width: '80%',
    alignItems: 'center',
    elevation: 3,
  },
  historyButtonText: {
    color: '#133C8A',
    fontSize: 16,
    fontWeight: '600',
  },
});

export default HomeScreen;