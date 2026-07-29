import React, { memo } from 'react';
import { View, Text, Image, TouchableOpacity, StyleSheet } from 'react-native';
import Icon from 'react-native-vector-icons/Feather';
import { Colors, Typography, Spacing, Radii } from '../../theme';
import { useCart } from '../../hooks';
import type { CartItem as CartItemType } from '../../types';

interface CartItemProps {
  item: CartItemType;
}

/**
 * MOLECULE: CartItem — SRP: single cart line with qty controls
 */
const CartItem = memo(({ item }: CartItemProps) => {
  const { remove, update } = useCart();
  const { product, quantity } = item;
  const img = product.images?.find(i => i.isPrimary) ?? product.images?.[0];

  return (
    <View style={styles.wrap}>
      {img?.url && (
        <Image
          source={{ uri: img.thumbnailUrl ?? img.url }}
          style={styles.img}
          resizeMode="cover"
        />
      )}

      <View style={styles.info}>
        <Text style={styles.name} numberOfLines={2}>{product.name}</Text>
        {product.duration && (
          <Text style={styles.meta}>{product.duration}</Text>
        )}
        <Text style={styles.price}>${product.price.toLocaleString()}</Text>
      </View>

      <View style={styles.actions}>
        <TouchableOpacity
          style={styles.removeBtn}
          onPress={() => remove(product._id)}
          accessibilityLabel="Remove from cart"
        >
          <Icon name="trash-2" size={14} color={Colors.error} />
        </TouchableOpacity>

        <View style={styles.qtyRow}>
          <TouchableOpacity
            style={styles.qtyBtn}
            onPress={() => update(product._id, quantity - 1)}
            disabled={quantity <= 1}
          >
            <Icon name="minus" size={12} color={quantity <= 1 ? Colors.inkMuted : Colors.parchmentDim} />
          </TouchableOpacity>
          <Text style={styles.qty}>{quantity}</Text>
          <TouchableOpacity
            style={styles.qtyBtn}
            onPress={() => update(product._id, quantity + 1)}
            disabled={quantity >= product.stock}
          >
            <Icon name="plus" size={12} color={quantity >= product.stock ? Colors.inkMuted : Colors.parchmentDim} />
          </TouchableOpacity>
        </View>
      </View>
    </View>
  );
});

CartItem.displayName = 'CartItem';

const styles = StyleSheet.create({
  wrap: {
    flexDirection:  'row',
    alignItems:     'flex-start',
    gap:            Spacing['3'],
    paddingVertical: Spacing['4'],
    borderBottomWidth: 1,
    borderBottomColor: Colors.inkMuted,
  },
  img: {
    width:        72,
    height:       72,
    borderRadius: Radii.md,
    backgroundColor: Colors.inkMuted,
  },
  info: { flex: 1, gap: Spacing['1'] },
  name: {
    fontSize:   Typography.sm,
    fontWeight: '500',
    color:      Colors.parchment,
    lineHeight: Typography.sm * 1.4,
  },
  meta: {
    fontSize: Typography.xs,
    color:    Colors.parchmentDim,
    opacity:  0.6,
  },
  price: {
    fontFamily: Typography.display,
    fontSize:   Typography.md,
    color:      Colors.gold,
  },
  actions: {
    alignItems: 'flex-end',
    gap:        Spacing['3'],
  },
  removeBtn: {
    padding: Spacing['1'],
  },
  qtyRow: {
    flexDirection:  'row',
    alignItems:     'center',
    borderWidth:    1,
    borderColor:    Colors.inkMuted,
    borderRadius:   Radii.sm,
    overflow:       'hidden',
  },
  qtyBtn: {
    width:          32,
    height:         32,
    alignItems:     'center',
    justifyContent: 'center',
    backgroundColor: Colors.inkSoft,
  },
  qty: {
    width:      28,
    textAlign:  'center',
    fontSize:   Typography.sm,
    fontWeight: '500',
    color:      Colors.parchment,
  },
});

export default CartItem;
