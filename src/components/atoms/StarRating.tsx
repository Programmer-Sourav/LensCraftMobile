import React, { memo } from 'react';
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import { Colors } from '../../theme';

interface StarRatingProps {
  value?: number;
  max?: number;
  size?: number;
  interactive?: boolean;
  onChange?: (rating: number) => void;
}

/**
 * ATOM: StarRating — SRP: display or interactive star rating
 */
const StarRating = memo(({
  value = 0, max = 5, size = 16, interactive = false, onChange,
}: StarRatingProps) => (
  <View style={styles.wrap} accessibilityLabel={`${value} out of ${max} stars`}>
    {Array.from({ length: max }, (_, i) => {
      const filled = i < Math.floor(value);
      return (
        <TouchableOpacity
          key={i}
          onPress={interactive ? () => onChange?.(i + 1) : undefined}
          disabled={!interactive}
          activeOpacity={0.7}
        >
          <Text style={[styles.star, { fontSize: size, color: filled ? Colors.gold : Colors.inkMuted }]}>
            {filled ? '★' : '☆'}
          </Text>
        </TouchableOpacity>
      );
    })}
  </View>
));

StarRating.displayName = 'StarRating';

const styles = StyleSheet.create({
  wrap: { flexDirection: 'row', gap: 2 },
  star: { lineHeight: undefined },
});

export default StarRating;
