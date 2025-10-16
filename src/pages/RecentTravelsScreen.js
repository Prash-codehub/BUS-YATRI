import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, FlatList, TouchableOpacity, Alert, ActivityIndicator } from 'react-native';
import * as Haptics from 'expo-haptics'; // Import Haptics
import { useNavigation } from '@react-navigation/native';
import { ref, onValue, remove, query, orderByChild } from 'firebase/database'; // Firebase imports
import { db } from '../config/firebaseConfig'; // Your Firebase config

const RecentTravelsScreen = () => {
  const [history, setHistory] = useState([]);
  const [loading, setLoading] = useState(true);
  const navigation = useNavigation();

  useEffect(() => {
    Haptics.selectionAsync(); // Haptic feedback on screen entry
    const historyRef = query(ref(db, 'travelHistory'), orderByChild('entryTime'));

    // Listen for data changes in real-time
    const unsubscribe = onValue(historyRef, (snapshot) => {
      const data = snapshot.val();
      const loadedHistory = [];
      if (data) {
        Object.keys(data).forEach(key => {
          loadedHistory.push({
            id: key, // Firebase key is the item ID
            ...data[key],
            // Convert Firebase timestamp to JS Date object if available
            entryTime: data[key].entryTime ? new Date(data[key].entryTime).toISOString() : new Date().toISOString()
          });
        });
        // Sort in reverse chronological order (latest first) if not already ordered by query
        loadedHistory.sort((a, b) => new Date(b.entryTime).getTime() - new Date(a.entryTime).getTime());
      }
      setHistory(loadedHistory);
      setLoading(false);
    }, (error) => {
      console.error("Firebase fetch failed:", error);
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error); // Haptic feedback for error
      Alert.alert("Error", "Failed to load history from database.");
      setLoading(false);
    });

    // Clean up the listener when the component unmounts
    return () => unsubscribe();
  }, []);

  const handleClearHistory = () => {
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Warning); // Haptic feedback for warning
    Alert.alert(
      "Clear History",
      "Are you sure you want to delete all travel entries? This cannot be undone.",
      [
        { text: "Cancel", style: "cancel", onPress: () => Haptics.selectionAsync() },
        {
          text: "Yes, Clear",
          onPress: async () => {
            try {
              const historyRef = ref(db, 'travelHistory');
              await remove(historyRef); // Deletes all data under 'travelHistory'
              setHistory([]); // Clear local state immediately
              Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success); // Haptic feedback for success
              Alert.alert("History Cleared", "All travel history has been deleted from Firebase.");
            } catch (e) {
              console.error("Failed to clear history from Firebase.", e);
              Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error); // Haptic feedback for error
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
          ListEmptyComponent={<Text style={styles.emptyText}>No travel history yet. Scan or enter a bus number!</Text>}
        />
      )}

      {history.length > 0 && (
         <TouchableOpacity style={styles.clearButton} onPress={handleClearHistory}>
            <Text style={styles.clearButtonText}>Clear All History</Text>
         </TouchableOpacity>
      )}
    </View>
  );
};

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