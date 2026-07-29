import React, { useState, useCallback } from 'react';
import {
  View, Text, StyleSheet, ScrollView, Image,
  TouchableOpacity, Dimensions,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useRoute, RouteProp } from '@react-navigation/native';
import LinearGradient from 'react-native-linear-gradient';
import Icon from 'react-native-vector-icons/Feather';

import { Colors, Typography, Spacing, Radii, Shadows } from '../../theme';
import { useProductDetail, useCart } from '../../hooks';
import ScreenHeader from '../organisms/ScreenHeader';
import Badge from '../atoms/Badge';
import Button from '../atoms/Button';
import StarRating from '../atoms/StarRating';
import { SkeletonList } from '../atoms/Skeleton';
import type { RootStackParamList } from '../../types';

const { width: W } = Dimensions.get('window');
type RoutePropType = RouteProp<RootStackParamList, 'ProductDetail'>;

/**
 * SCREEN: ProductDetailScreen
 * SRP: display full product detail + add to cart
 */
const ProductDetailScreen = () => {
  const insets    = useSafeAreaInsets();
  const route     = useRoute<RoutePropType>();
  const { slug }  = route.params;
  const { product, isLoading } = useProductDetail(slug);
  const { add, isInCart }      = useCart();
  const [activeImg, setActiveImg] = useState(0);
  const [qty, setQty]             = useState(1);

  const inCart   = product ? isInCart(product._id) : false;
  const primary  = product?.images?.[activeImg] ?? product?.images?.[0];
  const discount = product?.originalPrice
    ? Math.round(((product.originalPrice - product.price) / product.originalPrice) * 100)
    : 0;

  const handleAddToCart = useCallback(() => {
    if (product && !inCart) add(product, qty);
  }, [product, inCart, add, qty]);

  if (isLoading) {
    return (
      <View style={[styles.root, { paddingTop: insets.top }]}>
        <ScreenHeader title="Loading…" showBack />
        <SkeletonList count={2} />
      </View>
    );
  }

  if (!product) {
    return (
      <View style={[styles.root, styles.centered, { paddingTop: insets.top }]}>
        <ScreenHeader title="Not Found" showBack />
        <Text style={styles.notFoundText}>Service not found</Text>
      </View>
    );
  }

  return (
    <View style={[styles.root, { paddingTop: insets.top }]}>
      <ScreenHeader title="" showBack transparent />

      <ScrollView showsVerticalScrollIndicator={false}>
        {/* Hero image */}
        <View style={styles.imgWrap}>
          {primary?.url ? (
            <Image
              source={{ uri: primary.url }}
              style={styles.img}
              resizeMode="cover"
            />
          ) : (
            <View style={[styles.img, styles.imgFallback]}>
              <Icon name="camera" size={48} color={Colors.inkMuted} />
            </View>
          )}
          <LinearGradient
            colors={['transparent', 'rgba(13,13,20,0.5)']}
            style={styles.imgGradient}
          />

          {/* Badges */}
          <View style={styles.imgBadges}>
            {product.featured && <Badge variant="featured">★ Featured</Badge>}
            {discount > 0 && <Badge variant="discount">-{discount}%</Badge>}
          </View>
        </View>

        {/* Thumbnails */}
        {product.images.length > 1 && (
          <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.thumbsRow}>
            {product.images.map((img, i) => (
              <TouchableOpacity
                key={i}
                style={[styles.thumb, activeImg === i && styles.thumbActive]}
                onPress={() => setActiveImg(i)}
              >
                <Image source={{ uri: img.thumbnailUrl ?? img.url }} style={styles.thumbImg} resizeMode="cover" />
              </TouchableOpacity>
            ))}
          </ScrollView>
        )}

        {/* Body */}
        <View style={styles.body}>
          {/* Badges row */}
          <View style={styles.badgesRow}>
            <Badge variant={product.availability as any}>{product.availability}</Badge>
            {product.category && <Badge variant="default">{product.category}</Badge>}
          </View>

          <Text style={styles.name}>{product.name}</Text>

          {/* Rating */}
          {product.ratings?.count > 0 && (
            <View style={styles.ratingRow}>
              <StarRating value={product.ratings.average} size={16} />
              <Text style={styles.ratingText}>
                {product.ratings.average} · {product.ratings.count} reviews
              </Text>
            </View>
          )}

          {/* Price */}
          <View style={styles.priceRow}>
            <Text style={styles.price}>${product.price.toLocaleString()}</Text>
            {product.originalPrice && (
              <Text style={styles.originalPrice}>${product.originalPrice.toLocaleString()}</Text>
            )}
          </View>

          <Text style={styles.desc}>{product.description}</Text>

          {/* Meta */}
          <View style={styles.metaGrid}>
            {product.duration && (
              <View style={styles.metaItem}>
                <Icon name="clock" size={15} color={Colors.gold} />
                <View>
                  <Text style={styles.metaLabel}>Duration</Text>
                  <Text style={styles.metaVal}>{product.duration}</Text>
                </View>
              </View>
            )}
            {product.location && (
              <View style={styles.metaItem}>
                <Icon name="map-pin" size={15} color={Colors.gold} />
                <View>
                  <Text style={styles.metaLabel}>Location</Text>
                  <Text style={styles.metaVal}>{product.location}</Text>
                </View>
              </View>
            )}
          </View>

          {/* Deliverables */}
          {product.deliverables?.length > 0 && (
            <View style={styles.deliverables}>
              <Text style={styles.deliverablesTitle}>
                <Icon name="package" size={13} color={Colors.gold} />  What's Included
              </Text>
              {product.deliverables.map(d => (
                <View key={d} style={styles.deliverableRow}>
                  <Icon name="check" size={13} color={Colors.sage} />
                  <Text style={styles.deliverableText}>{d}</Text>
                </View>
              ))}
            </View>
          )}

          {/* Qty control */}
          {product.availability !== 'booked' && (
            <View style={styles.qtyWrap}>
              <Text style={styles.qtyLabel}>QUANTITY</Text>
              <View style={styles.qtyRow}>
                <TouchableOpacity
                  style={styles.qtyBtn}
                  onPress={() => setQty(q => Math.max(1, q - 1))}
                  disabled={qty <= 1}
                >
                  <Text style={styles.qtyBtnText}>−</Text>
                </TouchableOpacity>
                <Text style={styles.qtyVal}>{qty}</Text>
                <TouchableOpacity
                  style={styles.qtyBtn}
                  onPress={() => setQty(q => Math.min(product.stock, q + 1))}
                  disabled={qty >= product.stock}
                >
                  <Text style={styles.qtyBtnText}>+</Text>
                </TouchableOpacity>
              </View>
            </View>
          )}

          {/* Reviews */}
          {product.reviews && product.reviews.length > 0 && (
            <View style={styles.reviews}>
              <Text style={styles.reviewsTitle}>Client Reviews ({product.reviews.length})</Text>
              {product.reviews.map(r => (
                <View key={r._id} style={styles.reviewCard}>
                  <View style={styles.reviewHeader}>
                    <View style={styles.reviewAvatar}>
                      <Text style={styles.reviewAvatarText}>{r.name[0]}</Text>
                    </View>
                    <View style={{ flex: 1 }}>
                      <Text style={styles.reviewName}>{r.name}</Text>
                      <StarRating value={r.rating} size={12} />
                    </View>
                    <Text style={styles.reviewDate}>
                      {new Date(r.createdAt).toLocaleDateString('en-US', { month: 'short', year: 'numeric' })}
                    </Text>
                  </View>
                  <Text style={styles.reviewComment}>{r.comment}</Text>
                </View>
              ))}
            </View>
          )}
        </View>
      </ScrollView>

      {/* Sticky CTA */}
      <View style={[styles.stickyBar, { paddingBottom: insets.bottom + Spacing['3'] }]}>
        <View>
          <Text style={styles.stickyPrice}>${product.price.toLocaleString()}</Text>
          {product.duration && <Text style={styles.stickyMeta}>{product.duration}</Text>}
        </View>
        <Button
          variant={inCart ? 'secondary' : 'primary'}
          size="lg"
          onPress={handleAddToCart}
          disabled={product.availability === 'booked'}
          icon={<Icon name={inCart ? 'check' : 'shopping-cart'} size={18} color={inCart ? Colors.gold : Colors.ink} />}
          style={styles.stickyBtn}
        >
          {product.availability === 'booked' ? 'Fully Booked' : inCart ? 'In Cart' : 'Book Session'}
        </Button>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: Colors.ink },
  centered: { alignItems: 'center', justifyContent: 'center' },
  notFoundText: { color: Colors.parchmentDim, fontSize: Typography.lg },

  // Image
  imgWrap: { width: W, height: W * 1.15, position: 'relative' },
  img:     { width: '100%', height: '100%' },
  imgFallback: { backgroundColor: Colors.inkMuted, alignItems: 'center', justifyContent: 'center' },
  imgGradient: { position: 'absolute', bottom: 0, left: 0, right: 0, height: 120 },
  imgBadges: {
    position: 'absolute', top: Spacing['4'], left: Spacing['4'],
    flexDirection: 'row', gap: Spacing['2'],
  },

  // Thumbnails
  thumbsRow: { paddingHorizontal: Spacing['4'], paddingVertical: Spacing['3'] },
  thumb: {
    width: 60, height: 60, borderRadius: Radii.sm,
    borderWidth: 2, borderColor: 'transparent', overflow: 'hidden', marginRight: Spacing['2'],
  },
  thumbActive: { borderColor: Colors.gold },
  thumbImg: { width: '100%', height: '100%' },

  // Body
  body: { padding: Spacing['4'], gap: Spacing['5'] },
  badgesRow: { flexDirection: 'row', gap: Spacing['2'], flexWrap: 'wrap' },
  name: {
    fontFamily: Typography.display, fontSize: Typography['2xl'],
    fontWeight: '300', color: Colors.parchment, lineHeight: Typography['2xl'] * 1.15,
  },
  ratingRow: { flexDirection: 'row', alignItems: 'center', gap: Spacing['2'] },
  ratingText: { fontSize: Typography.xs, color: Colors.parchmentDim, opacity: 0.7 },
  priceRow: { flexDirection: 'row', alignItems: 'baseline', gap: Spacing['3'] },
  price: { fontFamily: Typography.display, fontSize: Typography['3xl'], fontWeight: '300', color: Colors.gold },
  originalPrice: { fontSize: Typography.base, color: Colors.parchmentDim, opacity: 0.5, textDecorationLine: 'line-through' },
  desc: { fontSize: Typography.sm, color: Colors.parchmentDim, opacity: 0.8, lineHeight: Typography.sm * 1.8 },

  // Meta
  metaGrid: {
    flexDirection: 'row', gap: Spacing['4'],
    backgroundColor: Colors.inkSoft, borderRadius: Radii.md,
    padding: Spacing['4'], borderWidth: 1, borderColor: Colors.inkMuted,
  },
  metaItem: { flex: 1, flexDirection: 'row', alignItems: 'flex-start', gap: Spacing['2'] },
  metaLabel: { fontSize: Typography.xs, color: Colors.parchmentDim, opacity: 0.5, textTransform: 'uppercase', letterSpacing: 0.6 },
  metaVal: { fontSize: Typography.sm, color: Colors.parchment, marginTop: 2 },

  // Deliverables
  deliverables: {
    backgroundColor: 'rgba(201,169,110,0.04)',
    borderWidth: 1, borderColor: 'rgba(201,169,110,0.15)',
    borderRadius: Radii.md, padding: Spacing['4'], gap: Spacing['3'],
  },
  deliverablesTitle: {
    fontSize: Typography.xs, fontWeight: '700',
    color: Colors.gold, textTransform: 'uppercase', letterSpacing: 0.8,
  },
  deliverableRow: { flexDirection: 'row', alignItems: 'center', gap: Spacing['2'] },
  deliverableText: { fontSize: Typography.sm, color: Colors.parchmentDim, flex: 1 },

  // Qty
  qtyWrap: { gap: Spacing['2'] },
  qtyLabel: { fontSize: Typography.xs, fontWeight: '600', color: Colors.parchmentDim, letterSpacing: 0.8, textTransform: 'uppercase' },
  qtyRow: { flexDirection: 'row', alignItems: 'center', alignSelf: 'flex-start', borderWidth: 1, borderColor: Colors.inkMuted, borderRadius: Radii.sm, overflow: 'hidden' },
  qtyBtn: { width: 44, height: 44, alignItems: 'center', justifyContent: 'center', backgroundColor: Colors.inkSoft },
  qtyBtnText: { fontSize: Typography.xl, color: Colors.parchment, fontWeight: '300' },
  qtyVal: { width: 48, textAlign: 'center', fontSize: Typography.base, fontWeight: '500', color: Colors.parchment },

  // Reviews
  reviews: { gap: Spacing['4'] },
  reviewsTitle: { fontFamily: Typography.display, fontSize: Typography.xl, fontWeight: '300', color: Colors.parchment },
  reviewCard: {
    backgroundColor: Colors.inkSoft, borderRadius: Radii.md,
    borderWidth: 1, borderColor: Colors.inkMuted, padding: Spacing['4'], gap: Spacing['3'],
  },
  reviewHeader: { flexDirection: 'row', alignItems: 'center', gap: Spacing['3'] },
  reviewAvatar: {
    width: 36, height: 36, borderRadius: 18,
    backgroundColor: Colors.goldDim, alignItems: 'center', justifyContent: 'center',
  },
  reviewAvatarText: { color: Colors.ink, fontWeight: '700', fontSize: Typography.sm },
  reviewName: { fontSize: Typography.sm, fontWeight: '500', color: Colors.parchment },
  reviewDate: { fontSize: Typography.xs, color: Colors.parchmentDim, opacity: 0.5 },
  reviewComment: { fontSize: Typography.sm, color: Colors.parchmentDim, opacity: 0.8, lineHeight: Typography.sm * 1.7 },

  // Sticky bar
  stickyBar: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between',
    paddingHorizontal: Spacing['4'], paddingTop: Spacing['4'],
    backgroundColor: Colors.inkSoft,
    borderTopWidth: 1, borderTopColor: Colors.inkMuted,
    ...Shadows.lg,
  },
  stickyPrice: { fontFamily: Typography.display, fontSize: Typography['2xl'], color: Colors.gold, fontWeight: '300' },
  stickyMeta: { fontSize: Typography.xs, color: Colors.parchmentDim, opacity: 0.6 },
  stickyBtn: { flex: 1, marginLeft: Spacing['4'] },
});

export default ProductDetailScreen;
