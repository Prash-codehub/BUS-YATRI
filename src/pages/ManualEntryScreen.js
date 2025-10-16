// src/pages/ManualEntryScreen.js
import React, { useState } from 'react';
import { View, Text, StyleSheet, TextInput, TouchableOpacity, Alert, KeyboardAvoidingView, Platform, ScrollView } from 'react-native';
import * as Haptics from 'expo-haptics';
import { useNavigation } from '@react-navigation/native';
import { ref, push, serverTimestamp } from 'firebase/database';
import { db } from '../config/firebaseConfig';
import * as Application from 'expo-application'; // Import Application

const ManualEntryScreen = () => {
  const [busNumber, setBusNumber] = useState('');
  const [isSaving, setIsSaving] = useState(false);
  const navigation = useNavigation();

  const handleSaveEntry = async () => {
    if (!busNumber.trim()) {
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Warning);
      Alert.alert("Input Required", "Please enter a bus number.");
      return;
    }

    setIsSaving(true);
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
        method: 'Manual Entry'
      });
      
      Alert.alert(
        "Success",
        `Bus number ${busNumber.trim().toUpperCase()} recorded via Manual Entry!`,
        [{ text: "OK", onPress: () => navigation.goBack() }]
      );
      setBusNumber('');
    } catch (error) {
      console.error("FIREBASE SAVE FAILED:", error);
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error);
      Alert.alert("Error", "Failed to save entry to database. Please try again.");
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <KeyboardAvoidingView 
      style={{ flex: 1 }} 
      behavior={Platform.OS === "ios" ? "padding" : "height"}
    >
      <ScrollView contentContainerStyle={styles.container}>
        <Text style={styles.instructionText}>Enter the bus number manually</Text>
        <TextInput
          style={styles.input}
          placeholder="e.g., 401K, KA05"
          placeholderTextColor="#666"
          value={busNumber}
          onChangeText={setBusNumber}
          autoCapitalize="characters"
          maxLength={10}
        />
        <TouchableOpacity
          style={styles.saveButton}
          onPress={handleSaveEntry}
          disabled={isSaving || !busNumber.trim()}
        >
          <Text style={styles.saveButtonText}>
            {isSaving ? 'Saving...' : 'Save Bus Number'}
          </Text>
        </TouchableOpacity>
      </ScrollView>
    </KeyboardAvoidingView>
  );
};

// Styles remain the same
const styles = StyleSheet.create({
 container: {
   flexGrow: 1,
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
   marginBottom: 30,
 },
 input: {
   width: '80%',
   backgroundColor: 'white',
   paddingVertical: 15,
   paddingHorizontal: 20,
   borderRadius: 10,
   fontSize: 20,
   color: '#333',
   borderWidth: 1,
   borderColor: '#ddd',
   marginBottom: 30,
   textAlign: 'center',
   elevation: 2,
 },
 saveButton: {
   backgroundColor: '#133C8A',
   paddingVertical: 18,
   paddingHorizontal: 40,
   borderRadius: 10,
   width: '80%',
   alignItems: 'center',
   elevation: 5,
 },
 saveButtonText: {
   color: 'white',
   fontSize: 18,
   fontWeight: '600',
 },
});

export default ManualEntryScreen;