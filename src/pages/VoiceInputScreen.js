// src/pages/VoiceInputScreen.js
import React, { useEffect, useState, useRef } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, Animated, Alert } from 'react-native';
import * as Haptics from 'expo-haptics';
import useVoiceRecognition from '../hooks/useVoiceRecognition';
import { useNavigation } from '@react-navigation/native';
import { ref, push, serverTimestamp } from 'firebase/database';
import { db } from '../config/firebaseConfig';
import * as Application from 'expo-application'; // Import Application

const VoiceInputScreen = () => {
  const { isListening, recognizedText, startListening, stopListening } = useVoiceRecognition();
  const [isSaving, setIsSaving] = useState(false);
  const navigation = useNavigation();
  
  const scaleAnim = useRef(new Animated.Value(1)).current;

  useEffect(() => {
    if (recognizedText && !isSaving) {
      // Improved regex to just grab alphanumeric characters
      const cleanedText = recognizedText.replace(/[^a-zA-Z0-9]/g, '').toUpperCase();
      
      if (cleanedText.length > 0) {
        saveEntry(cleanedText);
      } else {
        Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error);
        Alert.alert("Recognition Failed", "Could not recognize a valid bus number. Please try again.");
        stopListening();
      }
    }
  }, [recognizedText]); // Removed isSaving from dependency array to avoid re-triggering

  useEffect(() => {
    if (isListening) {
      Animated.loop(
        Animated.sequence([
          Animated.timing(scaleAnim, { toValue: 1.2, duration: 500, useNativeDriver: true }),
          Animated.timing(scaleAnim, { toValue: 1, duration: 500, useNativeDriver: true }),
        ])
      ).start();
    } else {
      scaleAnim.setValue(1);
      // Ensure the animation actually stops
      scaleAnim.stopAnimation();
    }
  }, [isListening, scaleAnim]);

  const saveEntry = async (busNumber) => {
    if (isSaving) return; // Prevent double saving
    setIsSaving(true);
    stopListening();

    const deviceId = Application.getAndroidId() || (await Application.getIosIdForVendorAsync());
     if (!deviceId) {
        Alert.alert("Error", "Could not identify device.");
        setIsSaving(false);
        return;
    }

    try {
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
      const historyRef = ref(db, `travelHistory/${deviceId}`);
      await push(historyRef, {
        busNumber: busNumber.trim().toUpperCase(),
        entryTime: serverTimestamp(),
        method: 'Voice Input'
      });
      
      Alert.alert(
        "Success",
        `Bus number ${busNumber} recorded via Voice Input!`,
        [{ text: "OK", onPress: () => navigation.goBack() }]
      );
    } catch (error) {
      console.error("FIREBASE SAVE FAILED:", error);
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error);
      Alert.alert("Error", "Failed to save entry to database. Please try again.");
    } finally {
      setIsSaving(false);
    }
  };

  const handleMicPress = () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    if (isListening) {
      stopListening();
    } else {
      startListening();
    }
  };

  return (
    <View style={styles.container}>
      <Text style={styles.instructionText}>
        {isListening ? 'Speak the bus number now...' : 'Tap the microphone and speak the bus number.'}
      </Text>

      <TouchableOpacity
        style={styles.voiceButton}
        onPress={handleMicPress}
        disabled={isSaving}
      >
        <Animated.Text style={[styles.voiceButtonText, { transform: [{ scale: scaleAnim }] }]}>
          {isSaving ? 'Saving...' : (isListening ? 'Listening...' : '🎤 Tap to Speak')}
        </Animated.Text>
      </TouchableOpacity>

      {recognizedText && !isSaving && !isListening && (
        <View style={styles.recognizedContainer}>
          <Text style={styles.recognizedText}>Recognized: "{recognizedText}"</Text>
          <Text style={styles.tapToSpeakAgain}>Tap mic to speak again if incorrect.</Text>
        </View>
      )}
    </View>
  );
};

// Styles remain the same
const styles = StyleSheet.create({
 container: {
   flex: 1,
   justifyContent: 'center',
   alignItems: 'center',
   backgroundColor: '#F3F9FF',
   padding: 20,
 },
 instructionText: {
   fontSize: 22,
   fontWeight: 'bold',
   color: '#333',
   textAlign: 'center',
   marginBottom: 50,
 },
 voiceButton: {
   backgroundColor: '#133C8A',
   paddingVertical: 25,
   paddingHorizontal: 50,
   borderRadius: 60,
   borderWidth: 3,
   borderColor: '#fff',
   elevation: 10,
   shadowColor: '#000',
   shadowOffset: { width: 0, height: 4 },
   shadowOpacity: 0.3,
   shadowRadius: 5,
 },
 voiceButtonText: {
   color: 'white',
   fontSize: 22,
   fontWeight: 'bold',
 },
 recognizedContainer: {
   marginTop: 40,
   padding: 15,
   backgroundColor: '#E0E0E0',
   borderRadius: 10,
   alignItems: 'center',
 },
 recognizedText: {
   fontSize: 18,
   color: '#333',
   fontWeight: '600',
   marginBottom: 5,
 },
 tapToSpeakAgain: {
   fontSize: 14,
   color: '#666',
 }
});

export default VoiceInputScreen;