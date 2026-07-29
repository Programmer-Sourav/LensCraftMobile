import React, { useCallback } from 'react';
import {
  View, Text, StyleSheet, FlatList, TouchableOpacity,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useNavigation } from '@react-navigation/native';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';
import LinearGradient from 'react-native-linear-gradient';
import Icon from 'react-native-vector-icons/Feather';

import { Colors, Typography, Spacing, Radii, Shadows } from '../../theme';
import { useCart } from '../../hooks';
import CartItem from '../molecules/CartItem';
import Button from '../atoms/Button';
import type { CartItem as CartItemType, RootStackParamList } from '../../types';

/**
 * SCREEN: CartScreen
 * SRP: display cart items + summary + checkout trigger
 */
const CartScreen = () => {
  const insets     = useSafeAreaInsets();
  const navigation = useNavigation<NativeStackNavigationProp<RootStackParamList>>();
  const { items, total, count, clear } = useCart();

  const tax        = Math.round(total * 0.08 * 100) / 100;
  const orderTotal = total + tax;

  const renderItem = useCallback(
    ({ item }: { item: CartItemType }) => <CartItem item={item} />,
    [],
  );
  const keyExtractor = useCallback(
    (item: CartItemType) => item.product._id,
    [],
  );

  const EmptyCart = (
    <View style={styles.empty}>
      <View style={styles.emptyIconWrap}>
        <Icon name="shopping-cart" size={40} color={Colors.inkMuted} />
      </View>
      <Text style={styles.emptyTitle}>Your cart is empty</Text>
      <Text style={styles.emptySub}>
        Discover our photography services and book your session
      </Text>
      <Button
        variant="secondary"
        size="md"
        onPress={() =>
          navigation.navigate('MainTabs', { screen: 'Services' } as any)
        }
        style={styles.browseBtn}
      >
        Browse Services
      </Button>
    </View>
  );

  return (
    <View style={[styles.root, { paddingTop: insets.top }]}>
      {/* Header */}
      <View style={styles.header}>
        <View>
          <Text style={styles.headerTitle}>Your Cart</Text>
          {count > 0 && (
            <Text style={styles.headerSub}>{count} session{count !== 1 ? 's' : ''}</Text>
          )}
        </View>
        {count > 0 && (
          <TouchableOpacity onPress={clear} style={styles.clearBtn}>
            <Icon name="trash-2" size={16} color={Colors.error} />
            <Text style={styles.clearText}>Clear all</Text>
          </TouchableOpacity>
        )}
      </View>

      {items.length === 0 ? (
        EmptyCart
      ) : (
        <>
          <FlatList
            data={items}
            renderItem={renderItem}
            keyExtractor={keyExtractor}
            contentContainerStyle={styles.list}
            showsVerticalScrollIndicator={false}
            ItemSeparatorComponent={null}
          />

          {/* Order summary */}
          <View style={[styles.summary, { paddingBottom: insets.bottom + Spacing['3'] }]}>
            <LinearGradient
              colors={[Colors.inkSoft, 'rgba(201,169,110,0.04)']}
              style={styles.summaryGradient}
            >
              <View style={styles.summaryRows}>
                <View style={styles.summaryRow}>
                  <Text style={styles.summaryLabel}>Subtotal</Text>
                  <Text style={styles.summaryVal}>
                    ${total.toLocaleString('en-US', { minimumFractionDigits: 2 })}
                  </Text>
                </View>
                <View style={styles.summaryRow}>
                  <Text style={styles.summaryLabel}>Tax (8%)</Text>
                  <Text style={styles.summaryVal}>${tax.toFixed(2)}</Text>
                </View>
                <View style={[styles.summaryRow, styles.summaryTotal]}>
                  <Text style={styles.totalLabel}>Total</Text>
                  <Text style={styles.totalVal}>${orderTotal.toFixed(2)}</Text>
                </View>
              </View>

              <Button
                variant="primary"
                size="lg"
                fullWidth
                onPress={() => navigation.navigate('Checkout')}
                icon={
                  <Icon name="arrow-right" size={18} color={Colors.ink} />
                }
                iconPosition="right"
              >
                Proceed to Checkout
              </Button>

              <Text style={styles.guarantee}>
                🔒  Secure booking · Free cancellation within 48 hours
              </Text>
            </LinearGradient>
          </View>
        </>
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: Colors.ink },

  /* Header */
  header: {
    flexDirection:     'row',
    justifyContent:    'space-between',
    alignItems:        'center',
    paddingHorizontal: Spacing['4'],
    paddingVertical:   Spacing['4'],
    borderBottomWidth: 1,
    borderBottomColor: Colors.inkMuted,
  },
  headerTitle: {
    fontFamily:    Typography.display,
    fontSize:      Typography['2xl'],
    fontWeight:    '300',
    color:         Colors.parchment,
  },
  headerSub: {
    fontSize: Typography.xs,
    color:    Colors.parchmentDim,
    opacity:  0.55,
    marginTop: 2,
  },
  clearBtn: {
    flexDirection: 'row',
    alignItems:    'center',
    gap:           Spacing['1'],
    padding:       Spacing['2'],
  },
  clearText: {
    fontSize:  Typography.xs,
    color:     Colors.error,
    fontWeight: '500',
  },

  /* List */
  list: {
    paddingHorizontal: Spacing['4'],
    paddingTop:        Spacing['2'],
    paddingBottom:     Spacing['4'],
  },

  /* Empty */
  empty: {
    flex:       1,
    alignItems: 'center',
    justifyContent: 'center',
    padding:    Spacing['8'],
    gap:        Spacing['4'],
  },
  emptyIconWrap: {
    width:           88,
    height:          88,
    borderRadius:    44,
    backgroundColor: Colors.inkSoft,
    borderWidth:     1,
    borderColor:     Colors.inkMuted,
    alignItems:      'center',
    justifyContent:  'center',
  },
  emptyTitle: {
    fontFamily:  Typography.display,
    fontSize:    Typography.xl,
    fontWeight:  '300',
    color:       Colors.parchment,
  },
  emptySub: {
    fontSize:   Typography.sm,
    color:      Colors.parchmentDim,
    opacity:    0.6,
    textAlign:  'center',
    lineHeight: Typography.sm * 1.6,
  },
  browseBtn: { marginTop: Spacing['2'] },

  /* Summary */
  summary: {
    borderTopWidth:  1,
    borderTopColor:  Colors.inkMuted,
  },
  summaryGradient: {
    padding: Spacing['5'],
    gap:     Spacing['4'],
  },
  summaryRows: {
    gap: Spacing['2'],
  },
  summaryRow: {
    flexDirection:  'row',
    justifyContent: 'space-between',
    alignItems:     'center',
  },
  summaryLabel: {
    fontSize: Typography.sm,
    color:    Colors.parchmentDim,
    opacity:  0.7,
  },
  summaryVal: {
    fontSize:   Typography.sm,
    color:      Colors.parchmentDim,
    fontWeight: '500',
  },
  summaryTotal: {
    paddingTop:   Spacing['3'],
    marginTop:    Spacing['1'],
    borderTopWidth: 1,
    borderTopColor: Colors.inkMuted,
  },
  totalLabel: {
    fontFamily: Typography.display,
    fontSize:   Typography.xl,
    color:      Colors.parchment,
  },
  totalVal: {
    fontFamily: Typography.display,
    fontSize:   Typography.xl,
    color:      Colors.gold,
  },
  guarantee: {
    fontSize:  Typography.xs,
    color:     Colors.parchmentDim,
    opacity:   0.45,
    textAlign: 'center',
  },
});

export default CartScreen;
