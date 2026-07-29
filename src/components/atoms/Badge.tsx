import React, { memo } from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { Colors, Typography, Spacing, Radii } from '../../theme';

type BadgeVariant = 'default' | 'gold' | 'limited' | 'available' | 'booked' | 'featured' | 'discount';

interface BadgeProps {
  children: React.ReactNode;
  variant?: BadgeVariant;
}

const VARIANT_STYLES: Record<BadgeVariant, { bg: string; text: string; border: string }> = {
  default:   { bg: Colors.inkMuted,  text: Colors.parchmentDim, border: 'transparent' },
  gold:      { bg: 'rgba(201,169,110,0.15)', text: Colors.gold,  border: 'rgba(201,169,110,0.3)' },
  limited:   { bg: 'rgba(196,92,92,0.15)',   text: '#e07070',    border: 'rgba(196,92,92,0.3)' },
  available: { bg: 'rgba(90,158,122,0.15)',  text: '#7abe9a',    border: 'rgba(90,158,122,0.3)' },
  booked:    { bg: Colors.inkMuted,  text: Colors.parchmentDim, border: 'transparent' },
  featured:  { bg: Colors.goldDim,   text: Colors.ink,          border: 'transparent' },
  discount:  { bg: 'rgba(90,158,122,0.2)',   text: '#7abe9a',    border: 'transparent' },
};

/**
 * ATOM: Badge — SRP: status/category label pill
 */
const Badge = memo(({ children, variant = 'default' }: BadgeProps) => {
  const { bg, text, border } = VARIANT_STYLES[variant];
  return (
    <View style={[styles.badge, { backgroundColor: bg, borderColor: border }]}>
      <Text style={[styles.text, { color: text }]}>
        {typeof children === 'string' ? children.toUpperCase() : children}
      </Text>
    </View>
  );
});

Badge.displayName = 'Badge';

const styles = StyleSheet.create({
  badge: {
    borderRadius:   Radii.sm,
    borderWidth:    1,
    paddingVertical:   2,
    paddingHorizontal: Spacing['2'],
    alignSelf:      'flex-start',
  },
  text: {
    fontSize:      Typography.xs,
    fontWeight:    '600',
    letterSpacing: Typography.wide_ls,
  },
});

export default Badge;
