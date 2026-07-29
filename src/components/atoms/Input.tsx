import React, { memo, useState } from 'react';
import {
  View, Text, TextInput, StyleSheet,
  TextInputProps, ViewStyle,
} from 'react-native';
import { Colors, Typography, Spacing, Radii } from '../../theme';

interface InputProps extends TextInputProps {
  label?: string;
  error?: string;
  hint?: string;
  required?: boolean;
  icon?: React.ReactNode;
  containerStyle?: ViewStyle;
}

/**
 * ATOM: Input — SRP: themed text input with label/error/hint
 */
const Input = memo(({
  label, error, hint, required, icon, containerStyle, ...props
}: InputProps) => {
  const [focused, setFocused] = useState(false);

  return (
    <View style={[styles.wrap, containerStyle]}>
      {label && (
        <Text style={styles.label}>
          {label.toUpperCase()}
          {required && <Text style={styles.required}> *</Text>}
        </Text>
      )}

      <View style={[
        styles.fieldWrap,
        focused && styles.fieldFocused,
        !!error && styles.fieldError,
      ]}>
        {icon && <View style={styles.icon}>{icon}</View>}
        <TextInput
          {...props}
          style={[styles.field, icon ? styles.fieldWithIcon : null]}
          placeholderTextColor={Colors.parchmentDim + '80'}
          onFocus={e => { setFocused(true); props.onFocus?.(e); }}
          onBlur={e  => { setFocused(false); props.onBlur?.(e); }}
          accessibilityLabel={label}
          accessibilityHint={hint}
          accessibilityInvalid={!!error}
        />
      </View>

      {error && (
        <Text style={styles.error} accessibilityRole="alert">{error}</Text>
      )}
      {hint && !error && (
        <Text style={styles.hint}>{hint}</Text>
      )}
    </View>
  );
});

Input.displayName = 'Input';

const styles = StyleSheet.create({
  wrap: { gap: Spacing['2'] },
  label: {
    fontSize:      Typography.xs,
    fontWeight:    '600',
    letterSpacing: Typography.wide_ls,
    color:         Colors.parchmentDim,
  },
  required: { color: Colors.gold },

  fieldWrap: {
    flexDirection:   'row',
    alignItems:      'center',
    backgroundColor: Colors.inkSoft,
    borderWidth:     1,
    borderColor:     Colors.inkMuted,
    borderRadius:    Radii.sm,
    minHeight:       48,
  },
  fieldFocused: {
    borderColor: Colors.gold,
    shadowColor: Colors.gold,
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.2,
    shadowRadius: 6,
    elevation: 2,
  },
  fieldError: { borderColor: Colors.error },

  icon: {
    paddingLeft:  Spacing['3'],
    paddingRight: Spacing['1'],
  },
  field: {
    flex:          1,
    color:         Colors.parchment,
    fontSize:      Typography.base,
    paddingVertical:   Spacing['3'],
    paddingHorizontal: Spacing['4'],
  },
  fieldWithIcon: { paddingLeft: Spacing['1'] },

  error: {
    fontSize: Typography.xs,
    color:    Colors.error,
  },
  hint: {
    fontSize: Typography.xs,
    color:    Colors.parchmentDim,
    opacity:  0.7,
  },
});

export default Input;
