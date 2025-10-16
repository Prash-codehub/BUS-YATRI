import React from 'react';
import AppNavigator from './navigation/AppNavigator';
import { StatusBar } from 'react-native';

export default function App() {
  return (
    <>
      <StatusBar barStyle="light-content" backgroundColor="#133C8A" />
      <AppNavigator />
    </>
  );
}