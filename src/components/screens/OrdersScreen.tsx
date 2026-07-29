import React, { useEffect } from 'react';
import {
  View, Text, StyleSheet, FlatList,
  TouchableOpacity,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useNavigation } from '@react-navigation/native';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';
import Icon from 'react-native-vector-icons/Feather';

import { Colors, Typography, Spacing, Radii, Shadows } from '../../theme';
import { useOrder, useAuth } from '../../hooks';
import Button from '../atoms/Button';
import { SkeletonList } from '../atoms/Skeleton';
import type { Order, RootStackParamList } from '../../types';

const STATUS_CFG: Record<string, { icon: string; color: string; label: string }> = {
  pending:      { icon: 'clock',         color: Colors.gold,    label: 'Pending' },
  confirmed:    { icon: 'check-circle',  color: Colors.sage,    label: 'Confirmed' },
  'in-progress':{ icon: 'loader',        color: Colors.gold,    label: 'In Progress' },
  completed:    { icon: 'check-circle',  color: Colors.success, label: 'Completed' },
  cancelled:    { icon: 'x-circle',      color: Colors.error,   label: 'Cancelled' },
};

/**
 * SCREEN: OrdersScreen — SRP: display order history
 */
const OrdersScreen = () => {
  const insets     = useSafeAreaInsets();
  const navigation = useNavigation<NativeStackNavigationProp<RootStackParamList>>();
  const { isAuthenticated } = useAuth();
  const { orders, isLoading, loadOrders } = useOrder();

  useEffect(() => {
    if (isAuthenticated) loadOrders();
  }, [isAuthenticated, loadOrders]);

  if (!isAuthenticated) {
    return (
      <View style={[styles.root, { paddingTop: insets.top }]}>
        <View style={styles.header}>
          <Text style={styles.headerTitle}>My Bookings</Text>
        </View>
        <View style={styles.gate}>
          <Icon name="lock" size={40} color={Colors.inkMuted} />
          <Text style={styles.gateTitle}>Sign in to view bookings</Text>
          <Button variant="primary" size="md"
            onPress={() => navigation.navigate('Login')}>
            Sign In
          </Button>
        </View>
      </View>
    );
  }

  const renderOrder = ({ item: order }: { item: Order }) => {
    const cfg = STATUS_CFG[order.status] ?? STATUS_CFG.pending;
    return (
      <View style={styles.orderCard}>
        {/* Card header */}
        <View style={styles.cardHeader}>
          <View>
            <Text style={styles.orderNum}>{order.orderNumber}</Text>
            <Text style={styles.orderDate}>
              {new Date(order.createdAt).toLocaleDateString('en-US', {
                month: 'long', day: 'numeric', year: 'numeric',
              })}
            </Text>
          </View>
          <View style={[styles.statusBadge, { borderColor: cfg.color }]}>
            <Icon name={cfg.icon} size={11} color={cfg.color} />
            <Text style={[styles.statusText, { color: cfg.color }]}>{cfg.label}</Text>
          </View>
        </View>

        {/* Items */}
        <View style={styles.itemsList}>
          {order.items.map(item => (
            <View key={item._id} style={styles.itemRow}>
              <Text style={styles.itemName} numberOfLines={1}>{item.name}</Text>
              <Text style={styles.itemQty}>×{item.quantity}</Text>
              <Text style={styles.itemPrice}>
                ${(item.price * item.quantity).toLocaleString()}
              </Text>
            </View>
          ))}
        </View>

        {/* Footer */}
        <View style={styles.cardFooter}>
          <View>
            <Text style={styles.totalLabel}>Total Paid</Text>
            <Text style={styles.totalVal}>${order.pricing.total.toFixed(2)}</Text>
          </View>
          {order.bookingDetails?.preferredDate && (
            <Text style={styles.bookingDate}>
              📅 {new Date(order.bookingDetails.preferredDate).toLocaleDateString('en-US', {
                month: 'short', day: 'numeric', year: 'numeric',
              })}
            </Text>
          )}
        </View>
      </View>
    );
  };

  return (
    <View style={[styles.root, { paddingTop: insets.top }]}>
      <View style={styles.header}>
        <Text style={styles.headerTitle}>My Bookings</Text>
        <Text style={styles.headerSub}>
          {orders.length} booking{orders.length !== 1 ? 's' : ''}
        </Text>
      </View>

      {isLoading ? (
        <SkeletonList count={3} />
      ) : orders.length === 0 ? (
        <View style={styles.empty}>
          <Icon name="package" size={44} color={Colors.inkMuted} />
          <Text style={styles.emptyTitle}>No bookings yet</Text>
          <Text style={styles.emptySub}>
            Your confirmed sessions will appear here
          </Text>
          <Button variant="secondary" size="md"
            onPress={() => navigation.navigate('MainTabs', { screen: 'Services' } as any)}>
            Browse Services
          </Button>
        </View>
      ) : (
        <FlatList
          data={orders}
          renderItem={renderOrder}
          keyExtractor={o => o._id}
          contentContainerStyle={styles.list}
          showsVerticalScrollIndicator={false}
          onRefresh={loadOrders}
          refreshing={isLoading}
        />
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: Colors.ink },

  header: {
    paddingHorizontal: Spacing['4'],
    paddingVertical:   Spacing['4'],
    borderBottomWidth: 1,
    borderBottomColor: Colors.inkMuted,
  },
  headerTitle: {
    fontFamily:  Typography.display,
    fontSize:    Typography['2xl'],
    fontWeight:  '300',
    color:       Colors.parchment,
  },
  headerSub: {
    fontSize: Typography.xs,
    color:    Colors.parchmentDim,
    opacity:  0.5,
    marginTop: 2,
  },

  gate: {
    flex: 1, alignItems: 'center', justifyContent: 'center', gap: Spacing['5'],
  },
  gateTitle: {
    fontFamily: Typography.display, fontSize: Typography.xl,
    fontWeight: '300', color: Colors.parchment,
  },

  list: { padding: Spacing['4'], gap: Spacing['4'] },

  /* Order card */
  orderCard: {
    backgroundColor: Colors.inkSoft,
    borderRadius:    Radii.lg,
    borderWidth:     1,
    borderColor:     Colors.inkMuted,
    overflow:        'hidden',
    ...Shadows.sm,
  },
  cardHeader: {
    flexDirection:     'row',
    justifyContent:    'space-between',
    alignItems:        'flex-start',
    padding:           Spacing['4'],
    borderBottomWidth: 1,
    borderBottomColor: Colors.inkMuted,
  },
  orderNum: {
    fontFamily:    Typography.mono,
    fontSize:      Typography.sm,
    color:         Colors.gold,
    letterSpacing: 0.4,
  },
  orderDate: {
    fontSize:  Typography.xs,
    color:     Colors.parchmentDim,
    opacity:   0.5,
    marginTop: 3,
  },
  statusBadge: {
    flexDirection:   'row',
    alignItems:      'center',
    gap:             Spacing['1'],
    borderWidth:     1,
    borderRadius:    Radii.full,
    paddingVertical: 3,
    paddingHorizontal: Spacing['2'],
  },
  statusText: {
    fontSize:   Typography.xs,
    fontWeight: '600',
    letterSpacing: 0.3,
  },

  /* Items */
  itemsList: {
    padding:    Spacing['4'],
    gap:        Spacing['2'],
  },
  itemRow: {
    flexDirection:  'row',
    alignItems:     'center',
    gap:            Spacing['2'],
  },
  itemName:  { flex: 1, fontSize: Typography.sm, color: Colors.parchmentDim },
  itemQty:   { fontSize: Typography.xs, color: Colors.parchmentDim, opacity: 0.5 },
  itemPrice: { fontSize: Typography.sm, color: Colors.parchment, fontWeight: '500', minWidth: 64, textAlign: 'right' },

  /* Footer */
  cardFooter: {
    flexDirection:    'row',
    justifyContent:   'space-between',
    alignItems:       'center',
    padding:          Spacing['4'],
    borderTopWidth:   1,
    borderTopColor:   Colors.inkMuted,
    backgroundColor:  'rgba(255,255,255,0.01)',
  },
  totalLabel: {
    fontSize:      Typography.xs,
    color:         Colors.parchmentDim,
    opacity:       0.55,
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  totalVal: {
    fontFamily: Typography.display,
    fontSize:   Typography.xl,
    color:      Colors.parchment,
  },
  bookingDate: {
    fontSize: Typography.xs,
    color:    Colors.parchmentDim,
    opacity:  0.6,
  },

  /* Empty */
  empty: {
    flex: 1, alignItems: 'center', justifyContent: 'center', gap: Spacing['4'], padding: Spacing['8'],
  },
  emptyTitle: {
    fontFamily: Typography.display, fontSize: Typography.xl,
    fontWeight: '300', color: Colors.parchment,
  },
  emptySub: {
    fontSize: Typography.sm, color: Colors.parchmentDim,
    opacity: 0.6, textAlign: 'center',
  },
});

export default OrdersScreen;
