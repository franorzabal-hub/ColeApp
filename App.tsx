import React, { useEffect } from 'react';
import { Provider } from 'react-redux';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { NavigationContainer } from '@react-navigation/native';
import { ThemeProvider } from 'react-native-elements';
import { I18nextProvider } from 'react-i18next';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import { store } from './src/store';
import { AppNavigator } from './src/navigation/AppNavigator';
import { AuthProvider } from './src/contexts/AuthContext';
import { NotificationProvider } from './src/contexts/NotificationContext';
import { UnreadProvider } from './src/contexts/UnreadContext';
import { theme } from './src/theme';
import i18n from './src/i18n';
import { initializeApp } from './src/services/firebase';

export default function App() {
  useEffect(() => {
    initializeApp();
  }, []);

  return (
    <GestureHandlerRootView style={{ flex: 1 }}>
      <Provider store={store}>
        <I18nextProvider i18n={i18n}>
          <SafeAreaProvider>
            <ThemeProvider theme={theme}>
              <NavigationContainer>
                <AuthProvider>
                  <UnreadProvider>
                    <NotificationProvider>
                      <AppNavigator />
                    </NotificationProvider>
                  </UnreadProvider>
                </AuthProvider>
              </NavigationContainer>
            </ThemeProvider>
          </SafeAreaProvider>
        </I18nextProvider>
      </Provider>
    </GestureHandlerRootView>
  );
}