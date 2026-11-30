import React, { useEffect, useRef, useState } from 'react';
import { Animated, Easing, Pressable, Text, View } from 'react-native';
import { C } from '../appTheme';

export function FadeIn({ delay = 0, distance = 16, style, children }) {
  const v = useRef(new Animated.Value(0)).current;
  useEffect(() => {
    Animated.timing(v, { toValue: 1, duration: 520, delay, easing: Easing.out(Easing.cubic), useNativeDriver: true }).start();
  }, []);
  return (
    <Animated.View style={[style, {
      opacity: v,
      transform: [{ translateY: v.interpolate({ inputRange: [0, 1], outputRange: [distance, 0] }) }],
    }]}>
      {children}
    </Animated.View>
  );
}

export function Drift({ dx = 12, dy = 12, duration = 5000, style, children }) {
  const v = useRef(new Animated.Value(0)).current;
  useEffect(() => {
    const loop = Animated.loop(Animated.sequence([
      Animated.timing(v, { toValue: 1, duration, easing: Easing.inOut(Easing.sin), useNativeDriver: true }),
      Animated.timing(v, { toValue: 0, duration, easing: Easing.inOut(Easing.sin), useNativeDriver: true }),
    ]));
    loop.start();
    return () => loop.stop();
  }, []);
  return (
    <Animated.View style={[style, {
      transform: [
        { translateX: v.interpolate({ inputRange: [0, 1], outputRange: [-dx, dx] }) },
        { translateY: v.interpolate({ inputRange: [0, 1], outputRange: [dy, -dy] }) },
      ],
    }]}>
      {children}
    </Animated.View>
  );
}

export function ScalePress({ onPress, disabled, style, outerStyle, to = 0.95, hitSlop, children }) {
  const v = useRef(new Animated.Value(1)).current;
  const go = (t) => Animated.spring(v, { toValue: t, useNativeDriver: true, speed: 40, bounciness: 6 }).start();
  return (
    <Pressable onPress={onPress} disabled={disabled} hitSlop={hitSlop} style={outerStyle}
      onPressIn={() => go(to)} onPressOut={() => go(1)}>
      <Animated.View style={[style, { transform: [{ scale: v }] }]}>{children}</Animated.View>
    </Pressable>
  );
}

export function Pop({ style, children }) {
  const v = useRef(new Animated.Value(0.3)).current;
  useEffect(() => {
    Animated.spring(v, { toValue: 1, useNativeDriver: true, speed: 12, bounciness: 14 }).start();
  }, []);
  return <Animated.View style={[style, { transform: [{ scale: v }] }]}>{children}</Animated.View>;
}

export function CountUp({ value, format, style, ...rest }) {
  const target = Number(value || 0);
  const v = useRef(new Animated.Value(0)).current;
  const [text, setText] = useState(format(0));
  useEffect(() => {
    const id = v.addListener(({ value: x }) => setText(format(x)));
    return () => v.removeListener(id);
  }, []);
  useEffect(() => {
    Animated.timing(v, { toValue: target, duration: 1000, easing: Easing.out(Easing.cubic), useNativeDriver: false }).start();
  }, [target]);
  return <Text style={style} {...rest}>{text}</Text>;
}

export function Shimmer() {
  const v = useRef(new Animated.Value(0)).current;
  const [w, setW] = useState(0);
  useEffect(() => {
    const loop = Animated.loop(Animated.sequence([
      Animated.delay(2600),
      Animated.timing(v, { toValue: 1, duration: 1500, easing: Easing.inOut(Easing.quad), useNativeDriver: true }),
    ]));
    loop.start();
    return () => loop.stop();
  }, []);
  return (
    <View pointerEvents="none" onLayout={(e) => setW(e.nativeEvent.layout.width)}
      style={{ position: 'absolute', top: 0, left: 0, right: 0, bottom: 0, overflow: 'hidden' }}>
      <Animated.View style={{
        position: 'absolute', top: -40, bottom: -40, width: 60, backgroundColor: 'rgba(255,255,255,0.07)',
        transform: [
          { translateX: v.interpolate({ inputRange: [0, 1], outputRange: [-120, w + 120] }) },
          { rotate: '18deg' },
        ],
      }} />
    </View>
  );
}

export function PulseRing({ size = 92 }) {
  const v = useRef(new Animated.Value(0)).current;
  useEffect(() => {
    const loop = Animated.loop(Animated.timing(v, { toValue: 1, duration: 2600, easing: Easing.out(Easing.quad), useNativeDriver: true }));
    loop.start();
    return () => loop.stop();
  }, []);
  return (
    <Animated.View pointerEvents="none" style={{
      position: 'absolute', width: size, height: size, borderRadius: size / 2,
      borderWidth: 1.5, borderColor: C.gold,
      opacity: v.interpolate({ inputRange: [0, 1], outputRange: [0.6, 0] }),
      transform: [{ scale: v.interpolate({ inputRange: [0, 1], outputRange: [1, 1.7] }) }],
    }} />
  );
}

const COINS = [
  { left: 8, size: 22, duration: 7000, delay: 0 },
  { left: 22, size: 14, duration: 9000, delay: 2500 },
  { left: 38, size: 26, duration: 8000, delay: 1200 },
  { left: 58, size: 16, duration: 9500, delay: 3800 },
  { left: 72, size: 24, duration: 7500, delay: 600 },
  { left: 86, size: 15, duration: 8800, delay: 3000 },
];

function Coin({ left, size, duration, delay, travel }) {
  const v = useRef(new Animated.Value(0)).current;
  useEffect(() => {
    const anim = Animated.sequence([
      Animated.delay(delay),
      Animated.loop(Animated.timing(v, { toValue: 1, duration, easing: Easing.linear, useNativeDriver: true })),
    ]);
    anim.start();
    return () => anim.stop();
  }, []);
  return (
    <Animated.View style={{
      position: 'absolute', bottom: -size, left: `${left}%`, width: size, height: size, borderRadius: size / 2,
      borderWidth: 1.5, borderColor: C.gold, backgroundColor: 'rgba(200,160,74,0.14)',
      alignItems: 'center', justifyContent: 'center',
      opacity: v.interpolate({ inputRange: [0, 0.15, 0.8, 1], outputRange: [0, 0.75, 0.75, 0] }),
      transform: [
        { translateY: v.interpolate({ inputRange: [0, 1], outputRange: [0, -travel] }) },
        { translateX: v.interpolate({ inputRange: [0, 0.5, 1], outputRange: [0, 10, -6] }) },
      ],
    }}>
      <Text style={{ color: C.gold, fontSize: size * 0.55, fontWeight: '800' }}>₱</Text>
    </Animated.View>
  );
}

export function CoinField({ travel = 380 }) {
  return (
    <View pointerEvents="none" style={{ position: 'absolute', top: 0, left: 0, right: 0, bottom: 0 }}>
      {COINS.map((c, i) => <Coin key={i} travel={travel} {...c} />)}
    </View>
  );
}
