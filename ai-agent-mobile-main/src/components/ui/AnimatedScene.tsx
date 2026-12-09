import { useEffect } from 'react';
import { StyleSheet, View } from 'react-native';
import Animated, {
  Easing,
  useAnimatedStyle,
  useSharedValue,
  withDelay,
  withRepeat,
  withSequence,
  withTiming,
} from 'react-native-reanimated';
import { LogoMark } from '@/components/brand/Logo';
import { useTheme } from '@/theme/ThemeProvider';

/**
 * Expanding sonar ring around a live status dot (native UI-thread motion).
 */
export function AnimatedLivePulseDot({
  color,
  size = 8,
}: {
  color: string;
  size?: number;
}) {
  const pulse = useSharedValue(0);

  useEffect(() => {
    pulse.value = withRepeat(
      withTiming(1, { duration: 1600, easing: Easing.out(Easing.ease) }),
      -1,
      false,
    );
  }, [pulse]);

  const ringStyle = useAnimatedStyle(() => ({
    transform: [{ scale: 1 + pulse.value * 1.45 }],
    opacity: (1 - pulse.value) * 0.65,
  }));

  return (
    <View style={{ width: size * 2.2, height: size * 2.2, alignItems: 'center', justifyContent: 'center' }}>
      <Animated.View
        style={[
          {
            position: 'absolute',
            width: size,
            height: size,
            borderRadius: 999,
            backgroundColor: color,
          },
          ringStyle,
        ]}
      />
      <View
        style={{
          width: size,
          height: size,
          borderRadius: 999,
          backgroundColor: color,
        }}
      />
    </View>
  );
}

/**
 * Animated multi-ring AI operations orb: concentric pulsing halos,
 * orbiting telemetry node, and floating Nexora.ai emblem.
 */
export function AnimatedAgentOrb({ size = 82 }: { size?: number }) {
  const { colors } = useTheme();
  const orbit = useSharedValue(0);
  const floatY = useSharedValue(0);
  const ring1 = useSharedValue(0);
  const ring2 = useSharedValue(0);

  useEffect(() => {
    orbit.value = withRepeat(
      withTiming(360, { duration: 7500, easing: Easing.linear }),
      -1,
      false,
    );
    floatY.value = withRepeat(
      withSequence(
        withTiming(-3.5, { duration: 1700, easing: Easing.inOut(Easing.ease) }),
        withTiming(3.5, { duration: 1700, easing: Easing.inOut(Easing.ease) }),
      ),
      -1,
      false,
    );
    ring1.value = withRepeat(
      withTiming(1, { duration: 2400, easing: Easing.out(Easing.ease) }),
      -1,
      false,
    );
    ring2.value = withDelay(
      1200,
      withRepeat(
        withTiming(1, { duration: 2400, easing: Easing.out(Easing.ease) }),
        -1,
        false,
      ),
    );
  }, [orbit, floatY, ring1, ring2]);

  const orbitStyle = useAnimatedStyle(() => ({
    transform: [{ rotate: `${orbit.value}deg` }],
  }));

  const floatStyle = useAnimatedStyle(() => ({
    transform: [{ translateY: floatY.value }],
  }));

  const halo1Style = useAnimatedStyle(() => ({
    transform: [{ scale: 0.72 + ring1.value * 0.44 }],
    opacity: (1 - ring1.value) * 0.45,
  }));

  const halo2Style = useAnimatedStyle(() => ({
    transform: [{ scale: 0.72 + ring2.value * 0.44 }],
    opacity: (1 - ring2.value) * 0.4,
  }));

  const coreSize = Math.round(size * 0.56);

  return (
    <View style={[styles.orbContainer, { width: size, height: size }]}>
      <Animated.View
        style={[
          styles.halo,
          {
            width: size,
            height: size,
            borderRadius: size / 2,
            borderColor: colors.brand1,
            backgroundColor: `${colors.brand1}14`,
          },
          halo1Style,
        ]}
      />
      <Animated.View
        style={[
          styles.halo,
          {
            width: size,
            height: size,
            borderRadius: size / 2,
            borderColor: colors.brand2,
          },
          halo2Style,
        ]}
      />

      {/* Dashed orbital track + moving satellite */}
      <Animated.View
        style={[
          styles.track,
          {
            width: size * 0.88,
            height: size * 0.88,
            borderRadius: (size * 0.88) / 2,
            borderColor: `${colors.brand1}45`,
          },
          orbitStyle,
        ]}
      >
        <View
          style={[
            styles.satellite,
            {
              backgroundColor: colors.brand2,
              shadowColor: colors.brand1,
            },
          ]}
        />
      </Animated.View>

      <Animated.View style={floatStyle}>
        <LogoMark size={coreSize} />
      </Animated.View>
    </View>
  );
}

const styles = StyleSheet.create({
  orbContainer: { alignItems: 'center', justifyContent: 'center' },
  halo: { position: 'absolute', borderWidth: 1.5 },
  track: {
    position: 'absolute',
    borderWidth: 1,
    borderStyle: 'dashed',
    alignItems: 'center',
  },
  satellite: {
    width: 8,
    height: 8,
    borderRadius: 4,
    marginTop: -4.5,
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.8,
    shadowRadius: 4,
  },
});
