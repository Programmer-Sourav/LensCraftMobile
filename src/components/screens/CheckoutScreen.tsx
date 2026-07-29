import React, { useState } from 'react';
import {
  View, Text, StyleSheet, ScrollView,
  KeyboardAvoidingView, Platform,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useNavigation } from '@react-navigation/native';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';
import Icon from 'react-native-vector-icons/Feather';

import { Colors, Typography, Spacing, Radii } from '../../theme';
import { useCart, useAuth, useOrder } from '../../hooks';
import ScreenHeader from '../organisms/ScreenHeader';
import Input from '../atoms/Input';
import Button from '../atoms/Button';
import type { RootStackParamList } from '../../types';

const INIT = {
  name: '', email: '', phone: '',
  address: '', city: '', state: '', postalCode: '',
  preferredDate: '', preferredTime: '', notes: '',
};

/**
 * SCREEN: CheckoutScreen
 * SRP: booking form + order submission
 */
const CheckoutScreen = () => {
  const insets     = useSafeAreaInsets();
  const navigation = useNavigation<NativeStackNavigationProp<RootStackParamList>>();
  const { items, total, clear } = useCart();
  const { user, isAuthenticated } = useAuth();
  const { placeOrder, isLoading } = useOrder();

  const [form, setForm]     = useState({ ...INIT, name: user?.name ?? '', email: user?.email ?? '' });
  const [errors, setErrors] = useState<Partial<typeof INIT>>({});

  const tax        = Math.round(total * 0.08 * 100) / 100;
  const orderTotal = total + tax;

  const set = (key: keyof typeof INIT) => (val: string) => {
    setForm(f => ({ ...f, [key]: val }));
    if (errors[key]) setErrors(e => ({ ...e, [key]: '' }));
  };

  const validate = () => {
    const e: Partial<typeof INIT> = {};
    if (!form.name.trim())    e.name    = 'Required';
    if (!form.email.trim())   e.email   = 'Required';
    if (!form.address.trim()) e.address = 'Required';
    if (!form.city.trim())    e.city    = 'Required';
    setErrors(e);
    return Object.keys(e).length === 0;
  };

  const handleSubmit = async () => {
    if (!validate()) return;
    try {
      const order = await placeOrder({
        items: items.map(i => ({ product: i.product._id, quantity: i.quantity })),
        shippingAddress: {
          name: form.name, email: form.email, phone: form.phone,
          address: form.address, city: form.city,
          state: form.state, postalCode: form.postalCode,
        },
        bookingDetails: {
          preferredDate: form.preferredDate,
          preferredTime: form.preferredTime,
          notes: form.notes,
        },
      });
      clear();
      navigation.replace('OrderSuccess', { order });
    } catch { /* error shown via Toast */ }
  };

  if (!isAuthenticated) {
    return (
      <View style={[styles.root, { paddingTop: insets.top }]}>
        <ScreenHeader title="Checkout" showBack />
        <View style={styles.gate}>
          <Icon name="lock" size={40} color={Colors.inkMuted} />
          <Text style={styles.gateTitle}>Sign in to checkout</Text>
          <Button variant="primary" size="lg" onPress={() => navigation.navigate('Login')}>
            Sign In
          </Button>
        </View>
      </View>
    );
  }

  return (
    <KeyboardAvoidingView
      style={styles.root}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
    >
      <View style={{ paddingTop: insets.top }}>
        <ScreenHeader title="Checkout" showBack />
      </View>

      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.scroll}
        keyboardShouldPersistTaps="handled"
      >
        {/* Order mini-summary */}
        <View style={styles.summaryCard}>
          <Text style={styles.sectionTitle}>Order Summary</Text>
          {items.map(item => (
            <View key={item.product._id} style={styles.summaryItem}>
              <Text style={styles.summaryItemName} numberOfLines={1}>{item.product.name}</Text>
              <Text style={styles.summaryItemQty}>×{item.quantity}</Text>
              <Text style={styles.summaryItemPrice}>
                ${(item.product.price * item.quantity).toLocaleString()}
              </Text>
            </View>
          ))}
          <View style={styles.divider} />
          <View style={styles.summaryItem}>
            <Text style={styles.summaryTotalLabel}>Tax (8%)</Text>
            <Text style={styles.summaryItemPrice}>${tax.toFixed(2)}</Text>
          </View>
          <View style={styles.summaryItem}>
            <Text style={styles.summaryGrandLabel}>Total</Text>
            <Text style={styles.summaryGrandVal}>${orderTotal.toFixed(2)}</Text>
          </View>
        </View>

        {/* Contact */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Contact Information</Text>
          <Input label="Full Name" value={form.name} onChangeText={set('name')}
            error={errors.name} required autoCapitalize="words" />
          <Input label="Email" value={form.email} onChangeText={set('email')}
            error={errors.email} required keyboardType="email-address" autoCapitalize="none" />
          <Input label="Phone" value={form.phone} onChangeText={set('phone')}
            keyboardType="phone-pad" />
        </View>

        {/* Address */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Billing Address</Text>
          <Input label="Street Address" value={form.address} onChangeText={set('address')}
            error={errors.address} required autoCapitalize="words" />
          <Input label="City" value={form.city} onChangeText={set('city')}
            error={errors.city} required autoCapitalize="words" />
          <View style={styles.row2}>
            <View style={styles.flex1}>
              <Input label="State" value={form.state} onChangeText={set('state')} autoCapitalize="characters" />
            </View>
            <View style={styles.flex1}>
              <Input label="Postal Code" value={form.postalCode} onChangeText={set('postalCode')} keyboardType="numeric" />
            </View>
          </View>
        </View>

        {/* Booking preferences */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Session Preferences</Text>
          <Input label="Preferred Date (YYYY-MM-DD)" value={form.preferredDate}
            onChangeText={set('preferredDate')} hint="We'll do our best to accommodate" />
          <Input label="Preferred Time" value={form.preferredTime}
            onChangeText={set('preferredTime')} placeholder="e.g. 10:00 AM" />
          <Input label="Special Notes" value={form.notes} onChangeText={set('notes')}
            multiline numberOfLines={3} style={styles.textarea}
            placeholder="Any special requests or details…" textAlignVertical="top" />
        </View>

        <Button
          variant="primary"
          size="lg"
          fullWidth
          loading={isLoading}
          onPress={handleSubmit}
          style={styles.submitBtn}
        >
          {`Confirm Booking — $${orderTotal.toFixed(2)}`}
        </Button>

        <Text style={styles.secureNote}>
          🔒  Your information is encrypted and secure
        </Text>
        <View style={{ height: insets.bottom + Spacing['8'] }} />
      </ScrollView>
    </KeyboardAvoidingView>
  );
};

const styles = StyleSheet.create({
  root:   { flex: 1, backgroundColor: Colors.ink },
  scroll: { padding: Spacing['4'], gap: Spacing['5'] },
  gate: {
    flex: 1, alignItems: 'center', justifyContent: 'center', gap: Spacing['5'],
  },
  gateTitle: {
    fontFamily: Typography.display, fontSize: Typography.xl,
    fontWeight: '300', color: Colors.parchment,
  },

  /* Summary card */
  summaryCard: {
    backgroundColor: Colors.inkSoft, borderRadius: Radii.lg,
    borderWidth: 1, borderColor: Colors.inkMuted, padding: Spacing['5'], gap: Spacing['3'],
  },
  summaryItem: {
    flexDirection: 'row', alignItems: 'center', gap: Spacing['2'],
  },
  summaryItemName:   { flex: 1, fontSize: Typography.sm, color: Colors.parchmentDim },
  summaryItemQty:    { fontSize: Typography.xs, color: Colors.parchmentDim, opacity: 0.5 },
  summaryItemPrice:  { fontSize: Typography.sm, color: Colors.parchment, fontWeight: '500', minWidth: 64, textAlign: 'right' },
  summaryTotalLabel: { flex: 1, fontSize: Typography.sm, color: Colors.parchmentDim, opacity: 0.6 },
  summaryGrandLabel: { flex: 1, fontFamily: Typography.display, fontSize: Typography.lg, color: Colors.parchment },
  summaryGrandVal:   { fontFamily: Typography.display, fontSize: Typography.lg, color: Colors.gold },
  divider:           { height: 1, backgroundColor: Colors.inkMuted },

  /* Sections */
  section: {
    backgroundColor: Colors.inkSoft, borderRadius: Radii.lg,
    borderWidth: 1, borderColor: Colors.inkMuted, padding: Spacing['5'], gap: Spacing['4'],
  },
  sectionTitle: {
    fontSize: Typography.xs, fontWeight: '700', letterSpacing: 1,
    color: Colors.gold, textTransform: 'uppercase',
    paddingBottom: Spacing['2'], borderBottomWidth: 1, borderBottomColor: Colors.inkMuted,
  },
  row2:  { flexDirection: 'row', gap: Spacing['3'] },
  flex1: { flex: 1 },
  textarea: { minHeight: 80 },

  submitBtn:   { marginTop: Spacing['2'] },
  secureNote: {
    fontSize: Typography.xs, color: Colors.parchmentDim,
    opacity: 0.45, textAlign: 'center',
  },
});

export default CheckoutScreen;
