import React, { useCallback } from 'react';
import {
  View, Text, StyleSheet, ScrollView,
  TouchableOpacity, Image, Dimensions,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useNavigation } from '@react-navigation/native';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';
import LinearGradient from 'react-native-linear-gradient';
import Icon from 'react-native-vector-icons/Feather';

import { Colors, Typography, Spacing, Radii, Shadows } from '../../theme';
import { useHomeData, useCart } from '../../hooks';
import { SkeletonList } from '../atoms/Skeleton';
import ProductCard from '../molecules/ProductCard';
import Button from '../atoms/Button';
import type { RootStackParamList } from '../../types';

const { width: W } = Dimensions.get('window');

const STATS = [
  { value: '500+', label: 'Sessions' },
  { value: '98%',  label: 'Satisfaction' },
  { value: '12+',  label: 'Yrs Exp.' },
  { value: '48hr', label: 'Delivery' },
];

const CATEGORIES = [
  { key: 'portraits',  label: 'Portraits',  icon: 'user',     bg: 'https://images.unsplash.com/photo-1531746020798-e6953c6e8e04?w=400&q=70' },
  { key: 'landscapes', label: 'Landscapes', icon: 'image',    bg: 'https://images.unsplash.com/photo-1506905925346-21bda4d32df4?w=400&q=70' },
  { key: 'events',     label: 'Events',     icon: 'calendar', bg: 'https://images.unsplash.com/photo-1519741497674-611481863552?w=400&q=70' },
  { key: 'commercial', label: 'Commercial', icon: 'briefcase', bg: 'https://images.unsplash.com/photo-1441986300917-64674bd600d8?w=400&q=70' },
  { key: 'fine-art',   label: 'Fine Art',   icon: 'feather',  bg: 'https://images.unsplash.com/photo-1579783928621-7a13d66a62d1?w=400&q=70' },
  { key: 'packages',   label: 'Packages',   icon: 'package',  bg: 'https://images.unsplash.com/photo-1544005313-94ddf0286df2?w=400&q=70' },
];

/**
 * SCREEN: HomeScreen
 * Uses useHomeData hook — single /home-data call loads everything in parallel
 */
const HomeScreen = () => {
  const insets     = useSafeAreaInsets();
  const navigation = useNavigation<NativeStackNavigationProp<RootStackParamList>>();
  const { featured, isLoading } = useHomeData();
  const { count }  = useCart();

  const goToServices = useCallback((category?: string) => {
    navigation.navigate('MainTabs', { screen: 'Services', params: category ? { category } : undefined } as any);
  }, [navigation]);

  return (
    <View style={[styles.root, { paddingTop: insets.top }]}>
      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.scrollContent}
      >
        {/* ── Hero ──────────────────────────────────────────────────── */}
        <View style={styles.hero}>
          <Image
            source={{ uri: 'https://images.unsplash.com/photo-1500051638674-ff996a0ec29e?w=800&q=80' }}
            style={styles.heroBg}
            resizeMode="cover"
          />
          <LinearGradient
            colors={['rgba(13,13,20,0.3)', 'rgba(13,13,20,0.9)']}
            style={styles.heroGradient}
          />

          {/* Header row */}
          <View style={styles.heroHeader}>
            <View style={styles.logoRow}>
              <Icon name="aperture" size={20} color={Colors.gold} />
              <Text style={styles.logoText}>LensCraft</Text>
            </View>
            <TouchableOpacity
              style={styles.cartHeaderBtn}
              onPress={() => navigation.navigate('MainTabs', { screen: 'Cart' } as any)}
              accessibilityLabel={`Cart, ${count} items`}
            >
              <Icon name="shopping-cart" size={20} color={Colors.parchment} />
              {count > 0 && (
                <View style={styles.cartBadge}>
                  <Text style={styles.cartBadgeText}>{count}</Text>
                </View>
              )}
            </TouchableOpacity>
          </View>

          {/* Hero copy */}
          <View style={styles.heroContent}>
            <View style={styles.heroBadge}>
              <Text style={styles.heroBadgeText}>✦  Award-Winning Studio</Text>
            </View>
            <Text style={styles.heroTitle}>Every Frame{'\n'}<Text style={styles.heroTitleAccent}>Tells Your Story</Text></Text>
            <Text style={styles.heroSub}>
              Professional photography crafted with intention — for moments that last forever.
            </Text>
            <View style={styles.heroCtas}>
              <Button
                variant="primary"
                size="md"
                onPress={() => goToServices()}
                icon={<Icon name="arrow-right" size={16} color={Colors.ink} />}
                iconPosition="right"
              >
                Explore Services
              </Button>
              <Button
                variant="ghost"
                size="md"
                onPress={() => {}}
              >
                Consult Free
              </Button>
            </View>
          </View>
        </View>

        {/* ── Stats bar ─────────────────────────────────────────────── */}
        <View style={styles.statsBar}>
          {STATS.map((s, i) => (
            <React.Fragment key={s.label}>
              <View style={styles.stat}>
                <Text style={styles.statValue}>{s.value}</Text>
                <Text style={styles.statLabel}>{s.label}</Text>
              </View>
              {i < STATS.length - 1 && <View style={styles.statDivider} />}
            </React.Fragment>
          ))}
        </View>

        {/* ── Featured ──────────────────────────────────────────────── */}
        <View style={styles.section}>
          <View style={styles.sectionHeader}>
            <Text style={styles.eyebrow}>Our Craft</Text>
            <Text style={styles.sectionTitle}>Featured Services</Text>
          </View>

          {isLoading ? (
            <SkeletonList count={4} />
          ) : (
            <View style={styles.grid}>
              {featured.slice(0, 4).map((p, i) => (
                <ProductCard key={p._id} product={p} index={i} />
              ))}
            </View>
          )}

          <Button
            variant="secondary"
            size="md"
            onPress={() => goToServices()}
            style={styles.viewAllBtn}
          >
            View All Services
          </Button>
        </View>

        {/* ── Categories ────────────────────────────────────────────── */}
        <View style={styles.section}>
          <View style={styles.sectionHeader}>
            <Text style={styles.eyebrow}>Explore By</Text>
            <Text style={styles.sectionTitle}>Photography Styles</Text>
          </View>

          <View style={styles.catGrid}>
            {CATEGORIES.map(cat => (
              <TouchableOpacity
                key={cat.key}
                style={styles.catTile}
                onPress={() => goToServices(cat.key)}
                activeOpacity={0.85}
                accessibilityLabel={`Browse ${cat.label}`}
              >
                <Image
                  source={{ uri: cat.bg }}
                  style={styles.catImg}
                  resizeMode="cover"
                />
                <LinearGradient
                  colors={['transparent', 'rgba(13,13,20,0.88)']}
                  style={styles.catGradient}
                />
                <View style={styles.catContent}>
                  <Icon name={cat.icon} size={16} color={Colors.gold} />
                  <Text style={styles.catLabel}>{cat.label}</Text>
                </View>
              </TouchableOpacity>
            ))}
          </View>
        </View>

        {/* ── CTA banner ────────────────────────────────────────────── */}
        <LinearGradient
          colors={[Colors.inkSoft, 'rgba(201,169,110,0.08)']}
          style={styles.ctaBanner}
        >
          <Text style={styles.ctaTitle}>Ready to create something beautiful?</Text>
          <Text style={styles.ctaSub}>Let's craft images you'll treasure forever.</Text>
          <Button variant="primary" size="lg" onPress={() => goToServices()} style={styles.ctaBtn}>
            Book a Session
          </Button>
        </LinearGradient>
      </ScrollView>
    </View>
  );
};

const CAT_TILE_W = (W - Spacing['4'] * 2 - Spacing['3']) / 2;

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: Colors.ink },
  scrollContent: { paddingBottom: Spacing['16'] },

  // Hero
  hero: { height: 520, position: 'relative', overflow: 'hidden' },
  heroBg: { position: 'absolute', width: '100%', height: '100%' },
  heroGradient: { position: 'absolute', width: '100%', height: '100%' },
  heroHeader: {
    position:  'absolute',
    top:       Spacing['4'],
    left:      Spacing['4'],
    right:     Spacing['4'],
    flexDirection:  'row',
    justifyContent: 'space-between',
    alignItems:     'center',
  },
  logoRow: { flexDirection: 'row', alignItems: 'center', gap: Spacing['2'] },
  logoText: {
    fontFamily:    Typography.display,
    fontSize:      Typography.xl,
    fontWeight:    '300',
    color:         Colors.parchment,
    letterSpacing: Typography.wide_ls,
  },
  cartHeaderBtn: { padding: Spacing['2'], position: 'relative' },
  cartBadge: {
    position:        'absolute',
    top:             2,
    right:           2,
    width:           16,
    height:          16,
    borderRadius:    8,
    backgroundColor: Colors.gold,
    alignItems:      'center',
    justifyContent:  'center',
  },
  cartBadgeText: { fontSize: 9, fontWeight: '700', color: Colors.ink },
  heroContent: {
    position: 'absolute',
    bottom:   Spacing['8'],
    left:     Spacing['4'],
    right:    Spacing['4'],
    gap:      Spacing['4'],
  },
  heroBadge: {
    alignSelf:         'flex-start',
    borderWidth:       1,
    borderColor:       'rgba(201,169,110,0.4)',
    borderRadius:      Radii.full,
    paddingVertical:   Spacing['1'],
    paddingHorizontal: Spacing['3'],
  },
  heroBadgeText: { fontSize: Typography.xs, color: Colors.gold, letterSpacing: Typography.wide_ls },
  heroTitle: {
    fontFamily:  Typography.display,
    fontSize:    Typography['3xl'],
    fontWeight:  '300',
    color:       Colors.parchment,
    lineHeight:  Typography['3xl'] * 1.1,
  },
  heroTitleAccent: { color: Colors.gold, fontStyle: 'italic' },
  heroSub: {
    fontSize:   Typography.sm,
    color:      Colors.parchmentDim,
    opacity:    0.8,
    lineHeight: Typography.sm * 1.7,
  },
  heroCtas: { flexDirection: 'row', gap: Spacing['3'], flexWrap: 'wrap' },

  // Stats
  statsBar: {
    flexDirection:   'row',
    backgroundColor: Colors.inkSoft,
    borderBottomWidth: 1,
    borderBottomColor: Colors.inkMuted,
    paddingVertical: Spacing['4'],
  },
  stat: {
    flex:       1,
    alignItems: 'center',
    gap:        Spacing['1'],
  },
  statValue: {
    fontFamily: Typography.display,
    fontSize:   Typography['2xl'],
    fontWeight: '300',
    color:      Colors.parchment,
  },
  statLabel: {
    fontSize:      Typography.xs,
    letterSpacing: Typography.wide_ls,
    color:         Colors.parchmentDim,
    opacity:       0.6,
    textTransform: 'uppercase',
  },
  statDivider: { width: 1, backgroundColor: Colors.inkMuted },

  // Sections
  section: { paddingHorizontal: Spacing['4'], paddingTop: Spacing['12'] },
  sectionHeader: { marginBottom: Spacing['6'] },
  eyebrow: {
    fontSize:      Typography.xs,
    fontWeight:    '600',
    letterSpacing: Typography.widest_ls,
    color:         Colors.gold,
    textTransform: 'uppercase',
    marginBottom:  Spacing['2'],
  },
  sectionTitle: {
    fontFamily:  Typography.display,
    fontSize:    Typography['2xl'],
    fontWeight:  '300',
    color:       Colors.parchment,
  },
  grid: {
    flexDirection: 'row',
    flexWrap:      'wrap',
    gap:           Spacing['3'],
  },
  viewAllBtn: { alignSelf: 'center', marginTop: Spacing['6'] },

  // Categories
  catGrid: {
    flexDirection: 'row',
    flexWrap:      'wrap',
    gap:           Spacing['3'],
  },
  catTile: {
    width:        CAT_TILE_W,
    height:       CAT_TILE_W * 0.75,
    borderRadius: Radii.lg,
    overflow:     'hidden',
    position:     'relative',
    ...Shadows.md,
  },
  catImg: { width: '100%', height: '100%' },
  catGradient: { position: 'absolute', width: '100%', height: '100%' },
  catContent: {
    position:  'absolute',
    bottom:    Spacing['3'],
    left:      Spacing['3'],
    gap:       Spacing['1'],
  },
  catLabel: {
    fontFamily:  Typography.display,
    fontSize:    Typography.base,
    fontWeight:  '400',
    color:       Colors.parchment,
  },

  // CTA Banner
  ctaBanner: {
    margin:       Spacing['4'],
    marginTop:    Spacing['12'],
    borderRadius: Radii.xl,
    padding:      Spacing['8'],
    alignItems:   'center',
    gap:          Spacing['3'],
    borderWidth:  1,
    borderColor:  'rgba(201,169,110,0.15)',
  },
  ctaTitle: {
    fontFamily:  Typography.display,
    fontSize:    Typography.xl,
    fontWeight:  '300',
    color:       Colors.parchment,
    textAlign:   'center',
    lineHeight:  Typography.xl * 1.3,
  },
  ctaSub: {
    fontSize:   Typography.sm,
    color:      Colors.parchmentDim,
    opacity:    0.65,
    textAlign:  'center',
  },
  ctaBtn: { marginTop: Spacing['2'] },
});

export default HomeScreen;
