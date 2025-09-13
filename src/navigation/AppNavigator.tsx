import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { useAuth } from '@/hooks/useAuth';
import { useUnread } from '@/contexts/UnreadContext';
import Icon from 'react-native-vector-icons/MaterialIcons';

import LoginScreen from '@/screens/auth/LoginScreen';
import RegisterScreen from '@/screens/auth/RegisterScreen';
import ForgotPasswordScreen from '@/screens/auth/ForgotPasswordScreen';

import NewsScreen from '@/screens/news/NewsScreen';
import NewsDetailScreen from '@/screens/news/NewsDetailScreen';
import EventsScreen from '@/screens/events/EventsScreen';
import EventDetailScreen from '@/screens/events/EventDetailScreen';
import MessagesScreen from '@/screens/messages/MessagesScreen';
import ChatScreen from '@/screens/messages/ChatScreen';
import ExitPermissionsScreen from '@/screens/permissions/ExitPermissionsScreen';
import CreateExitPermissionScreen from '@/screens/permissions/CreateExitPermissionScreen';
import ReportsScreen from '@/screens/reports/ReportsScreen';
import ProfileScreen from '@/screens/profile/ProfileScreen';
import SettingsScreen from '@/screens/settings/SettingsScreen';

export type RootStackParamList = {
  Auth: undefined;
  Main: undefined;
  Login: undefined;
  Register: undefined;
  ForgotPassword: undefined;
  News: undefined;
  NewsDetail: { newsId: string };
  Events: undefined;
  EventDetail: { eventId: string };
  Messages: undefined;
  Chat: { chatId: string; recipientName: string };
  ExitPermissions: undefined;
  CreateExitPermission: undefined;
  Reports: undefined;
  Profile: undefined;
  Settings: undefined;
};

const Stack = createNativeStackNavigator<RootStackParamList>();
const Tab = createBottomTabNavigator();
const AuthStack = createNativeStackNavigator();
const NewsStack = createNativeStackNavigator();
const EventsStack = createNativeStackNavigator();
const MessagesStack = createNativeStackNavigator();
const ExitPermissionsStack = createNativeStackNavigator();
const ReportsStack = createNativeStackNavigator();

function AuthNavigator() {
  return (
    <AuthStack.Navigator screenOptions={{ headerShown: false }}>
      <AuthStack.Screen name="Login" component={LoginScreen} />
      <AuthStack.Screen name="Register" component={RegisterScreen} />
      <AuthStack.Screen name="ForgotPassword" component={ForgotPasswordScreen} />
    </AuthStack.Navigator>
  );
}

function NewsNavigator() {
  return (
    <NewsStack.Navigator screenOptions={{ headerShown: false }}>
      <NewsStack.Screen
        name="NewsList"
        component={NewsScreen}
        options={{ title: 'Novedades' }}
      />
      <NewsStack.Screen
        name="NewsDetail"
        component={NewsDetailScreen}
        options={{ title: 'Detalle' }}
      />
    </NewsStack.Navigator>
  );
}

function EventsNavigator() {
  return (
    <EventsStack.Navigator screenOptions={{ headerShown: false }}>
      <EventsStack.Screen
        name="EventsList"
        component={EventsScreen}
        options={{ title: 'Eventos' }}
      />
      <EventsStack.Screen
        name="EventDetail"
        component={EventDetailScreen}
        options={{ title: 'Detalle del Evento' }}
      />
    </EventsStack.Navigator>
  );
}

function MessagesNavigator() {
  return (
    <MessagesStack.Navigator screenOptions={{ headerShown: false }}>
      <MessagesStack.Screen
        name="MessagesList"
        component={MessagesScreen}
        options={{ title: 'Mensajes' }}
      />
      <MessagesStack.Screen
        name="Chat"
        component={ChatScreen}
        options={({ route }) => ({ title: route.params?.recipientName || 'Chat' })}
      />
    </MessagesStack.Navigator>
  );
}

function ExitPermissionsNavigator() {
  return (
    <ExitPermissionsStack.Navigator screenOptions={{ headerShown: false }}>
      <ExitPermissionsStack.Screen
        name="PermissionsList"
        component={ExitPermissionsScreen}
        options={{ title: 'Cambios de Salida' }}
      />
      <ExitPermissionsStack.Screen
        name="CreatePermission"
        component={CreateExitPermissionScreen}
        options={{ title: 'Solicitar Cambio' }}
      />
    </ExitPermissionsStack.Navigator>
  );
}

function ReportsNavigator() {
  return (
    <ReportsStack.Navigator screenOptions={{ headerShown: false }}>
      <ReportsStack.Screen
        name="ReportsList"
        component={ReportsScreen}
        options={{ title: 'Boletines e Informes' }}
      />
    </ReportsStack.Navigator>
  );
}

function MainNavigator() {
  const { unreadCounts } = useUnread();

  return (
    <Tab.Navigator
      screenOptions={({ route }) => ({
        tabBarIcon: ({ focused, color, size }) => {
          let iconName: string = 'announcement';
          let badgeCount = 0;

          switch (route.name) {
            case 'News':
              iconName = 'announcement';
              badgeCount = unreadCounts.news;
              break;
            case 'Events':
              iconName = 'event';
              badgeCount = unreadCounts.events;
              break;
            case 'Messages':
              iconName = 'message';
              badgeCount = unreadCounts.messages;
              break;
            case 'ExitPermissions':
              iconName = 'directions-walk';
              break;
            case 'Reports':
              iconName = 'assessment';
              break;
          }

          return (
            <View style={{ width: 30, height: 30, alignItems: 'center', justifyContent: 'center' }}>
              <Icon name={iconName} size={size} color={color} />
              {badgeCount > 0 && (
                <View style={styles.badge}>
                  <Text style={styles.badgeText}>
                    {badgeCount > 99 ? '99+' : badgeCount}
                  </Text>
                </View>
              )}
            </View>
          );
        },
        tabBarActiveTintColor: '#007AFF',
        tabBarInactiveTintColor: '#8E8E93',
        headerShown: false,
        tabBarStyle: {
          backgroundColor: '#fff',
          borderTopWidth: 0.5,
          borderTopColor: '#E5E5EA',
        },
        tabBarLabelStyle: {
          fontSize: 10,
          fontWeight: '500',
        },
      })}
    >
      <Tab.Screen name="News" component={NewsNavigator} options={{ title: 'News' }} />
      <Tab.Screen name="Events" component={EventsNavigator} options={{ title: 'Events' }} />
      <Tab.Screen name="Messages" component={MessagesNavigator} options={{ title: 'Messages' }} />
      <Tab.Screen name="ExitPermissions" component={ExitPermissionsNavigator} options={{ title: 'Salidas' }} />
      <Tab.Screen name="Reports" component={ReportsNavigator} options={{ title: 'Reports' }} />
    </Tab.Navigator>
  );
}

export function AppNavigator() {
  const { isAuthenticated, isLoading } = useAuth();

  if (isLoading) {
    return null;
  }

  return (
    <Stack.Navigator screenOptions={{ headerShown: false }}>
      {isAuthenticated ? (
        <>
          <Stack.Screen name="Main" component={MainNavigator} />
          <Stack.Screen name="Profile" component={ProfileScreen} />
          <Stack.Screen name="Settings" component={SettingsScreen} />
          <Stack.Screen name="ExitPermissions" component={ExitPermissionsScreen} />
          <Stack.Screen name="CreateExitPermission" component={CreateExitPermissionScreen} />
        </>
      ) : (
        <Stack.Screen name="Auth" component={AuthNavigator} />
      )}
    </Stack.Navigator>
  );
}

const styles = StyleSheet.create({
  badge: {
    position: 'absolute',
    top: -8,
    right: -8,
    backgroundColor: '#FF3B30',
    borderRadius: 10,
    minWidth: 18,
    height: 18,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 4,
  },
  badgeText: {
    color: '#fff',
    fontSize: 10,
    fontWeight: 'bold',
  },
});