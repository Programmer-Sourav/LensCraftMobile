import React from 'react';
import { View, Text, StyleSheet, ActivityIndicator } from 'react-native';
import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import Icon from 'react-native-vector-icons/Feather';

import { Colors, Typography, Spacing } from '../theme';
import { useAuth } from '../hooks';
import type { RootStackParamList, MainTabParamList } from '../types';

// Screens
import HomeScreen      from '../components/screens/HomeScreen';
import ServicesScreen  from '../components/screens/ServicesScreen';
import CartScreen      from '../components/screens/CartScreen';
import OrdersScreen    from '../components/screens/OrdersScreen';
import ProfileScreen   from '../components/screens/ProfileScreen';
import ProductDetailScreen from '../components/screens/ProductDetailScreen';
import CheckoutScreen  from '../components/screens/CheckoutScreen';
import OrderSuccessScreen from '../components/screens/OrderSuccessScreen';
import LoginScreen     from '../components/screens/LoginScreen';
import RegisterScreen  from '../components/screens/RegisterScreen';

const Stack = createNativeStackNavigator<RootStackParamList>();
const Tab   = createBottomTabNavigator<MainTabParamList>();

// ── Bottom tab bar ────────────────────────────────────────────────────────────
const TAB_ICONS: Record<string, string> = {
  Home: 'home', Services: 'camera', Cart: 'shopping-cart',
  Orders: 'package', Profile: 'user',
};

const MainTabs = () => {
  const { useSelector } = require('react-redux');
  const { selectCartCount } = require('../store/slices/cartSlice');
  const cartCount = useSelector(selectCartCount);

  return (
    <Tab.Navigator
      screenOptions={({ route }) => ({
        headerShown: false,
        tabBarIcon: ({ color, size }) => (
          <Icon name={TAB_ICONS[route.name]} size={size - 2} color={color} />
        ),
        tabBarActiveTintColor:   Colors.gold,
        tabBarInactiveTintColor: Colors.parchmentDim,
        tabBarStyle: {
          backgroundColor: Colors.inkSoft,
          borderTopColor:  Colors.inkMuted,
          borderTopWidth:  1,
          height: 60,
          paddingBottom: 8,
          paddingTop: 6,
        },
        tabBarLabelStyle: {
          fontSize:      Typography.xs,
          fontWeight:    '500',
          letterSpacing: 0.4,
        },
      })}
    >
      <Tab.Screen name="Home"     component={HomeScreen} />
      <Tab.Screen name="Services" component={ServicesScreen} />
      <Tab.Screen
        name="Cart"
        component={CartScreen}
        options={{
          tabBarBadge: cartCount > 0 ? cartCount : undefined,
          tabBarBadgeStyle: {
            backgroundColor: Colors.gold,
            color: Colors.ink,
            fontSize: 10,
            fontWeight: '700',
          },
        }}
      />
      <Tab.Screen name="Orders"  component={OrdersScreen} />
      <Tab.Screen name="Profile" component={ProfileScreen} />
    </Tab.Navigator>
  );
};

// ── Root stack ────────────────────────────────────────────────────────────────
const RootNavigator = () => {
  const { initialized } = useAuth();

  if (!initialized) {
    return (
      <View style={styles.splash}>
        <Text style={styles.splashLogo}>LensCraft</Text>
        <ActivityIndicator color={Colors.gold} size="small" style={{ marginTop: Spacing['4'] }} />
      </View>
    );
  }

  return (
    <Stack.Navigator
      screenOptions={{
        headerShown:   false,
        animation:     'slide_from_right',
        contentStyle:  { backgroundColor: Colors.ink },
      }}
    >
      <Stack.Screen name="MainTabs"      component={MainTabs} />
      <Stack.Screen name="ProductDetail" component={ProductDetailScreen} />
      <Stack.Screen name="Checkout"      component={CheckoutScreen} />
      <Stack.Screen name="OrderSuccess"  component={OrderSuccessScreen} />
      <Stack.Screen
        name="Login"
        component={LoginScreen}
        options={{ animation: 'slide_from_bottom' }}
      />
      <Stack.Screen
        name="Register"
        component={RegisterScreen}
        options={{ animation: 'slide_from_bottom' }}
      />
    </Stack.Navigator>
  );
};

// ── App navigator wrapper ─────────────────────────────────────────────────────
const AppNavigator = () => (
  <NavigationContainer>
    <RootNavigator />
  </NavigationContainer>
);

const styles = StyleSheet.create({
  splash: {
    flex: 1,
    backgroundColor: Colors.ink,
    alignItems: 'center',
    justifyContent: 'center',
  },
  splashLogo: {
    fontFamily:    Typography.display,
    fontSize:      Typography['3xl'],
    color:         Colors.parchment,
    letterSpacing: Typography.wider_ls,
    fontWeight:    '300',
  },
});

export default AppNavigator;
