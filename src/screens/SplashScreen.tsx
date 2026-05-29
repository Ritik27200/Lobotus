import React, { useEffect } from 'react';
import { View, Text, StyleSheet } from 'react-native';
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withTiming,
  withSequence,
} from 'react-native-reanimated';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { RootStackParamList } from '../types';

type Props = {
  navigation: NativeStackNavigationProp<RootStackParamList, 'Splash'>;
};

export default function SplashScreen({ navigation }: Props) {
  const scale = useSharedValue(0.5);
  const opacity = useSharedValue(0);
  const logoOpacity = useSharedValue(0);

  useEffect(() => {
    // Animate in
    scale.value = withSequence(
      withTiming(1.15, { duration: 700 }),
      withTiming(1, { duration: 300 })
    );
    opacity.value = withTiming(1, { duration: 700 });
    logoOpacity.value = withTiming(1, { duration: 900 });

    const timeout = setTimeout(() => {
      navigation.replace('Auth');
    }, 2500);
    return () => clearTimeout(timeout);
  }, [navigation, opacity, scale, logoOpacity]);

  const animatedStyle = useAnimatedStyle(() => ({
    transform: [{ scale: scale.value }],
    opacity: opacity.value,
  }));

  const textStyle = useAnimatedStyle(() => ({
    opacity: logoOpacity.value,
  }));

  return (
    <View style={styles.container}>
      {/* Background circles for decorative effect */}
      <View style={styles.circle1} />
      <View style={styles.circle2} />

      <Animated.View style={[styles.logoWrapper, animatedStyle]}>
        {/* Logo badge */}
        <View style={styles.logoBadge}>
          <Text style={styles.logoM}>M</Text>
          <Text style={styles.logoI}>I</Text>
        </View>
      </Animated.View>

      <Animated.View style={textStyle}>
        <Text style={styles.title}>
          Metric<Text style={styles.titleAccent}>Info</Text>
        </Text>
        <Text style={styles.subtitle}>Employee Attendance Dashboard</Text>
      </Animated.View>

      {/* Loading dots */}
      <View style={styles.dotsRow}>
        <View style={[styles.dot, styles.dotActive]} />
        <View style={styles.dot} />
        <View style={styles.dot} />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#FFFFFF',
    justifyContent: 'center',
    alignItems: 'center',
  },
  circle1: {
    position: 'absolute',
    top: -80,
    right: -80,
    width: 300,
    height: 300,
    borderRadius: 150,
    backgroundColor: '#EDE9FE',
    opacity: 0.6,
  },
  circle2: {
    position: 'absolute',
    bottom: -100,
    left: -80,
    width: 260,
    height: 260,
    borderRadius: 130,
    backgroundColor: '#F5F3FF',
    opacity: 0.8,
  },
  logoWrapper: {
    marginBottom: 24,
  },
  logoBadge: {
    width: 100,
    height: 100,
    backgroundColor: '#6D28D9',
    borderRadius: 28,
    justifyContent: 'center',
    alignItems: 'center',
    flexDirection: 'row',
    shadowColor: '#6D28D9',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.35,
    shadowRadius: 16,
    elevation: 10,
  },
  logoM: {
    color: '#FFFFFF',
    fontSize: 38,
    fontWeight: '900',
    fontStyle: 'italic',
  },
  logoI: {
    color: '#FCA5A5',
    fontSize: 38,
    fontWeight: '900',
    fontStyle: 'italic',
  },
  title: {
    fontSize: 30,
    fontWeight: '900',
    color: '#6D28D9',
    textAlign: 'center',
    letterSpacing: -0.5,
  },
  titleAccent: {
    color: '#3B82F6',
    fontWeight: '400',
  },
  subtitle: {
    fontSize: 14,
    color: '#9CA3AF',
    textAlign: 'center',
    marginTop: 8,
    letterSpacing: 0.3,
  },
  dotsRow: {
    flexDirection: 'row',
    gap: 8,
    position: 'absolute',
    bottom: 60,
  },
  dot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: '#DDD6FE',
  },
  dotActive: {
    backgroundColor: '#6D28D9',
    width: 24,
    borderRadius: 4,
  },
});
