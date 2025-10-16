// src/pages/RecentTravelsScreen.js
import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, FlatList, TouchableOpacity, Alert, ActivityIndicator } from 'react-native';
import * as Haptics from 'expo-haptics';
import { useNavigation } from '@react-navigation/native';
import { ref, onValue, remove, query, orderByChild } from 'firebase/database';
import { db } from '../config/firebaseConfig';
import * as Application from 'expo-application'; // Import Application

const RecentTravelsScreen = () => {
  const [history, setHistory] = useState([]);
  const [loading, setLoading] = useState(true);
  const [deviceId, setDeviceId] = useState(null);
  const navigation = useNavigation();

  // Get the device ID once on component mount
  useEffect(() => {
    const getDeviceId = async () => {
        const id = Application.getAndroidId() || (await Application.getIosIdForVendorAsync());
        setDeviceId(id);
    };
    getDeviceId();
  }, []);

  useEffect(() => {
    // Only fetch data if we have a device ID
    if (!deviceId) {
        if (!loading) setLoading(false); // If it wasn't loading, stop loading
        return;
    }
    
    Haptics.selectionAsync();
    const historyRef = query(ref(db, `travelHistory/${deviceId}`), orderByChild('entryTime'));

    const unsubscribe = onValue(historyRef, (snapshot) => {
      const data = snapshot.val();
      const loadedHistory = [];
      if (data) {
        Object.keys(data).forEach(key => {
          loadedHistory.push({
            id: key,
            ...data[key],
            entryTime: data[key].entryTime ? new Date(data[key].entryTime).toISOString() : new Date().toISOString()
          });
        });
        // Firebase returns ascending, so we reverse to get newest first.
        setHistory(loadedHistory.reverse());
      } else {
        setHistory([]); // Handle case where there's no data
      }
      setLoading(false);
    }, (error) => {
      console.error("Firebase fetch failed:", error);
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error);
      Alert.alert("Error", "Failed to load history from database.");
      setLoading(false);
    });

    return () => unsubscribe();
  }, [deviceId]); // Re-run effect if deviceId changes

  const handleClearHistory = () => {
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Warning);
    Alert.alert(
      "Clear History",
      "Are you sure you want to delete all travel entries?",
      [
        { text: "Cancel", style: "cancel" },
        {
          text: "Yes, Clear",
          onPress: async () => {
            if (!deviceId) return;
            try {
              const historyRef = ref(db, `travelHistory/${deviceId}`);
              await remove(historyRef);
              setHistory([]);
              Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
              Alert.alert("History Cleared", "Your travel history has been deleted.");
            } catch (e) {
              console.error("Failed to clear history from Firebase.", e);
              Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error);
              Alert.alert("Error", "Failed to clear history. Please try again.");
            }
          },
          style: "destructive",
        },
      ]
    );
  };

  const renderItem = ({ item }) => (
    <View style={styles.item}>
      <Text style={styles.itemBus}>Bus: {item.busNumber}</Text>
      <Text style={styles.itemDate}>
        {item.entryTime ? new Date(item.entryTime).toLocaleString() : 'N/A'}
      </Text>
      {item.method && <Text style={styles.itemMethod}>Method: {item.method}</Text>}
    </View>
  );

  return (
    <View style={styles.container}>
       <View style={styles.header}>
        <Text style={styles.title}>Recent Travels</Text>
        <TouchableOpacity style={styles.closeButton} onPress={() => { Haptics.selectionAsync(); navigation.goBack(); }}>
            <Text style={styles.closeButtonText}>Back</Text>
        </TouchableOpacity>
      </View>
      
      {loading ? (
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color="#133C8A" />
          <Text style={styles.loadingText}>Loading history...</Text>
        </View>
      ) : (
        <FlatList
          data={history}
          renderItem={renderItem}
          keyExtractor={(item) => item.id}
          contentContainerStyle={styles.list}
          ListEmptyComponent={<Text style={styles.emptyText}>No travel history yet!</Text>}
        />
      )}

      {history.length > 0 && !loading && (
         <TouchableOpacity style={styles.clearButton} onPress={handleClearHistory}>
           <Text style={styles.clearButtonText}>Clear All History</Text>
         </TouchableOpacity>
      )}
    </View>
  );
};

// Styles remain the same
const styles = StyleSheet.create({
 container: { flex: 1, backgroundColor: '#F3F9FF' },
 header: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', padding: 18, backgroundColor: '#fff', borderBottomWidth: 1, borderBottomColor: '#ddd' },
 title: { fontSize: 22, fontWeight: '700', color: '#133C8A' },
 closeButton: { backgroundColor: '#eee', paddingVertical: 6, paddingHorizontal: 12, borderRadius: 6 },
 closeButtonText: { color: '#333', fontWeight: '600' },
 list: { padding: 10 },
 item: { backgroundColor: '#fff', padding: 16, borderRadius: 8, marginBottom: 10, shadowColor: '#000', shadowOpacity: 0.05, shadowOffset: { width: 0, height: 2 }, elevation: 2 },
 itemBus: { fontSize: 18, fontWeight: '600' },
 itemDate: { color: '#666', marginTop: 4 },
 itemMethod: { fontSize: 14, color: '#999', marginTop: 2 },
 emptyText: { textAlign: 'center', marginTop: 50, color: '#888', fontSize: 16 },
 loadingContainer: { flex: 1, justifyContent: 'center', alignItems: 'center' },
 loadingText: { marginTop: 10, fontSize: 16, color: '#555' },
 clearButton: { backgroundColor: '#DC2626', padding: 15, margin: 15, borderRadius: 8, alignItems: 'center' },
 clearButtonText: { color: '#fff', fontWeight: '700', fontSize: 16 },
});

export default RecentTravelsScreen;