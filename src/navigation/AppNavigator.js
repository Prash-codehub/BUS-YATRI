import React from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';

import HomeScreen from '../pages/HomeScreen';
import QRScannerScreen from '../pages/QRScannerScreen';
import VoiceInputScreen from '../pages/VoiceInputScreen';
import ManualEntryScreen from '../pages/ManualEntryScreen';
import RecentTravelsScreen from '../pages/RecentTravelsScreen';

const Stack = createNativeStackNavigator();

const AppNavigator = () => {
  return (
    <NavigationContainer>
      <Stack.Navigator
        initialRouteName="Home"
        screenOptions={{
          headerStyle: {
            backgroundColor: '#133C8A',
          },
          headerTintColor: '#fff',
          headerTitleStyle: {
            fontWeight: 'bold',
          },
          animation: 'slide_from_right'
        }}
      >
        <Stack.Screen
          name="Home"
          component={HomeScreen}
          options={{
            title: 'Bus Yatri',
            headerShown: false
          }}
        />
        <Stack.Screen
          name="QRScanner"
          component={QRScannerScreen}
          options={{ title: 'Scan QR Code' }}
        />
        <Stack.Screen
          name="VoiceInput"
          component={VoiceInputScreen}
          options={{ title: 'Speak Bus Number' }}
        />
        <Stack.Screen
          name="ManualEntry"
          component={ManualEntryScreen}
          options={{ title: 'Type Bus Number' }}
        />
        <Stack.Screen
          name="RecentTravels"
          component={RecentTravelsScreen}
          options={{ title: 'Recent Travels' }}
        />
      </Stack.Navigator>
    </NavigationContainer>
  );
};

export default AppNavigator;