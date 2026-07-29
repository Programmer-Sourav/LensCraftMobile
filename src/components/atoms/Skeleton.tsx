import React, { useEffect, useRef, memo } from 'react';
import { View, Animated, StyleSheet, Dimensions } from 'react-native';
import { Colors, Radii, Spacing } from '../../theme';

const { width: SCREEN_WIDTH } = Dimensions.get('window');
const CARD_WIDTH = (SCREEN_WIDTH - Spacing['4'] * 3) / 2;

/**
 * ATOM: SkeletonCard — shimmer placeholder during loading
 * Prevents layout shift — matches ProductCard dimensions exactly
 */
export const SkeletonCard = memo(() => {
  const shimmer = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    const anim = Animated.loop(
      Animated.sequence([
        Animated.timing(shimmer, { toValue: 1, duration: 1000, useNativeDriver: true }),
        Animated.timing(shimmer, { toValue: 0, duration: 1000, useNativeDriver: true }),
      ]),
    );
    anim.start();
    return () => anim.stop();
  }, [shimmer]);

  const opacity = shimmer.interpolate({
    inputRange:  [0, 1],
    outputRange: [0.4, 0.8],
  });

  return (
    <View style={styles.card}>
      <Animated.View style={[styles.image, { opacity }]} />
      <View style={styles.body}>
        <Animated.View style={[styles.line, styles.lineShort, { opacity }]} />
        <Animated.View style={[styles.line, { opacity }]} />
        <Animated.View style={[styles.line, styles.lineMid, { opacity }]} />
        <View style={styles.footer}>
          <Animated.View style={[styles.price, { opacity }]} />
          <Animated.View style={[styles.btn, { opacity }]} />
        </View>
      </View>
    </View>
  );
});

SkeletonCard.displayName = 'SkeletonCard';

export const SkeletonList = memo(({ count = 6 }: { count?: number }) => (
  <View style={styles.grid}>
    {Array.from({ length: count }, (_, i) => <SkeletonCard key={i} />)}
  </View>
));

SkeletonList.displayName = 'SkeletonList';

const BG = Colors.inkMuted;

const styles = StyleSheet.create({
  grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: Spacing['3'],
    padding: Spacing['4'],
  },
  card: {
    width: CARD_WIDTH,
    backgroundColor: Colors.inkSoft,
    borderRadius: Radii.lg,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: Colors.inkMuted,
  },
  image: {
    width: '100%',
    height: CARD_WIDTH * 1.2,
    backgroundColor: BG,
  },
  body: {
    padding: Spacing['3'],
    gap: Spacing['2'],
  },
  line: {
    height: 12,
    backgroundColor: BG,
    borderRadius: Radii.sm,
  },
  lineShort: { width: '40%' },
  lineMid:   { width: '60%' },
  footer: {
    flexDirection:  'row',
    justifyContent: 'space-between',
    alignItems:     'center',
    marginTop: Spacing['2'],
  },
  price: {
    width: 60,
    height: 20,
    backgroundColor: BG,
    borderRadius: Radii.sm,
  },
  btn: {
    width: 72,
    height: 32,
    backgroundColor: BG,
    borderRadius: Radii.sm,
  },
});
