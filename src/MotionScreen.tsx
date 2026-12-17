import { useEffect, useState } from 'react';
import {
  NativeEventEmitter,
  NativeModules,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

const { MotionModule } = NativeModules;
const accelerometerEmitter = new NativeEventEmitter(MotionModule);

const GRAVITY = 9.81;
const MOVEMENT_THRESHOLD = 0.6;

export const MotionScreen = () => {
  const [coords, setCoords] = useState({ x: 0, y: 0, z: 0 });
  const [isMoving, setIsMoving] = useState(0);
  const [isStart, setStart] = useState(false);

  useEffect(() => {

    const subscription = accelerometerEmitter.addListener(
      'MotionChanged',
      (data: any) => {
        const { x, y, z } = data;
        setCoords({ x, y, z });

        const magnitude = Math.sqrt(x * x + y * y + z * z);
        const delta = Math.abs(magnitude - GRAVITY);

        if (delta > MOVEMENT_THRESHOLD) {
          setIsMoving(isMoving + 1);
        }
      },
    );

    return () => {
      subscription.remove();
      MotionModule.stopListening();
    };
  });

  const handleStart = () => {
    if (isStart) return;
    MotionModule.stopListening();
    setStart(true);
  };

  const handleStop = () => {
    if (!isStart) return;
    MotionModule.stopListening();
    setStart(false);
  };

  return (
    <SafeAreaView
      style={{ flex: 1, justifyContent: 'center', alignItems: 'center' }}
    >
      <View>
        <Text>Motion Sensor Tracker</Text>
        <Text>X: {coords.x} m/s2</Text>
        <Text>Y: {coords.y} m/s2</Text>
        <Text>Z: {coords.z} m/s2</Text>
        <Text>Magnitude: {GRAVITY} m/s2</Text>
        <Text>Shake Count: {isMoving} m/s2</Text>
        <TouchableOpacity
          onPress={handleStart}
          style={{
            paddingVertical: 12,
            paddingHorizontal: 28,
            borderRadius: 8,
            backgroundColor: 'rgb(85, 118, 226)',
          }}
        >
          <Text style={{ color: '#fff', fontWeight: '600' }}>
            Start Tracking
          </Text>
        </TouchableOpacity>
        <TouchableOpacity
          onPress={handleStop}
          style={{
            paddingVertical: 12,
            paddingHorizontal: 28,
            borderRadius: 8,
            backgroundColor: 'rgb(212, 48, 48)',
          }}
        >
          <Text style={{ color: '#fff', fontWeight: '600' }}>
            Stop Tracking
          </Text>
        </TouchableOpacity>
      </View>
    </SafeAreaView>
  );
};
