import React, { useState, useEffect } from 'react';
import {
  View, Text, StyleSheet, ScrollView,
  TouchableOpacity, KeyboardAvoidingView, Platform, Image,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useNavigation } from '@react-navigation/native';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';
import Icon from 'react-native-vector-icons/Feather';

import { Colors, Typography, Spacing, Radii } from '../../theme';
import { useAuth } from '../../hooks';
import Input from '../atoms/Input';
import Button from '../atoms/Button';
import type { RootStackParamList } from '../../types';

interface AuthFormProps {
  mode: 'login' | 'register';
}

/**
 * Shared auth form used by both LoginScreen and RegisterScreen
 * SRP: handles only the auth form UX
 */
const AuthForm = ({ mode }: AuthFormProps) => {
  const insets     = useSafeAreaInsets();
  const navigation = useNavigation<NativeStackNavigationProp<RootStackParamList>>();
  const { login, register, isLoading, error, isAuthenticated, clearError } = useAuth();

  const isLogin = mode === 'login';
  const [showPw, setShowPw] = useState(false);
  const [form, setForm]     = useState({ name: '', email: '', password: '' });
  const [fieldErr, setFieldErr] = useState({ name: '', email: '', password: '' });

  useEffect(() => {
    if (isAuthenticated) navigation.goBack();
  }, [isAuthenticated, navigation]);

  useEffect(() => {
    clearError();
  }, [mode]);

  const set = (key: keyof typeof form) => (val: string) => {
    setForm(f => ({ ...f, [key]: val }));
    setFieldErr(e => ({ ...e, [key]: '' }));
  };

  const validate = () => {
    const e = { name: '', email: '', password: '' };
    if (!isLogin && !form.name.trim()) e.name = 'Name is required';
    if (!form.email.trim())   e.email    = 'Email is required';
    else if (!/^\S+@\S+\.\S+$/.test(form.email)) e.email = 'Invalid email';
    if (!form.password)       e.password = 'Password is required';
    else if (!isLogin && form.password.length < 8) e.password = 'Minimum 8 characters';
    setFieldErr(e);
    return !e.name && !e.email && !e.password;
  };

  const handleSubmit = async () => {
    if (!validate()) return;
    const action = isLogin
      ? login({ email: form.email, password: form.password })
      : register(form);
    await action;
  };

  return (
    <KeyboardAvoidingView
      style={[styles.root, { paddingTop: insets.top }]}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
    >
      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.scroll}
        keyboardShouldPersistTaps="handled"
      >
        {/* Brand hero */}
        <View style={styles.brandWrap}>
          <Image
            source={{ uri: 'https://images.unsplash.com/photo-1452457750107-be624b3975ec?w=800&q=70' }}
            style={styles.brandBg}
            resizeMode="cover"
          />
          <View style={styles.brandOverlay} />
          <View style={styles.brandContent}>
            <View style={styles.logoRow}>
              <Icon name="aperture" size={22} color={Colors.gold} />
              <Text style={styles.logoText}>LensCraft</Text>
            </View>
            <Text style={styles.brandQuote}>
              "Photography is the art of frozen time."
            </Text>
          </View>

          {/* Back button */}
          <TouchableOpacity
            style={[styles.backBtn, { top: Spacing['4'] }]}
            onPress={() => navigation.goBack()}
          >
            <Icon name="x" size={20} color={Colors.parchment} />
          </TouchableOpacity>
        </View>

        {/* Form panel */}
        <View style={styles.formPanel}>
          <Text style={styles.formTitle}>
            {isLogin ? 'Welcome back' : 'Create account'}
          </Text>
          <Text style={styles.formSub}>
            {isLogin
              ? 'Sign in to access your bookings'
              : 'Join LensCraft and start your journey'}
          </Text>

          {/* API error */}
          {error ? (
            <View style={styles.apiError}>
              <Icon name="alert-circle" size={14} color={Colors.error} />
              <Text style={styles.apiErrorText}>{error}</Text>
            </View>
          ) : null}

          <View style={styles.fields}>
            {!isLogin && (
              <Input
                label="Full Name"
                value={form.name}
                onChangeText={set('name')}
                error={fieldErr.name}
                required
                autoCapitalize="words"
                icon={<Icon name="user" size={15} color={Colors.parchmentDim} />}
              />
            )}
            <Input
              label="Email Address"
              value={form.email}
              onChangeText={set('email')}
              error={fieldErr.email}
              required
              keyboardType="email-address"
              autoCapitalize="none"
              autoCorrect={false}
              icon={<Icon name="mail" size={15} color={Colors.parchmentDim} />}
            />
            <View style={styles.pwWrap}>
              <Input
                label="Password"
                value={form.password}
                onChangeText={set('password')}
                error={fieldErr.password}
                required
                secureTextEntry={!showPw}
                icon={<Icon name="lock" size={15} color={Colors.parchmentDim} />}
              />
              <TouchableOpacity
                style={styles.eyeBtn}
                onPress={() => setShowPw(s => !s)}
                accessibilityLabel={showPw ? 'Hide password' : 'Show password'}
              >
                <Icon name={showPw ? 'eye-off' : 'eye'} size={16} color={Colors.parchmentDim} />
              </TouchableOpacity>
            </View>
          </View>

          <Button
            variant="primary"
            size="lg"
            fullWidth
            loading={isLoading}
            onPress={handleSubmit}
          >
            {isLogin ? 'Sign In' : 'Create Account'}
          </Button>

          <TouchableOpacity
            style={styles.switchRow}
            onPress={() =>
              navigation.replace(isLogin ? 'Register' : 'Login')
            }
          >
            <Text style={styles.switchText}>
              {isLogin ? "Don't have an account? " : 'Already have an account? '}
              <Text style={styles.switchLink}>
                {isLogin ? 'Sign up free' : 'Sign in'}
              </Text>
            </Text>
          </TouchableOpacity>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
};

const styles = StyleSheet.create({
  root:   { flex: 1, backgroundColor: Colors.ink },
  scroll: { flexGrow: 1 },

  /* Brand */
  brandWrap:    { height: 220, position: 'relative', overflow: 'hidden' },
  brandBg:      { position: 'absolute', width: '100%', height: '100%' },
  brandOverlay: {
    position: 'absolute', width: '100%', height: '100%',
    backgroundColor: 'rgba(13,13,20,0.65)',
  },
  brandContent: {
    position: 'absolute', bottom: Spacing['6'],
    left: Spacing['5'], right: Spacing['5'], gap: Spacing['3'],
  },
  logoRow: { flexDirection: 'row', alignItems: 'center', gap: Spacing['2'] },
  logoText: {
    fontFamily:    Typography.display,
    fontSize:      Typography.xl,
    fontWeight:    '300',
    color:         Colors.parchment,
    letterSpacing: Typography.wide_ls,
  },
  brandQuote: {
    fontFamily:  Typography.display,
    fontSize:    Typography.base,
    fontStyle:   'italic',
    color:       Colors.parchmentDim,
    opacity:     0.8,
  },
  backBtn: {
    position:        'absolute',
    right:           Spacing['4'],
    width:           36,
    height:          36,
    borderRadius:    18,
    backgroundColor: 'rgba(13,13,20,0.6)',
    alignItems:      'center',
    justifyContent:  'center',
  },

  /* Form */
  formPanel: {
    flex:    1,
    padding: Spacing['6'],
    gap:     Spacing['5'],
  },
  formTitle: {
    fontFamily:  Typography.display,
    fontSize:    Typography['2xl'],
    fontWeight:  '300',
    color:       Colors.parchment,
  },
  formSub: {
    fontSize:   Typography.sm,
    color:      Colors.parchmentDim,
    opacity:    0.65,
    lineHeight: Typography.sm * 1.5,
    marginTop:  -Spacing['3'],
  },

  apiError: {
    flexDirection:   'row',
    alignItems:      'center',
    gap:             Spacing['2'],
    backgroundColor: 'rgba(196,92,92,0.1)',
    borderWidth:     1,
    borderColor:     'rgba(196,92,92,0.3)',
    borderRadius:    Radii.sm,
    padding:         Spacing['3'],
  },
  apiErrorText: { fontSize: Typography.sm, color: Colors.error, flex: 1 },

  fields: { gap: Spacing['4'] },

  pwWrap: { position: 'relative' },
  eyeBtn: {
    position:  'absolute',
    right:     Spacing['3'],
    bottom:    14,
    padding:   Spacing['1'],
  },

  switchRow:  { alignItems: 'center', paddingVertical: Spacing['2'] },
  switchText: { fontSize: Typography.sm, color: Colors.parchmentDim, opacity: 0.7 },
  switchLink: { color: Colors.gold, fontWeight: '600', opacity: 1 },
});

// Named exports for navigator
export const LoginScreen    = () => <AuthForm mode="login" />;
export const RegisterScreen = () => <AuthForm mode="register" />;
export default AuthForm;
