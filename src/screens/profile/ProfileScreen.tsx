import React, { useState, useRef } from 'react';
import {
  View,
  ScrollView,
  Text,
  StyleSheet,
  TouchableOpacity,
  Image,
  Alert,
  Animated,
  RefreshControl,
  Switch,
} from 'react-native';
import { useNavigation } from '@react-navigation/native';
import Icon from 'react-native-vector-icons/MaterialIcons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import IOSHeader from '@/components/IOSHeader';
import { useHeaderHeight } from '@/hooks/useHeaderHeight';
import Constants from 'expo-constants';

interface ProfileSection {
  title: string;
  items: ProfileItem[];
}

interface ProfileItem {
  icon: string;
  label: string;
  value?: string;
  type: 'info' | 'action' | 'switch';
  onPress?: () => void;
  switchValue?: boolean;
  onSwitchChange?: (value: boolean) => void;
}

export default function ProfileScreen() {
  const navigation = useNavigation();
  const insets = useSafeAreaInsets();
  const { totalHeaderHeight } = useHeaderHeight();
  const [refreshing, setRefreshing] = useState(false);
  const [notificationsEnabled, setNotificationsEnabled] = useState(true);
  const [emailNotifications, setEmailNotifications] = useState(true);

  const scrollY = useRef(new Animated.Value(0)).current;

  const onRefresh = () => {
    setRefreshing(true);
    setTimeout(() => {
      setRefreshing(false);
    }, 2000);
  };

  const handleLogout = () => {
    Alert.alert(
      'Cerrar Sesión',
      '¿Estás seguro que deseas cerrar sesión?',
      [
        {
          text: 'Cancelar',
          style: 'cancel',
        },
        {
          text: 'Cerrar Sesión',
          style: 'destructive',
          onPress: () => {
            // Here you would call your logout logic
            navigation.reset({
              index: 0,
              routes: [{ name: 'Login' as never }],
            });
          },
        },
      ],
    );
  };

  const profileSections: ProfileSection[] = [
    {
      title: 'Información Personal',
      items: [
        {
          icon: 'person',
          label: 'Nombre',
          value: 'Ana García Rodríguez',
          type: 'info',
        },
        {
          icon: 'email',
          label: 'Email',
          value: 'ana.garcia@example.com',
          type: 'info',
        },
        {
          icon: 'phone',
          label: 'Teléfono',
          value: '+54 11 4567-8900',
          type: 'info',
        },
        {
          icon: 'badge',
          label: 'DNI',
          value: '35.678.901',
          type: 'info',
        },
      ],
    },
    {
      title: 'Hijos',
      items: [
        {
          icon: 'face',
          label: 'Juan Pérez García',
          value: '3er Grado B',
          type: 'action',
          onPress: () => {},
        },
        {
          icon: 'face',
          label: 'María Pérez García',
          value: '5to Grado A',
          type: 'action',
          onPress: () => {},
        },
      ],
    },
    {
      title: 'Configuración',
      items: [
        {
          icon: 'notifications',
          label: 'Notificaciones Push',
          type: 'switch',
          switchValue: notificationsEnabled,
          onSwitchChange: setNotificationsEnabled,
        },
        {
          icon: 'mail',
          label: 'Notificaciones por Email',
          type: 'switch',
          switchValue: emailNotifications,
          onSwitchChange: setEmailNotifications,
        },
        {
          icon: 'lock',
          label: 'Cambiar Contraseña',
          type: 'action',
          onPress: () => {},
        },
        {
          icon: 'language',
          label: 'Idioma',
          value: 'Español',
          type: 'action',
          onPress: () => {},
        },
      ],
    },
    {
      title: 'Soporte',
      items: [
        {
          icon: 'help',
          label: 'Centro de Ayuda',
          type: 'action',
          onPress: () => {},
        },
        {
          icon: 'chat',
          label: 'Contactar Soporte',
          type: 'action',
          onPress: () => {},
        },
        {
          icon: 'description',
          label: 'Términos y Condiciones',
          type: 'action',
          onPress: () => {},
        },
        {
          icon: 'privacy-tip',
          label: 'Política de Privacidad',
          type: 'action',
          onPress: () => {},
        },
      ],
    },
  ];

  const renderProfileItem = (item: ProfileItem, isLast: boolean) => {
    if (item.type === 'switch') {
      return (
        <View key={item.label} style={[styles.itemContainer, !isLast && styles.itemBorder]}>
          <View style={styles.itemLeft}>
            <Icon name={item.icon} size={22} color="#007AFF" />
            <Text style={styles.itemLabel}>{item.label}</Text>
          </View>
          <Switch
            value={item.switchValue}
            onValueChange={item.onSwitchChange}
            trackColor={{ false: '#E5E5EA', true: '#34C759' }}
            thumbColor="#fff"
          />
        </View>
      );
    }

    const content = (
      <View style={[styles.itemContainer, !isLast && styles.itemBorder]}>
        <View style={styles.itemLeft}>
          <Icon name={item.icon} size={22} color="#007AFF" />
          <Text style={styles.itemLabel}>{item.label}</Text>
        </View>
        <View style={styles.itemRight}>
          {item.value && <Text style={styles.itemValue}>{item.value}</Text>}
          {item.type === 'action' && (
            <Icon name="chevron-right" size={20} color="#C7C7CC" />
          )}
        </View>
      </View>
    );

    if (item.type === 'action') {
      return (
        <TouchableOpacity key={item.label} onPress={item.onPress}>
          {content}
        </TouchableOpacity>
      );
    }

    return <View key={item.label}>{content}</View>;
  };

  return (
    <View style={styles.container}>
      <IOSHeader
        title="Perfil"
        scrollY={scrollY}
        showBackButton={true}
        onBackPress={() => navigation.goBack()}
      />

      <Animated.ScrollView
        style={styles.scrollView}
        contentContainerStyle={{
          paddingTop: totalHeaderHeight,
          paddingBottom: 100,
        }}
        scrollEventThrottle={16}
        onScroll={Animated.event(
          [{ nativeEvent: { contentOffset: { y: scrollY } } }],
          { useNativeDriver: true }
        )}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
        }
      >
        <View style={styles.largeTitleContainer}>
          <Text style={styles.largeTitle}>Perfil</Text>
        </View>

        <View style={styles.profileHeader}>
          <View style={styles.avatarContainer}>
            <Image
              source={{ uri: 'https://via.placeholder.com/120' }}
              style={styles.avatar}
            />
            <TouchableOpacity style={styles.editAvatarButton}>
              <Icon name="camera-alt" size={20} color="#fff" />
            </TouchableOpacity>
          </View>
          <Text style={styles.userName}>Ana García Rodríguez</Text>
          <Text style={styles.userRole}>Madre de Familia</Text>
        </View>

        {profileSections.map((section) => (
          <View key={section.title} style={styles.section}>
            <Text style={styles.sectionTitle}>{section.title}</Text>
            <View style={styles.sectionContent}>
              {section.items.map((item, index) =>
                renderProfileItem(item, index === section.items.length - 1)
              )}
            </View>
          </View>
        ))}

        <TouchableOpacity style={styles.logoutButton} onPress={handleLogout}>
          <Icon name="logout" size={20} color="#FF3B30" />
          <Text style={styles.logoutText}>Cerrar Sesión</Text>
        </TouchableOpacity>

        <View style={styles.versionContainer}>
          <Text style={styles.versionText}>
            Versión {Constants.expoConfig?.version || '1.0.0'}
          </Text>
          <Text style={styles.buildText}>
            Build {Constants.expoConfig?.ios?.buildNumber || '1'}
          </Text>
        </View>
      </Animated.ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F2F2F7',
  },
  scrollView: {
    flex: 1,
  },
  largeTitleContainer: {
    paddingHorizontal: 16,
    paddingTop: 20,
    paddingBottom: 10,
  },
  largeTitle: {
    fontSize: 34,
    fontWeight: 'bold',
    color: '#000',
  },
  profileHeader: {
    alignItems: 'center',
    paddingVertical: 20,
  },
  avatarContainer: {
    position: 'relative',
    marginBottom: 16,
  },
  avatar: {
    width: 120,
    height: 120,
    borderRadius: 60,
    backgroundColor: '#E5E5EA',
  },
  editAvatarButton: {
    position: 'absolute',
    bottom: 0,
    right: 0,
    backgroundColor: '#007AFF',
    width: 36,
    height: 36,
    borderRadius: 18,
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 3,
    borderColor: '#fff',
  },
  userName: {
    fontSize: 24,
    fontWeight: '600',
    color: '#000',
    marginBottom: 4,
  },
  userRole: {
    fontSize: 16,
    color: '#8E8E93',
  },
  section: {
    marginBottom: 20,
  },
  sectionTitle: {
    fontSize: 13,
    fontWeight: '600',
    color: '#8E8E93',
    textTransform: 'uppercase',
    paddingHorizontal: 16,
    paddingVertical: 8,
  },
  sectionContent: {
    backgroundColor: '#fff',
    marginHorizontal: 16,
    borderRadius: 12,
    overflow: 'hidden',
  },
  itemContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 12,
    paddingHorizontal: 16,
    minHeight: 48,
  },
  itemBorder: {
    borderBottomWidth: 0.5,
    borderBottomColor: '#E5E5EA',
  },
  itemLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  itemRight: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  itemLabel: {
    fontSize: 16,
    color: '#000',
    marginLeft: 12,
    flex: 1,
  },
  itemValue: {
    fontSize: 15,
    color: '#8E8E93',
    marginRight: 4,
  },
  logoutButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#fff',
    marginHorizontal: 16,
    marginVertical: 20,
    paddingVertical: 14,
    borderRadius: 12,
  },
  logoutText: {
    fontSize: 16,
    fontWeight: '500',
    color: '#FF3B30',
    marginLeft: 8,
  },
  versionContainer: {
    alignItems: 'center',
    paddingBottom: 20,
  },
  versionText: {
    fontSize: 13,
    color: '#8E8E93',
    marginBottom: 2,
  },
  buildText: {
    fontSize: 12,
    color: '#C7C7CC',
  },
});