import React, { useEffect, useRef } from 'react';
import { View, Text, StyleSheet, Animated } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useNavigation, useRoute, RouteProp } from '@react-navigation/native';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';
import LinearGradient from 'react-native-linear-gradient';
import Icon from 'react-native-vector-icons/Feather';

import { Colors, Typography, Spacing, Radii } from '../../theme';
import Button from '../atoms/Button';
import type { RootStackParamList } from '../../types';

type RouteType = RouteProp<RootStackParamList, 'OrderSuccess'>;

/**
 * SCREEN: OrderSuccessScreen — SRP: success state only
 */
const OrderSuccessScreen = () => {
  const insets     = useSafeAreaInsets();
  const navigation = useNavigation<NativeStackNavigationProp<RootStackParamList>>();
  const { order }  = useRoute<RouteType>().params;

  // Entrance animation
  const scale   = useRef(new Animated.Value(0.5)).current;
  const opacity = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    Animated.parallel([
      Animated.spring(scale,   { toValue: 1, friction: 5, useNativeDriver: true }),
      Animated.timing(opacity, { toValue: 1, duration: 400, useNativeDriver: true }),
    ]).start();
  }, [scale, opacity]);

  return (
    <View style={[styles.root, { paddingTop: insets.top, paddingBottom: insets.bottom }]}>
      <LinearGradient
        colors={[Colors.ink, 'rgba(201,169,110,0.06)', Colors.ink]}
        style={styles.bg}
      />

      <Animated.View style={[styles.card, { transform: [{ scale }], opacity }]}>
        {/* Icon */}
        <View style={styles.iconWrap}>
          <Icon name="check-circle" size={56} color={Colors.sage} />
        </View>

        <Text style={styles.title}>Booking Confirmed!</Text>
        <Text style={styles.subtitle}>
          Thank you for choosing LensCraft. Your session is booked.
        </Text>

        {/* Order number */}
        <View style={styles.orderNumWrap}>
          <Text style={styles.orderNumLabel}>ORDER NUMBER</Text>
          <Text style={styles.orderNum}>{order.orderNumber}</Text>
        </View>

        {/* Total */}
        <View style={styles.totalWrap}>
          <Text style={styles.totalLabel}>Total Paid</Text>
          <Text style={styles.totalVal}>${order.pricing.total.toFixed(2)}</Text>
        </View>

        <Text style={styles.note}>
          We'll reach out within 24 hours to confirm your session details and discuss any specifics.
        </Text>

        {/* Actions */}
        <View style={styles.actions}>
          <Button
            variant="primary"
            size="lg"
            fullWidth
            onPress={() => navigation.navigate('MainTabs', { screen: 'Orders' } as any)}
          >
            View My Orders
          </Button>
          <Button
            variant="ghost"
            size="md"
            fullWidth
            onPress={() => navigation.navigate('MainTabs', { screen: 'Home' } as any)}
          >
            Return Home
          </Button>
        </View>
      </Animated.View>
    </View>
  );
};

const styles = StyleSheet.create({
  root: {
    flex:           1,
    backgroundColor: Colors.ink,
    alignItems:     'center',
    justifyContent: 'center',
    padding:        Spacing['6'],
  },
  bg: {
    position: 'absolute',
    top: 0, left: 0, right: 0, bottom: 0,
  },
  card: {
    width:           '100%',
    backgroundColor: Colors.inkSoft,
    borderRadius:    Radii.xl,
    borderWidth:     1,
    borderColor:     'rgba(201,169,110,0.2)',
    padding:         Spacing['8'],
    alignItems:      'center',
    gap:             Spacing['5'],
  },
  iconWrap: {
    width:           88,
    height:          88,
    borderRadius:    44,
    backgroundColor: 'rgba(90,158,122,0.12)',
    alignItems:      'center',
    justifyContent:  'center',
    borderWidth:     1,
    borderColor:     'rgba(90,158,122,0.3)',
  },
  title: {
    fontFamily:  Typography.display,
    fontSize:    Typography['2xl'],
    fontWeight:  '300',
    color:       Colors.parchment,
    textAlign:   'center',
  },
  subtitle: {
    fontSize:   Typography.sm,
    color:      Colors.parchmentDim,
    opacity:    0.7,
    textAlign:  'center',
    lineHeight: Typography.sm * 1.6,
  },
  orderNumWrap: {
    alignItems:      'center',
    backgroundColor: 'rgba(201,169,110,0.08)',
    borderWidth:     1,
    borderColor:     'rgba(201,169,110,0.25)',
    borderRadius:    Radii.md,
    paddingVertical: Spacing['3'],
    paddingHorizontal: Spacing['6'],
    gap:             Spacing['1'],
    width:           '100%',
  },
  orderNumLabel: {
    fontSize:      Typography.xs,
    letterSpacing: 1.2,
    color:         Colors.parchmentDim,
    opacity:       0.5,
    fontWeight:    '600',
  },
  orderNum: {
    fontFamily:    Typography.mono,
    fontSize:      Typography.lg,
    color:         Colors.gold,
    letterSpacing: 0.5,
  },
  totalWrap: {
    flexDirection:  'row',
    justifyContent: 'space-between',
    alignItems:     'center',
    width:          '100%',
    paddingVertical: Spacing['3'],
    borderTopWidth:  1,
    borderTopColor:  Colors.inkMuted,
    borderBottomWidth: 1,
    borderBottomColor: Colors.inkMuted,
  },
  totalLabel: {
    fontSize: Typography.base,
    color:    Colors.parchmentDim,
    opacity:  0.7,
  },
  totalVal: {
    fontFamily: Typography.display,
    fontSize:   Typography.xl,
    color:      Colors.parchment,
  },
  note: {
    fontSize:   Typography.xs,
    color:      Colors.parchmentDim,
    opacity:    0.55,
    textAlign:  'center',
    lineHeight: Typography.xs * 1.7,
  },
  actions: { width: '100%', gap: Spacing['3'] },
});

export default OrderSuccessScreen;
