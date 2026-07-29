import React, { useCallback, useRef, useState } from 'react';
import {
  View, Text, StyleSheet, TextInput,
  TouchableOpacity, ScrollView,
} from 'react-native';
import { FlashList } from '@shopify/flash-list';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Icon from 'react-native-vector-icons/Feather';

import { Colors, Typography, Spacing, Radii } from '../../theme';
import { useProducts } from '../../hooks';
import ProductCard from '../molecules/ProductCard';
import { SkeletonList } from '../atoms/Skeleton';
import type { Product } from '../../types';

const CATEGORIES = [
  { value: 'all',        label: 'All' },
  { value: 'portraits',  label: 'Portraits' },
  { value: 'landscapes', label: 'Landscapes' },
  { value: 'events',     label: 'Events' },
  { value: 'commercial', label: 'Commercial' },
  { value: 'fine-art',   label: 'Fine Art' },
  { value: 'packages',   label: 'Packages' },
];

const SORTS = [
  { value: '-createdAt',       label: 'Newest' },
  { value: 'price',            label: 'Price ↑' },
  { value: '-price',           label: 'Price ↓' },
  { value: '-ratings.average', label: 'Top Rated' },
];

/**
 * SCREEN: ServicesScreen
 * FlashList — Shopify's high-performance virtualized list (faster than FlatList)
 * Infinite scroll via onEndReached → loadMore → nextPage thunk
 */
const ServicesScreen = () => {
  const insets = useSafeAreaInsets();
  const { products, filters, isLoading, pagination, updateFilter, loadMore } = useProducts();
  const [searchText, setSearchText] = useState('');
  const searchTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  // Debounced search — avoid firing on every keystroke
  const handleSearch = useCallback((text: string) => {
    setSearchText(text);
    if (searchTimer.current) clearTimeout(searchTimer.current);
    searchTimer.current = setTimeout(() => {
      updateFilter({ search: text });
    }, 400);
  }, [updateFilter]);

  const handleEndReached = useCallback(() => {
    if (pagination?.hasNext && !isLoading) loadMore();
  }, [loadMore, pagination, isLoading]);

  // FlashList renderItem — must be stable ref
  const renderItem = useCallback(({ item, index }: { item: Product; index: number }) => (
    <ProductCard product={item} index={index} />
  ), []);

  const keyExtractor = useCallback((item: Product) => item._id, []);

  const ListEmpty = isLoading
    ? <SkeletonList count={6} />
    : (
      <View style={styles.empty}>
        <Icon name="search" size={40} color={Colors.inkMuted} />
        <Text style={styles.emptyTitle}>No services found</Text>
        <Text style={styles.emptySub}>Try adjusting your filters</Text>
      </View>
    );

  const ListFooter = isLoading && products.length > 0
    ? <View style={styles.footer}><Text style={styles.footerText}>Loading more…</Text></View>
    : null;

  return (
    <View style={[styles.root, { paddingTop: insets.top }]}>
      {/* Header */}
      <View style={styles.header}>
        <Text style={styles.logoText}>Services</Text>
        <Text style={styles.subtitle}>
          {pagination ? `${pagination.total} sessions available` : ''}
        </Text>
      </View>

      {/* Search bar */}
      <View style={styles.searchWrap}>
        <Icon name="search" size={16} color={Colors.parchmentDim} style={styles.searchIcon} />
        <TextInput
          style={styles.searchInput}
          placeholder="Search photography services…"
          placeholderTextColor={Colors.parchmentDim + '70'}
          value={searchText}
          onChangeText={handleSearch}
          returnKeyType="search"
          clearButtonMode="while-editing"
        />
      </View>

      {/* Category pills */}
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={styles.pills}
      >
        {CATEGORIES.map(cat => (
          <TouchableOpacity
            key={cat.value}
            style={[styles.pill, filters.category === cat.value && styles.pillActive]}
            onPress={() => updateFilter({ category: cat.value })}
            accessibilityRole="radio"
            accessibilityState={{ checked: filters.category === cat.value }}
          >
            <Text style={[styles.pillText, filters.category === cat.value && styles.pillTextActive]}>
              {cat.label}
            </Text>
          </TouchableOpacity>
        ))}
      </ScrollView>

      {/* Sort chips */}
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={styles.sortRow}
      >
        {SORTS.map(s => (
          <TouchableOpacity
            key={s.value}
            style={[styles.sortChip, filters.sort === s.value && styles.sortChipActive]}
            onPress={() => updateFilter({ sort: s.value })}
          >
            <Text style={[styles.sortText, filters.sort === s.value && styles.sortTextActive]}>
              {s.label}
            </Text>
          </TouchableOpacity>
        ))}
      </ScrollView>

      {/* Products grid via FlashList */}
      <FlashList
        data={products}
        renderItem={renderItem}
        keyExtractor={keyExtractor}
        numColumns={2}
        estimatedItemSize={320}
        contentContainerStyle={styles.list}
        onEndReached={handleEndReached}
        onEndReachedThreshold={0.4}
        ListEmptyComponent={ListEmpty}
        ListFooterComponent={ListFooter}
        showsVerticalScrollIndicator={false}
      />
    </View>
  );
};

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: Colors.ink },

  header: {
    paddingHorizontal: Spacing['4'],
    paddingTop:        Spacing['4'],
    paddingBottom:     Spacing['3'],
    borderBottomWidth: 1,
    borderBottomColor: Colors.inkMuted,
  },
  logoText: {
    fontFamily:    Typography.display,
    fontSize:      Typography['2xl'],
    fontWeight:    '300',
    color:         Colors.parchment,
  },
  subtitle: {
    fontSize: Typography.xs,
    color:    Colors.parchmentDim,
    opacity:  0.55,
    marginTop: 2,
  },

  // Search
  searchWrap: {
    flexDirection:  'row',
    alignItems:     'center',
    margin:         Spacing['4'],
    backgroundColor: Colors.inkSoft,
    borderWidth:    1,
    borderColor:    Colors.inkMuted,
    borderRadius:   Radii.md,
    paddingLeft:    Spacing['3'],
  },
  searchIcon: { marginRight: Spacing['2'] },
  searchInput: {
    flex:    1,
    height:  44,
    color:   Colors.parchment,
    fontSize: Typography.sm,
  },

  // Pills
  pills: {
    paddingHorizontal: Spacing['4'],
    gap:               Spacing['2'],
    paddingBottom:     Spacing['3'],
  },
  pill: {
    paddingVertical:   Spacing['2'],
    paddingHorizontal: Spacing['4'],
    borderRadius:      Radii.full,
    borderWidth:       1,
    borderColor:       Colors.inkMuted,
  },
  pillActive: {
    backgroundColor: 'rgba(201,169,110,0.15)',
    borderColor:     Colors.gold,
  },
  pillText: {
    fontSize:  Typography.xs,
    fontWeight: '500',
    color:     Colors.parchmentDim,
  },
  pillTextActive: { color: Colors.gold },

  // Sort
  sortRow: {
    paddingHorizontal: Spacing['4'],
    gap:               Spacing['2'],
    paddingBottom:     Spacing['3'],
  },
  sortChip: {
    paddingVertical:   3,
    paddingHorizontal: Spacing['3'],
    borderRadius:      Radii.sm,
    backgroundColor:   Colors.inkSoft,
    borderWidth:       1,
    borderColor:       Colors.inkMuted,
  },
  sortChipActive: { borderColor: Colors.gold },
  sortText: {
    fontSize: Typography.xs,
    color:    Colors.parchmentDim,
  },
  sortTextActive: { color: Colors.gold },

  // List
  list: { padding: Spacing['4'] },

  // Empty
  empty: {
    alignItems: 'center',
    paddingTop: Spacing['20'],
    gap:        Spacing['3'],
  },
  emptyTitle: {
    fontFamily: Typography.display,
    fontSize:   Typography.xl,
    fontWeight: '300',
    color:      Colors.parchment,
  },
  emptySub: {
    fontSize: Typography.sm,
    color:    Colors.parchmentDim,
    opacity:  0.6,
  },

  // Footer
  footer: { padding: Spacing['6'], alignItems: 'center' },
  footerText: {
    fontSize: Typography.xs,
    color:    Colors.parchmentDim,
    opacity:  0.5,
  },
});

export default ServicesScreen;
