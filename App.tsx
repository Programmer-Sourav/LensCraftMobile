import React, { useEffect } from 'react';
import { StatusBar } from 'react-native';
import { Provider, useDispatch } from 'react-redux';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import Toast from 'react-native-toast-message';

import store from './src/store';
import { initAuth } from './src/store/slices/authSlice';
import AppNavigator from './src/navigation/AppNavigator';
import { Colors } from './src/theme';

const AuthBootstrap = () => {
  const dispatch = useDispatch<typeof store.dispatch>();
  useEffect(() => {
    const timer = setTimeout(() => { dispatch(initAuth()); }, 0);
    return () => clearTimeout(timer);
  }, [dispatch]);
  return null;
};

const App = () => (
  <GestureHandlerRootView style={{ flex: 1 }}>
    <Provider store={store}>
      <SafeAreaProvider>
        <StatusBar barStyle="light-content" backgroundColor={Colors.ink} translucent={false} />
        <AuthBootstrap />
        <AppNavigator />
        <Toast />
      </SafeAreaProvider>
    </Provider>
  </GestureHandlerRootView>
);

export default App;
