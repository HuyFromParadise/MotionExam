import React from 'react';
import { MotionScreen } from './src/MotionScreen';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import ProductScreen from './src/ProductScreen';


export default function App() {
  return (
    <SafeAreaProvider>
      <MotionScreen/>
    </SafeAreaProvider>
  );
}
