// src/pages/QRScannerScreen.js
import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, Alert, TouchableOpacity } from 'react-native';
import { BarCodeScanner } from 'expo-barcode-scanner';
import * as Haptics from 'expo-haptics';
import { useNavigation } from '@react-navigation/native';
import { ref, push, serverTimestamp } from 'firebase/database';
import { db } from '../config/firebaseConfig';
import * as Application from 'expo-application'; // Import Application to get a unique ID

const QRScannerScreen = () => {
  const [hasPermission, setHasPermission] = useState(null);
  const [scanned, setScanned] = useState(false);
  const navigation = useNavigation();

  useEffect(() => {
    (async () => {
      const { status } = await BarCodeScanner.requestPermissionsAsync();
      setHasPermission(status === 'granted');
    })();
  }, []);

  const saveEntry = async (busNumber) => {
    const deviceId = Application.getAndroidId() || (await Application.getIosIdForVendorAsync());
    if (!deviceId) {
        Alert.alert("Error", "Could not identify device.");
        setScanned(false);
        return;
    }

    try {
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
      // Save under a path specific to this device
      const historyRef = ref(db, `travelHistory/${deviceId}`);
      await push(historyRef, {
        busNumber: busNumber.trim().toUpperCase(),
        entryTime: serverTimestamp(),
        method: 'QR Scan'
      });
      
      Alert.alert(
        "Success",
        `Bus number ${busNumber} recorded via QR Scan!`,
        [{ text: "OK", onPress: () => {
          setScanned(false);
          navigation.goBack();
        }}]
      );
    } catch (error) {
      console.error("FIREBASE SAVE FAILED:", error);
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error);
      Alert.alert("Error", "Failed to save entry to database. Please try again.");
      setScanned(false);
    }
  };

  const handleBarCodeScanned = ({ data }) => {
    if (!scanned) {
      setScanned(true);
      saveEntry(data);
    }
  };

  if (hasPermission === null) {
    return (
      <View style={styles.container}>
        <Text style={styles.infoText}>Requesting camera permission...</Text>
      </View>
    );
  }
  if (hasPermission === false) {
    return (
      <View style={styles.container}>
        <Text style={styles.infoText}>No access to camera. Please enable it in settings.</Text>
        <TouchableOpacity style={styles.backButton} onPress={() => { Haptics.impactAsync(Haptics.ImpactFeedbackType.Light); navigation.goBack(); }}>
          <Text style={styles.backButtonText}>Go Back</Text>
        </TouchableOpacity>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <BarCodeScanner
        onBarCodeScanned={scanned ? undefined : handleBarCodeScanned}
        style={StyleSheet.absoluteFillObject}
      />
      <View style={styles.overlay}>
        <Text style={styles.instructionText}>Point your camera at a QR code</Text>
        {scanned && (
          <View style={styles.scannedMessage}>
            <Text style={styles.scannedText}>Scanning...</Text>
          </View>
        )}
      </View>
    </View>
  );
};

// Styles remain the same
const styles = StyleSheet.create({
 container: { flex: 1, backgroundColor: 'black' },
 overlay: {
   flex: 1,
   backgroundColor: 'rgba(0,0,0,0.5)',
   justifyContent: 'space-between',
   alignItems: 'center',
   paddingVertical: 50,
 },
 instructionText: {
   fontSize: 20,
   color: 'white',
   textAlign: 'center',
   fontWeight: 'bold',
   marginTop: 50,
 },
 scannedMessage: {
   backgroundColor: 'rgba(0, 128, 0, 0.7)',
   padding: 20,
   borderRadius: 10,
   marginBottom: 50,
 },
 scannedText: {
   fontSize: 20,
   color: 'white',
   fontWeight: 'bold',
 },
 infoText: {
   color: 'white',
   textAlign: 'center',
   marginTop: 100,
   fontSize: 18,
   paddingHorizontal: 20,
 },
 backButton: {
   backgroundColor: '#133C8A',
   paddingVertical: 10,
   paddingHorizontal: 20,
   borderRadius: 5,
   marginTop: 20,
 },
 backButtonText: {
   color: 'white',
   fontSize: 16,
 },
});

export default QRScannerScreen;