import React, { memo } from 'react';
import {
  TouchableOpacity, Text, ActivityIndicator,
  StyleSheet, ViewStyle, TextStyle, View,
} from 'react-native';
import { Colors, Typography, Spacing, Radii, Shadows } from '../../theme';

type Variant = 'primary' | 'secondary' | 'ghost' | 'danger';
type Size    = 'sm' | 'md' | 'lg';

interface ButtonProps {
  children: React.ReactNode;
  onPress?: () => void;
  variant?:  Variant;
  size?:     Size;
  loading?:  boolean;
  disabled?: boolean;
  fullWidth?: boolean;
  icon?: React.ReactNode;
  iconPosition?: 'left' | 'right';
  style?: ViewStyle;
}

/**
 * ATOM: Button — SRP: renders a themed pressable button
 */
const Button = memo(({
  children,
  onPress,
  variant    = 'primary',
  size       = 'md',
  loading    = false,
  disabled   = false,
  fullWidth  = false,
  icon,
  iconPosition = 'left',
  style,
}: ButtonProps) => {
  const isDisabled = disabled || loading;

  return (
    <TouchableOpacity
      onPress={onPress}
      disabled={isDisabled}
      activeOpacity={0.75}
      style={[
        styles.base,
        styles[variant],
        styles[`size_${size}` as keyof typeof styles],
        fullWidth && styles.fullWidth,
        isDisabled && styles.disabled,
        style,
      ]}
      accessibilityRole="button"
      accessibilityState={{ disabled: isDisabled, busy: loading }}
    >
      {loading ? (
        <ActivityIndicator
          color={variant === 'primary' ? Colors.ink : Colors.gold}
          size="small"
        />
      ) : (
        <View style={styles.inner}>
          {icon && iconPosition === 'left' && (
            <View style={styles.iconLeft}>{icon}</View>
          )}
          <Text style={[styles.label, styles[`label_${variant}` as keyof typeof styles],
            styles[`label_${size}` as keyof typeof styles]]}>
            {children}
          </Text>
          {icon && iconPosition === 'right' && (
            <View style={styles.iconRight}>{icon}</View>
          )}
        </View>
      )}
    </TouchableOpacity>
  );
});

Button.displayName = 'Button';

const styles = StyleSheet.create({
  base: {
    alignItems:      'center',
    justifyContent:  'center',
    borderRadius:    Radii.sm,
    overflow:        'hidden',
  },
  inner: {
    flexDirection:  'row',
    alignItems:     'center',
    justifyContent: 'center',
    gap: Spacing['2'],
  },
  iconLeft:  { marginRight: Spacing['1'] },
  iconRight: { marginLeft:  Spacing['1'] },

  // Variants
  primary: {
    backgroundColor: Colors.gold,
    ...Shadows.sm,
  },
  secondary: {
    backgroundColor: 'transparent',
    borderWidth: 1,
    borderColor: Colors.gold,
  },
  ghost: {
    backgroundColor: 'transparent',
  },
  danger: {
    backgroundColor: Colors.error,
  },

  // Sizes
  size_sm: { paddingVertical: Spacing['2'],  paddingHorizontal: Spacing['4'],  minHeight: 36 },
  size_md: { paddingVertical: Spacing['3'],  paddingHorizontal: Spacing['6'],  minHeight: 44 },
  size_lg: { paddingVertical: Spacing['4'],  paddingHorizontal: Spacing['8'],  minHeight: 52 },

  fullWidth: { width: '100%' },
  disabled:  { opacity: 0.5 },

  // Label styles
  label: {
    fontWeight:    '600',
    letterSpacing: 0.5,
  },
  label_primary:   { color: Colors.ink },
  label_secondary: { color: Colors.gold },
  label_ghost:     { color: Colors.parchmentDim },
  label_danger:    { color: Colors.white },
  label_sm:   { fontSize: Typography.xs },
  label_md:   { fontSize: Typography.sm },
  label_lg:   { fontSize: Typography.base },
});

export default Button;
