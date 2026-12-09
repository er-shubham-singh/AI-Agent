import { useEffect } from 'react';
import Animated, {
  Easing,
  useAnimatedProps,
  useAnimatedStyle,
  useSharedValue,
  withDelay,
  withRepeat,
  withSequence,
  withTiming,
} from 'react-native-reanimated';
import Svg, { Circle, Line, Path, Rect } from 'react-native-svg';

const AnimatedPath = Animated.createAnimatedComponent(Path);
const AnimatedRect = Animated.createAnimatedComponent(Rect);
const AnimatedLine = Animated.createAnimatedComponent(Line);
const AnimatedCircle = Animated.createAnimatedComponent(Circle);

type IconProps = {
  size?: number;
  color: string;
  active?: boolean;
};

/**
 * Gauge icon with rotating indicator needle bounded strictly inside the dial.
 */
export function AnimatedGaugeIcon({ size = 18, color }: IconProps) {
  const angle = useSharedValue(-42);

  useEffect(() => {
    angle.value = withRepeat(
      withSequence(
        withTiming(42, { duration: 1800, easing: Easing.inOut(Easing.ease) }),
        withTiming(-42, { duration: 1800, easing: Easing.inOut(Easing.ease) }),
      ),
      -1,
      false,
    );
  }, [angle]);

  const lineProps = useAnimatedProps(() => {
    const rad = (angle.value * Math.PI) / 180;
    return {
      x2: 14 + 7.2 * Math.sin(rad),
      y2: 17 - 7.2 * Math.cos(rad),
    };
  });

  return (
    <Svg width={size} height={size} viewBox="0 0 28 28" fill="none">
      <Path
        d="M5 19.5C3.9 17.8 3.5 15.8 3.5 13.8C3.5 8.2 8.2 3.8 14 3.8C19.8 3.8 24.5 8.2 24.5 13.8C24.5 15.8 24.1 17.8 23 19.5"
        stroke={color}
        strokeWidth={2}
        strokeLinecap="round"
      />
      <AnimatedLine
        x1={14}
        y1={17}
        x2={14}
        y2={9.8}
        stroke={color}
        strokeWidth={2}
        strokeLinecap="round"
        animatedProps={lineProps}
      />
      <Circle cx="14" cy="17" r="2.2" fill={color} />
    </Svg>
  );
}

/**
 * Inbox icon with gentle floating ticket line inside a steady tray.
 */
export function AnimatedInboxIcon({ size = 18, color }: IconProps) {
  const floatY = useSharedValue(0);

  useEffect(() => {
    floatY.value = withRepeat(
      withSequence(
        withTiming(-1.8, { duration: 1400, easing: Easing.inOut(Easing.ease) }),
        withTiming(0.8, { duration: 1400, easing: Easing.inOut(Easing.ease) }),
      ),
      -1,
      false,
    );
  }, [floatY]);

  const ticketProps = useAnimatedProps(() => ({
    y: 7.5 + floatY.value,
  }));

  return (
    <Svg width={size} height={size} viewBox="0 0 28 28" fill="none">
      <Path
        d="M4.5 14.5L7.5 6.5H20.5L23.5 14.5V21.5C23.5 22.6 22.6 23.5 21.5 23.5H6.5C5.4 23.5 4.5 22.6 4.5 21.5V14.5Z"
        fill={color}
        fillOpacity={0.14}
        stroke={color}
        strokeWidth={1.9}
        strokeLinejoin="round"
      />
      <Path
        d="M4.5 14.5H10L11.6 17.2H16.4L18 14.5H23.5"
        stroke={color}
        strokeWidth={1.9}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <AnimatedRect x={9.5} width={9} height={2.4} rx={1.2} fill={color} animatedProps={ticketProps} />
    </Svg>
  );
}

/**
 * Activity icon with sweeping live pulse signal.
 */
export function AnimatedActivityIcon({ size = 18, color }: IconProps) {
  const pulse = useSharedValue(0.45);

  useEffect(() => {
    pulse.value = withRepeat(
      withSequence(
        withTiming(1, { duration: 900, easing: Easing.inOut(Easing.ease) }),
        withTiming(0.45, { duration: 900, easing: Easing.inOut(Easing.ease) }),
      ),
      -1,
      false,
    );
  }, [pulse]);

  const pulseProps = useAnimatedProps(() => ({
    opacity: pulse.value,
  }));

  return (
    <Svg width={size} height={size} viewBox="0 0 28 28" fill="none">
      <Path
        d="M3.5 14.5H7.8L10.5 7.5L14.5 20.5L17.8 11.5L20.2 14.5H24.5"
        stroke={color}
        strokeOpacity={0.28}
        strokeWidth={2}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <AnimatedPath
        d="M3.5 14.5H7.8L10.5 7.5L14.5 20.5L17.8 11.5L20.2 14.5H24.5"
        stroke={color}
        strokeWidth={2}
        strokeLinecap="round"
        strokeLinejoin="round"
        animatedProps={pulseProps}
      />
    </Svg>
  );
}

/**
 * Sparkles icon with twinkling star rays inside a fixed frame.
 */
export function AnimatedSparklesIcon({ size = 18, color }: IconProps) {
  const twinkle = useSharedValue(0.35);

  useEffect(() => {
    twinkle.value = withRepeat(
      withSequence(
        withTiming(1, { duration: 1100, easing: Easing.inOut(Easing.ease) }),
        withTiming(0.35, { duration: 1100, easing: Easing.inOut(Easing.ease) }),
      ),
      -1,
      false,
    );
  }, [twinkle]);

  const starProps = useAnimatedProps(() => ({
    opacity: twinkle.value,
  }));

  return (
    <Svg width={size} height={size} viewBox="0 0 28 28" fill="none">
      <Path
        d="M12.5 5L14.4 10.6L20 12.5L14.4 14.4L12.5 20L10.6 14.4L5 12.5L10.6 10.6L12.5 5Z"
        fill={color}
        fillOpacity={0.16}
        stroke={color}
        strokeWidth={1.8}
        strokeLinejoin="round"
      />
      <AnimatedPath
        d="M21 5.5L21.9 8.1L24.5 9L21.9 9.9L21 12.5L20.1 9.9L17.5 9L20.1 8.1L21 5.5Z"
        fill={color}
        animatedProps={starProps}
      />
    </Svg>
  );
}

/**
 * Bell icon with damped pendulum ring motion & wave arcs when active.
 */
export function AnimatedBellIcon({ size = 20, color, active = false }: IconProps) {
  const swing = useSharedValue(0);
  const wave = useSharedValue(active ? 0.3 : 0);

  useEffect(() => {
    if (active) {
      swing.value = withRepeat(
        withSequence(
          withTiming(-13, { duration: 130 }),
          withTiming(11, { duration: 130 }),
          withTiming(-8, { duration: 130 }),
          withTiming(5, { duration: 130 }),
          withTiming(0, { duration: 160 }),
          withTiming(0, { duration: 1800 }),
        ),
        -1,
        false,
      );
      wave.value = withRepeat(
        withSequence(
          withTiming(0.95, { duration: 500 }),
          withTiming(0.2, { duration: 800 }),
          withTiming(0.2, { duration: 1200 }),
        ),
        -1,
        false,
      );
    } else {
      swing.value = withRepeat(
        withSequence(
          withTiming(-5, { duration: 220 }),
          withTiming(5, { duration: 220 }),
          withTiming(0, { duration: 240 }),
          withTiming(0, { duration: 4200 }),
        ),
        -1,
        false,
      );
      wave.value = 0;
    }
  }, [active, swing, wave]);

  const bellStyle = useAnimatedStyle(() => ({
    transform: [{ rotate: `${swing.value}deg` }],
  }));

  const waveProps = useAnimatedProps(() => ({
    opacity: wave.value,
  }));

  return (
    <Animated.View style={[{ width: size, height: size }, bellStyle]}>
      <Svg width={size} height={size} viewBox="0 0 28 28" fill="none">
        <AnimatedPath
          d="M5.2 9.2C4.2 10.6 3.7 12.2 3.7 13.9M22.8 9.2C23.8 10.6 24.3 12.2 24.3 13.9"
          stroke={color}
          strokeWidth={1.7}
          strokeLinecap="round"
          animatedProps={waveProps}
        />
        <Path d="M14 4.2V5.4" stroke={color} strokeWidth={2} strokeLinecap="round" />
        <Path
          d="M8.5 12.2C8.5 9.1 10.9 6.6 14 6.6C17.1 6.6 19.5 9.1 19.5 12.2V16.4L21.3 18.8C21.6 19.2 21.3 19.8 20.8 19.8H7.2C6.7 19.8 6.4 19.2 6.7 18.8L8.5 16.4V12.2Z"
          fill={color}
          fillOpacity={active ? 0.18 : 0.1}
          stroke={color}
          strokeWidth={1.9}
          strokeLinejoin="round"
        />
        <Path
          d="M11.8 21.6C12.2 22.8 13.1 23.4 14 23.4C14.9 23.4 15.8 22.8 16.2 21.6"
          stroke={color}
          strokeWidth={1.9}
          strokeLinecap="round"
        />
      </Svg>
    </Animated.View>
  );
}

/**
 * Ticket icon with floating animated + action badge inside.
 */
export function AnimatedTicketPlusIcon({ size = 20, color }: IconProps) {
  const pulse = useSharedValue(0.45);
  const floatY = useSharedValue(0);

  useEffect(() => {
    pulse.value = withRepeat(
      withSequence(
        withTiming(1, { duration: 1000, easing: Easing.inOut(Easing.ease) }),
        withTiming(0.45, { duration: 1000, easing: Easing.inOut(Easing.ease) }),
      ),
      -1,
      false,
    );
    floatY.value = withRepeat(
      withSequence(
        withTiming(-1.2, { duration: 1300, easing: Easing.inOut(Easing.ease) }),
        withTiming(1, { duration: 1300, easing: Easing.inOut(Easing.ease) }),
      ),
      -1,
      false,
    );
  }, [pulse, floatY]);

  const lineProps = useAnimatedProps(() => ({
    opacity: pulse.value,
  }));

  const cardProps = useAnimatedProps(() => ({
    y: 7.5 + floatY.value,
  }));

  return (
    <Svg width={size} height={size} viewBox="0 0 28 28" fill="none">
      <AnimatedRect
        x={4.5}
        width={19}
        height={13}
        rx={3}
        fill={color}
        fillOpacity={0.14}
        stroke={color}
        strokeWidth={1.9}
        animatedProps={cardProps}
      />
      <Path d="M8.5 12H13.5" stroke={color} strokeWidth={1.8} strokeLinecap="round" />
      <Path d="M8.5 15.8H11.5" stroke={color} strokeWidth={1.8} strokeLinecap="round" />
      <AnimatedPath
        d="M18 11.5V16.5M15.5 14H20.5"
        stroke={color}
        strokeWidth={2}
        strokeLinecap="round"
        animatedProps={lineProps}
      />
    </Svg>
  );
}

/**
 * Workflow nodes with a live execution signal gliding across the connector.
 */
export function AnimatedWorkflowIcon({ size = 20, color }: IconProps) {
  const step = useSharedValue(0);

  useEffect(() => {
    step.value = withRepeat(
      withTiming(1, { duration: 1800, easing: Easing.inOut(Easing.ease) }),
      -1,
      false,
    );
  }, [step]);

  const packetProps = useAnimatedProps(() => ({
    cx: 8 + step.value * 12,
    cy: 14 + Math.sin(step.value * Math.PI) * -4,
  }));

  return (
    <Svg width={size} height={size} viewBox="0 0 28 28" fill="none">
      <Path
        d="M8.5 8.5H13.5C15.2 8.5 16.5 9.8 16.5 11.5V16.5C16.5 18.2 17.8 19.5 19.5 19.5H20"
        stroke={color}
        strokeWidth={1.8}
        strokeLinecap="round"
      />
      <Rect
        x={4}
        y={5.5}
        width={6}
        height={6}
        rx={2}
        fill={color}
        fillOpacity={0.18}
        stroke={color}
        strokeWidth={1.8}
      />
      <Rect
        x={18}
        y={16.5}
        width={6}
        height={6}
        rx={2}
        fill={color}
        fillOpacity={0.18}
        stroke={color}
        strokeWidth={1.8}
      />
      <AnimatedCircle r={2.3} fill={color} animatedProps={packetProps} />
    </Svg>
  );
}

/**
 * Document extraction icon with an active laser scan beam sweeping up & down.
 */
export function AnimatedScanIcon({ size = 20, color }: IconProps) {
  const beamY = useSharedValue(9);

  useEffect(() => {
    beamY.value = withRepeat(
      withSequence(
        withTiming(19, { duration: 1200, easing: Easing.inOut(Easing.ease) }),
        withTiming(9, { duration: 1200, easing: Easing.inOut(Easing.ease) }),
      ),
      -1,
      false,
    );
  }, [beamY]);

  const beamProps = useAnimatedProps(() => ({
    y1: beamY.value,
    y2: beamY.value,
  }));

  return (
    <Svg width={size} height={size} viewBox="0 0 28 28" fill="none">
      <Path
        d="M7 6.5C7 5.4 7.9 4.5 9 4.5H16.5L21 9V21.5C21 22.6 20.1 23.5 19 23.5H9C7.9 23.5 7 22.6 7 21.5V6.5Z"
        fill={color}
        fillOpacity={0.12}
        stroke={color}
        strokeWidth={1.8}
        strokeLinejoin="round"
      />
      <Path d="M10.5 12H17.5M10.5 15.8H15.5" stroke={color} strokeOpacity={0.35} strokeWidth={1.6} strokeLinecap="round" />
      <AnimatedLine
        x1={5.5}
        x2={22.5}
        stroke={color}
        strokeWidth={2}
        strokeLinecap="round"
        animatedProps={beamProps}
      />
    </Svg>
  );
}

/**
 * AI Chat bubble with 3 sequential animated thinking dots inside.
 */
export function AnimatedChatIcon({ size = 20, color }: IconProps) {
  const dot1 = useSharedValue(0.35);
  const dot2 = useSharedValue(0.35);
  const dot3 = useSharedValue(0.35);

  useEffect(() => {
    const pulseDot = (delayMs: number, target: { value: number }) => {
      target.value = withDelay(
        delayMs,
        withRepeat(
          withSequence(
            withTiming(1, { duration: 420 }),
            withTiming(0.35, { duration: 600 }),
            withTiming(0.35, { duration: 300 }),
          ),
          -1,
          false,
        ),
      );
    };
    pulseDot(0, dot1);
    pulseDot(220, dot2);
    pulseDot(440, dot3);
  }, [dot1, dot2, dot3]);

  const d1Props = useAnimatedProps(() => ({ opacity: dot1.value }));
  const d2Props = useAnimatedProps(() => ({ opacity: dot2.value }));
  const d3Props = useAnimatedProps(() => ({ opacity: dot3.value }));

  return (
    <Svg width={size} height={size} viewBox="0 0 28 28" fill="none">
      <Path
        d="M5.5 7.5C5.5 6.1 6.6 5 8 5H20C21.4 5 22.5 6.1 22.5 7.5V16.5C22.5 17.9 21.4 19 20 19H11L6.5 23V19C5.9 18.4 5.5 17.5 5.5 16.5V7.5Z"
        fill={color}
        fillOpacity={0.14}
        stroke={color}
        strokeWidth={1.8}
        strokeLinejoin="round"
      />
      <AnimatedCircle cx={10.2} cy={12} r={1.45} fill={color} animatedProps={d1Props} />
      <AnimatedCircle cx={14} cy={12} r={1.45} fill={color} animatedProps={d2Props} />
      <AnimatedCircle cx={17.8} cy={12} r={1.45} fill={color} animatedProps={d3Props} />
    </Svg>
  );
}

/**
 * 2x2 grid menu icon for More with diagonal highlight wave animation inside.
 */
export function AnimatedGridIcon({ size = 18, color }: IconProps) {
  const waveA = useSharedValue(0.18);
  const waveB = useSharedValue(0.65);

  useEffect(() => {
    waveA.value = withRepeat(
      withSequence(
        withTiming(0.75, { duration: 1100, easing: Easing.inOut(Easing.ease) }),
        withTiming(0.18, { duration: 1100, easing: Easing.inOut(Easing.ease) }),
      ),
      -1,
      false,
    );
    waveB.value = withRepeat(
      withSequence(
        withTiming(0.18, { duration: 1100, easing: Easing.inOut(Easing.ease) }),
        withTiming(0.75, { duration: 1100, easing: Easing.inOut(Easing.ease) }),
      ),
      -1,
      false,
    );
  }, [waveA, waveB]);

  const propsA = useAnimatedProps(() => ({ fillOpacity: waveA.value }));
  const propsB = useAnimatedProps(() => ({ fillOpacity: waveB.value }));

  return (
    <Svg width={size} height={size} viewBox="0 0 28 28" fill="none">
      <AnimatedRect
        x={4.5}
        y={4.5}
        width={8}
        height={8}
        rx={2.5}
        fill={color}
        stroke={color}
        strokeWidth={1.8}
        animatedProps={propsA}
      />
      <AnimatedRect
        x={15.5}
        y={4.5}
        width={8}
        height={8}
        rx={2.5}
        fill={color}
        stroke={color}
        strokeWidth={1.8}
        animatedProps={propsB}
      />
      <AnimatedRect
        x={4.5}
        y={15.5}
        width={8}
        height={8}
        rx={2.5}
        fill={color}
        stroke={color}
        strokeWidth={1.8}
        animatedProps={propsB}
      />
      <AnimatedRect
        x={15.5}
        y={15.5}
        width={8}
        height={8}
        rx={2.5}
        fill={color}
        stroke={color}
        strokeWidth={1.8}
        animatedProps={propsA}
      />
    </Svg>
  );
}
