import React, { memo } from 'react';
import {
  View, Text, StyleSheet, TouchableOpacity, StatusBar,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useNavigation } from '@react-navigation/native';
import Icon from 'react-native-vector-icons/Feather';
import { Colors, Typography, Spacing } from '../../theme';

interface ScreenHeaderProps {
  title:        string;
  subtitle?:    string;
  showBack?:    boolean;
  rightAction?: React.ReactNode;
  transparent?: boolean;
}

/**
 * ORGANISM: ScreenHeader — SRP: reusable top bar with back, title, optional action
 */
const ScreenHeader = memo(({
  title, subtitle, showBack = false, rightAction, transparent = false,
}: ScreenHeaderProps) => {
  const navigation = useNavigation();
  const insets     = useSafeAreaInsets();

  return (
    <View style={[
      styles.wrap,
      { paddingTop: insets.top + Spacing['2'] },
      transparent && styles.transparent,
    ]}>
      <StatusBar barStyle="light-content" backgroundColor={Colors.ink} />

      <View style={styles.inner}>
        {showBack ? (
          <TouchableOpacity
            style={styles.backBtn}
            onPress={() => navigation.goBack()}
            accessibilityLabel="Go back"
            accessibilityRole="button"
          >
            <Icon name="chevron-left" size={24} color={Colors.parchment} />
          </TouchableOpacity>
        ) : (
          <View style={styles.logoWrap}>
            <Icon name="aperture" size={18} color={Colors.gold} />
          </View>
        )}

        <View style={styles.titleWrap}>
          <Text style={styles.title} numberOfLines={1}>{title}</Text>
          {subtitle && <Text style={styles.subtitle} numberOfLines={1}>{subtitle}</Text>}
        </View>

        <View style={styles.right}>
          {rightAction ?? <View style={styles.placeholder} />}
        </View>
      </View>
    </View>
  );
});

ScreenHeader.displayName = 'ScreenHeader';

const styles = StyleSheet.create({
  wrap: {
    backgroundColor: Colors.ink,
    borderBottomWidth: 1,
    borderBottomColor: Colors.inkMuted,
    paddingBottom: Spacing['3'],
    paddingHorizontal: Spacing['4'],
  },
  transparent: {
    backgroundColor: 'transparent',
    borderBottomWidth: 0,
  },
  inner: {
    flexDirection:  'row',
    alignItems:     'center',
    gap:            Spacing['3'],
  },
  backBtn: {
    width:          40,
    height:         40,
    alignItems:     'center',
    justifyContent: 'center',
    marginLeft:     -Spacing['2'],
  },
  logoWrap: {
    width:  40,
    height: 40,
    alignItems:     'center',
    justifyContent: 'center',
  },
  titleWrap: {
    flex: 1,
  },
  title: {
    fontFamily:    Typography.display,
    fontSize:      Typography.xl,
    fontWeight:    '400',
    color:         Colors.parchment,
    letterSpacing: Typography.tight_ls,
  },
  subtitle: {
    fontSize: Typography.xs,
    color:    Colors.parchmentDim,
    opacity:  0.6,
    marginTop: 2,
  },
  right: {
    width: 40,
    alignItems: 'flex-end',
  },
  placeholder: { width: 40 },
});

export default ScreenHeader;
