import React from 'react';
import {
  View, Text, StyleSheet, ScrollView, TouchableOpacity,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useNavigation } from '@react-navigation/native';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';
import Icon from 'react-native-vector-icons/Feather';

import { Colors, Typography, Spacing, Radii, Shadows } from '../../theme';
import { useAuth } from '../../hooks';
import Button from '../atoms/Button';
import type { RootStackParamList } from '../../types';

const MENU_ITEMS = [
  { icon: 'package',      label: 'My Bookings',        screen: 'Orders' },
  { icon: 'heart',        label: 'Saved Services',      screen: null },
  { icon: 'bell',         label: 'Notifications',       screen: null },
  { icon: 'help-circle',  label: 'Help & Support',      screen: null },
  { icon: 'info',         label: 'About LensCraft',     screen: null },
];

/**
 * SCREEN: ProfileScreen — SRP: user account info + menu
 */
const ProfileScreen = () => {
  const insets     = useSafeAreaInsets();
  const navigation = useNavigation<NativeStackNavigationProp<RootStackParamList>>();
  const { user, isAuthenticated, logout } = useAuth();

  const handleLogout = async () => { await logout(); };

  return (
    <View style={[styles.root, { paddingTop: insets.top }]}>
      <View style={styles.header}>
        <Text style={styles.headerTitle}>Profile</Text>
      </View>

      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={[styles.scroll, { paddingBottom: insets.bottom + Spacing['8'] }]}
      >
        {isAuthenticated && user ? (
          <>
            {/* Avatar card */}
            <View style={styles.avatarCard}>
              <View style={styles.avatar}>
                <Text style={styles.avatarText}>{user.name[0]?.toUpperCase()}</Text>
              </View>
              <View style={styles.userInfo}>
                <Text style={styles.userName}>{user.name}</Text>
                <Text style={styles.userEmail}>{user.email}</Text>
                {user.role === 'admin' && (
                  <View style={styles.adminBadge}>
                    <Text style={styles.adminBadgeText}>ADMIN</Text>
                  </View>
                )}
              </View>
            </View>

            {/* Stats row */}
            <View style={styles.statsRow}>
              {[
                { label: 'Bookings',   val: '—' },
                { label: 'Reviews',    val: '—' },
                { label: 'Member',     val: new Date(user.createdAt).getFullYear().toString() },
              ].map(s => (
                <View key={s.label} style={styles.statItem}>
                  <Text style={styles.statVal}>{s.val}</Text>
                  <Text style={styles.statLabel}>{s.label}</Text>
                </View>
              ))}
            </View>

            {/* Menu */}
            <View style={styles.menuCard}>
              {MENU_ITEMS.map((item, i) => (
                <TouchableOpacity
                  key={item.label}
                  style={[styles.menuItem, i < MENU_ITEMS.length - 1 && styles.menuItemBorder]}
                  onPress={() =>
                    item.screen
                      ? navigation.navigate('MainTabs', { screen: item.screen } as any)
                      : undefined
                  }
                  activeOpacity={0.7}
                >
                  <View style={styles.menuIcon}>
                    <Icon name={item.icon} size={17} color={Colors.gold} />
                  </View>
                  <Text style={styles.menuLabel}>{item.label}</Text>
                  <Icon name="chevron-right" size={15} color={Colors.inkMuted} />
                </TouchableOpacity>
              ))}
            </View>

            {/* Sign out */}
            <Button
              variant="secondary"
              size="md"
              onPress={handleLogout}
              icon={<Icon name="log-out" size={16} color={Colors.gold} />}
              style={styles.logoutBtn}
            >
              Sign Out
            </Button>
          </>
        ) : (
          /* Guest state */
          <View style={styles.guest}>
            <View style={styles.guestIcon}>
              <Icon name="user" size={36} color={Colors.inkMuted} />
            </View>
            <Text style={styles.guestTitle}>Your Account</Text>
            <Text style={styles.guestSub}>
              Sign in to manage your bookings, save favourites, and access your order history.
            </Text>
            <Button
              variant="primary"
              size="lg"
              onPress={() => navigation.navigate('Login')}
              style={styles.guestBtn}
            >
              Sign In
            </Button>
            <TouchableOpacity onPress={() => navigation.navigate('Register')}>
              <Text style={styles.registerLink}>
                New here?  <Text style={styles.registerLinkAccent}>Create a free account</Text>
              </Text>
            </TouchableOpacity>
          </View>
        )}
      </ScrollView>
    </View>
  );
};

const styles = StyleSheet.create({
  root:   { flex: 1, backgroundColor: Colors.ink },
  header: {
    paddingHorizontal: Spacing['4'],
    paddingVertical:   Spacing['4'],
    borderBottomWidth: 1,
    borderBottomColor: Colors.inkMuted,
  },
  headerTitle: {
    fontFamily:  Typography.display,
    fontSize:    Typography['2xl'],
    fontWeight:  '300',
    color:       Colors.parchment,
  },
  scroll: { padding: Spacing['4'], gap: Spacing['5'] },

  /* Avatar card */
  avatarCard: {
    flexDirection:   'row',
    alignItems:      'center',
    gap:             Spacing['4'],
    backgroundColor: Colors.inkSoft,
    borderRadius:    Radii.lg,
    borderWidth:     1,
    borderColor:     Colors.inkMuted,
    padding:         Spacing['5'],
    ...Shadows.sm,
  },
  avatar: {
    width:           64,
    height:          64,
    borderRadius:    32,
    backgroundColor: Colors.goldDim,
    alignItems:      'center',
    justifyContent:  'center',
    ...Shadows.gold,
  },
  avatarText: {
    fontFamily:  Typography.display,
    fontSize:    Typography['2xl'],
    color:       Colors.ink,
    fontWeight:  '600',
  },
  userInfo:   { flex: 1, gap: Spacing['1'] },
  userName: {
    fontFamily:  Typography.display,
    fontSize:    Typography.xl,
    fontWeight:  '400',
    color:       Colors.parchment,
  },
  userEmail: {
    fontSize: Typography.sm,
    color:    Colors.parchmentDim,
    opacity:  0.65,
  },
  adminBadge: {
    alignSelf:         'flex-start',
    backgroundColor:   'rgba(201,169,110,0.15)',
    borderWidth:       1,
    borderColor:       Colors.gold,
    borderRadius:      Radii.sm,
    paddingVertical:   2,
    paddingHorizontal: Spacing['2'],
    marginTop:         Spacing['1'],
  },
  adminBadgeText: {
    fontSize: Typography.xs - 1, fontWeight: '700',
    color: Colors.gold, letterSpacing: 1,
  },

  /* Stats */
  statsRow: {
    flexDirection:   'row',
    backgroundColor: Colors.inkSoft,
    borderRadius:    Radii.lg,
    borderWidth:     1,
    borderColor:     Colors.inkMuted,
    overflow:        'hidden',
  },
  statItem: {
    flex:       1,
    alignItems: 'center',
    padding:    Spacing['4'],
    borderRightWidth: 1,
    borderRightColor: Colors.inkMuted,
  },
  statVal: {
    fontFamily:  Typography.display,
    fontSize:    Typography.xl,
    fontWeight:  '300',
    color:       Colors.parchment,
  },
  statLabel: {
    fontSize:      Typography.xs,
    color:         Colors.parchmentDim,
    opacity:       0.55,
    textTransform: 'uppercase',
    letterSpacing: 0.5,
    marginTop:     Spacing['1'],
  },

  /* Menu */
  menuCard: {
    backgroundColor: Colors.inkSoft,
    borderRadius:    Radii.lg,
    borderWidth:     1,
    borderColor:     Colors.inkMuted,
    overflow:        'hidden',
  },
  menuItem: {
    flexDirection:     'row',
    alignItems:        'center',
    gap:               Spacing['3'],
    padding:           Spacing['4'],
  },
  menuItemBorder: {
    borderBottomWidth: 1,
    borderBottomColor: Colors.inkMuted,
  },
  menuIcon: {
    width:           36,
    height:          36,
    borderRadius:    Radii.sm,
    backgroundColor: 'rgba(201,169,110,0.08)',
    alignItems:      'center',
    justifyContent:  'center',
  },
  menuLabel: {
    flex:       1,
    fontSize:   Typography.base,
    color:      Colors.parchmentDim,
    fontWeight: '400',
  },

  logoutBtn: { alignSelf: 'center' },

  /* Guest */
  guest: {
    alignItems: 'center', paddingTop: Spacing['12'], gap: Spacing['5'],
  },
  guestIcon: {
    width:           88,
    height:          88,
    borderRadius:    44,
    backgroundColor: Colors.inkSoft,
    borderWidth:     1,
    borderColor:     Colors.inkMuted,
    alignItems:      'center',
    justifyContent:  'center',
  },
  guestTitle: {
    fontFamily:  Typography.display,
    fontSize:    Typography['2xl'],
    fontWeight:  '300',
    color:       Colors.parchment,
  },
  guestSub: {
    fontSize:   Typography.sm,
    color:      Colors.parchmentDim,
    opacity:    0.6,
    textAlign:  'center',
    lineHeight: Typography.sm * 1.7,
    maxWidth:   280,
  },
  guestBtn: { width: '80%' },
  registerLink: {
    fontSize: Typography.sm,
    color:    Colors.parchmentDim,
    opacity:  0.65,
  },
  registerLinkAccent: {
    color: Colors.gold, fontWeight: '600', opacity: 1,
  },
});

export default ProfileScreen;
