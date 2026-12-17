import React from 'react';
import {Platform, StatusBar, StyleSheet, View} from 'react-native';
import { MotionScreen } from './src/MotionScreen';
import ProductScreen from './src/ProductScreen';
import { SafeAreaProvider } from 'react-native-safe-area-context';


export default function App() {
  return (
    <SafeAreaProvider>
      <MotionScreen/>
    </SafeAreaProvider>
  );
}
