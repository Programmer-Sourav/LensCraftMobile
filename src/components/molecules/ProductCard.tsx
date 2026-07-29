import React, { memo, useCallback } from 'react';
import {
  View, Text, StyleSheet, TouchableOpacity,
  Dimensions, Image,
} from 'react-native';
import { useNavigation } from '@react-navigation/native';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';
import Icon from 'react-native-vector-icons/Feather';

import { Colors, Typography, Spacing, Radii, Shadows } from '../../theme';
import { useCart } from '../../hooks';
import Badge from '../atoms/Badge';
import StarRating from '../atoms/StarRating';
import type { Product, RootStackParamList } from '../../types';

const { width: SCREEN_WIDTH } = Dimensions.get('window');
const CARD_WIDTH = (SCREEN_WIDTH - Spacing['4'] * 3) / 2;

interface ProductCardProps {
  product: Product;
  index?: number;
}

/**
 * MOLECULE: ProductCard — SRP: display product summary + add-to-cart
 * memo'd — Shopify FlashList renders hundreds of these
 */
const ProductCard = memo(({ product }: ProductCardProps) => {
  const navigation = useNavigation<NativeStackNavigationProp<RootStackParamList>>();
  const { add, isInCart } = useCart();
  const inCart  = isInCart(product._id);
  const primary = product.images?.find(i => i.isPrimary) ?? product.images?.[0];
  const discount = product.originalPrice
    ? Math.round(((product.originalPrice - product.price) / product.originalPrice) * 100)
    : 0;

  const handlePress = useCallback(() => {
    navigation.navigate('ProductDetail', { slug: product.slug, product });
  }, [navigation, product]);

  const handleAddToCart = useCallback(() => {
    if (!inCart) add(product);
  }, [add, inCart, product]);

  return (
    <TouchableOpacity
      style={styles.card}
      onPress={handlePress}
      activeOpacity={0.9}
      accessibilityRole="button"
      accessibilityLabel={`${product.name}, $${product.price}`}
    >
      {/* Image */}
      <View style={styles.imgWrap}>
        {primary?.url ? (
          <Image
            source={{ uri: primary.thumbnailUrl ?? primary.url }}
            style={styles.img}
            resizeMode="cover"
          />
        ) : (
          <View style={[styles.img, styles.imgFallback]}>
            <Icon name="camera" size={32} color={Colors.inkMuted} />
          </View>
        )}

        {/* Badges overlay */}
        <View style={styles.badges}>
          {product.featured && <Badge variant="featured">★ Pick</Badge>}
          {discount > 0    && <Badge variant="discount">-{discount}%</Badge>}
        </View>
      </View>

      {/* Body */}
      <View style={styles.body}>
        <View style={styles.metaRow}>
          <Badge variant={product.availability as any}>{product.availability}</Badge>
          {product.duration && (
            <View style={styles.duration}>
              <Icon name="clock" size={10} color={Colors.parchmentDim} />
              <Text style={styles.durationText}>{product.duration}</Text>
            </View>
          )}
        </View>

        <Text style={styles.name} numberOfLines={2}>{product.name}</Text>

        {product.ratings?.count > 0 && (
          <View style={styles.ratingRow}>
            <StarRating value={product.ratings.average} size={11} />
            <Text style={styles.ratingText}>({product.ratings.count})</Text>
          </View>
        )}

        {/* Price + CTA */}
        <View style={styles.footer}>
          <View>
            <Text style={styles.price}>${product.price.toLocaleString()}</Text>
            {product.originalPrice && (
              <Text style={styles.original}>${product.originalPrice.toLocaleString()}</Text>
            )}
          </View>

          <TouchableOpacity
            style={[styles.cartBtn, inCart && styles.cartBtnActive]}
            onPress={handleAddToCart}
            disabled={product.availability === 'booked' || inCart}
            accessibilityRole="button"
            accessibilityLabel={inCart ? 'In cart' : 'Add to cart'}
          >
            <Icon
              name={inCart ? 'check' : 'shopping-cart'}
              size={14}
              color={inCart ? Colors.gold : Colors.ink}
            />
          </TouchableOpacity>
        </View>
      </View>
    </TouchableOpacity>
  );
});

ProductCard.displayName = 'ProductCard';

const styles = StyleSheet.create({
  card: {
    width: CARD_WIDTH,
    backgroundColor: Colors.inkSoft,
    borderRadius:    Radii.lg,
    borderWidth:     1,
    borderColor:     Colors.inkMuted,
    overflow:        'hidden',
    ...Shadows.md,
  },
  imgWrap: {
    width:  '100%',
    height: CARD_WIDTH * 1.2,
    position: 'relative',
  },
  img: {
    width:  '100%',
    height: '100%',
  },
  imgFallback: {
    backgroundColor: Colors.inkMuted,
    alignItems:      'center',
    justifyContent:  'center',
  },
  badges: {
    position:  'absolute',
    top:       Spacing['2'],
    left:      Spacing['2'],
    gap:       Spacing['1'],
    flexDirection: 'row',
    flexWrap: 'wrap',
  },
  body: {
    padding: Spacing['3'],
    gap:     Spacing['2'],
  },
  metaRow: {
    flexDirection: 'row',
    alignItems:    'center',
    gap:           Spacing['2'],
    flexWrap:      'wrap',
  },
  duration: {
    flexDirection: 'row',
    alignItems:    'center',
    gap:           3,
  },
  durationText: {
    fontSize: Typography.xs - 1,
    color:    Colors.parchmentDim,
  },
  name: {
    fontFamily: Typography.display,
    fontSize:   Typography.base,
    color:      Colors.parchment,
    lineHeight: Typography.base * Typography.snug,
  },
  ratingRow: {
    flexDirection: 'row',
    alignItems:    'center',
    gap:           Spacing['1'],
  },
  ratingText: {
    fontSize: Typography.xs,
    color:    Colors.parchmentDim,
    opacity:  0.6,
  },
  footer: {
    flexDirection:  'row',
    justifyContent: 'space-between',
    alignItems:     'center',
    marginTop:      Spacing['1'],
    paddingTop:     Spacing['2'],
    borderTopWidth: 1,
    borderTopColor: Colors.inkMuted,
  },
  price: {
    fontFamily: Typography.display,
    fontSize:   Typography.lg,
    color:      Colors.gold,
    fontWeight: '400',
  },
  original: {
    fontSize:        Typography.xs,
    color:           Colors.parchmentDim,
    opacity:         0.5,
    textDecorationLine: 'line-through',
  },
  cartBtn: {
    width:           34,
    height:          34,
    backgroundColor: Colors.gold,
    borderRadius:    Radii.sm,
    alignItems:      'center',
    justifyContent:  'center',
  },
  cartBtnActive: {
    backgroundColor: 'transparent',
    borderWidth:     1,
    borderColor:     Colors.gold,
  },
});

export default ProductCard;
