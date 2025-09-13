import React, { useState, useRef } from 'react';
import {
  View,
  ScrollView,
  Text,
  StyleSheet,
  RefreshControl,
  Animated,
  TouchableOpacity,
  Dimensions,
  Platform,
} from 'react-native';
import { useNavigation } from '@react-navigation/native';
import Icon from 'react-native-vector-icons/MaterialIcons';
import { format } from 'date-fns';
import { es } from 'date-fns/locale';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import IOSHeader from '@/components/IOSHeader';

const { width } = Dimensions.get('window');

interface ExitPermission {
  id: string;
  studentName: string;
  studentId?: string;
  grade: string;
  requestDate: Date;
  exitDate: Date;
  exitTime: string;
  returnTime?: string;
  authorizedPerson: string;
  authorizedPersonDNI: string;
  reason: string;
  status: 'pending' | 'approved' | 'rejected';
  comments?: string;
  isRead?: boolean;
}

const mockPermissions: ExitPermission[] = [
  {
    id: '1',
    studentName: 'Juan Pérez',
    studentId: '1',
    grade: '3er Grado B',
    requestDate: new Date(Date.now() - 86400000),
    exitDate: new Date(Date.now() + 86400000),
    exitTime: '14:00',
    returnTime: '16:00',
    authorizedPerson: 'María Pérez',
    authorizedPersonDNI: '12345678',
    reason: 'Cita médica',
    status: 'approved',
    isRead: true,
  },
  {
    id: '2',
    studentName: 'María Pérez',
    studentId: '2',
    grade: '5to Grado A',
    requestDate: new Date(),
    exitDate: new Date(Date.now() + 172800000),
    exitTime: '11:30',
    authorizedPerson: 'Carlos García',
    authorizedPersonDNI: '87654321',
    reason: 'Trámite familiar urgente',
    status: 'pending',
    isRead: false,
  },
  {
    id: '3',
    studentName: 'Luis Rodríguez',
    grade: '2do Grado C',
    requestDate: new Date(Date.now() - 172800000),
    exitDate: new Date(Date.now() - 86400000),
    exitTime: '15:00',
    authorizedPerson: 'Ana Rodríguez',
    authorizedPersonDNI: '11223344',
    reason: 'Viaje familiar',
    status: 'rejected',
    comments: 'No se presentó documentación requerida',
  },
  {
    id: '4',
    studentName: 'María López',
    grade: '4to Grado B',
    requestDate: new Date(Date.now() - 259200000),
    exitDate: new Date(Date.now() - 172800000),
    exitTime: '12:00',
    returnTime: '14:30',
    authorizedPerson: 'Pedro López',
    authorizedPersonDNI: '44556677',
    reason: 'Cita con especialista',
    status: 'approved',
  },
];

export default function ExitPermissionsScreen() {
  const navigation = useNavigation();
  const insets = useSafeAreaInsets();
  const [refreshing, setRefreshing] = useState(false);
  const [selectedFilter, setSelectedFilter] = useState<string>('all');

  const filters = [
    { key: 'all', label: 'Todos', icon: 'filter-list' },
    { key: 'unread', label: 'No leídos', icon: 'markunread' },
    { key: 'student-1', label: 'Juan Pérez', icon: 'face' },
    { key: 'student-2', label: 'María Pérez', icon: 'face' },
  ];

  const scrollY = useRef(new Animated.Value(0)).current;

  const onRefresh = () => {
    setRefreshing(true);
    setTimeout(() => {
      setRefreshing(false);
    }, 2000);
  };

  const filterPermissions = () => {
    if (selectedFilter === 'all') {
      return mockPermissions;
    }
    if (selectedFilter === 'unread') {
      return mockPermissions.filter(p => !p.isRead);
    }
    if (selectedFilter.startsWith('student-')) {
      const studentId = selectedFilter.split('-')[1];
      return mockPermissions.filter(p => p.studentId === studentId);
    }
    return mockPermissions;
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'approved':
        return '#34C759';
      case 'rejected':
        return '#FF3B30';
      case 'pending':
        return '#FF9500';
      default:
        return '#8E8E93';
    }
  };

  const getStatusText = (status: string) => {
    switch (status) {
      case 'approved':
        return 'Aprobado';
      case 'rejected':
        return 'Rechazado';
      case 'pending':
        return 'Pendiente';
      default:
        return status;
    }
  };

  const renderPermissionCard = (permission: ExitPermission) => (
    <TouchableOpacity
      key={permission.id}
      style={styles.card}
      onPress={() => {}}
    >
      <View style={styles.cardHeader}>
        <View style={styles.studentInfo}>
          <Text style={styles.studentName}>{permission.studentName}</Text>
          <Text style={styles.grade}>{permission.grade}</Text>
        </View>
        <View style={[styles.statusBadge, { backgroundColor: getStatusColor(permission.status) }]}>
          <Text style={styles.statusText}>{getStatusText(permission.status)}</Text>
        </View>
      </View>

      <View style={styles.cardContent}>
        <View style={styles.infoRow}>
          <Icon name="event" size={16} color="#8E8E93" />
          <Text style={styles.infoText}>
            Salida: {format(permission.exitDate, "d MMM", { locale: es })}
          </Text>
        </View>

        <View style={styles.infoRow}>
          <Icon name="access-time" size={16} color="#8E8E93" />
          <Text style={styles.infoText}>
            {permission.exitTime}
            {permission.returnTime && ` - ${permission.returnTime}`}
          </Text>
        </View>

        <View style={styles.infoRow}>
          <Icon name="person" size={16} color="#8E8E93" />
          <Text style={styles.infoText}>
            {permission.authorizedPerson} (DNI: {permission.authorizedPersonDNI})
          </Text>
        </View>

        <View style={styles.infoRow}>
          <Icon name="info-outline" size={16} color="#8E8E93" />
          <Text style={styles.infoText}>{permission.reason}</Text>
        </View>

        {permission.comments && (
          <View style={styles.commentsContainer}>
            <Text style={styles.commentsLabel}>Comentarios:</Text>
            <Text style={styles.commentsText}>{permission.comments}</Text>
          </View>
        )}
      </View>

      <View style={styles.cardFooter}>
        <Text style={styles.requestDate}>
          Solicitado {format(permission.requestDate, "d MMM 'a las' HH:mm", { locale: es })}
        </Text>
      </View>
    </TouchableOpacity>
  );

  return (
    <View style={styles.container}>
      {/* Fixed Header Bar */}
      <IOSHeader title="Cambios de Salida" scrollY={scrollY} />
      <Animated.ScrollView
        style={styles.scrollView}
        contentContainerStyle={{
          paddingTop: insets.top + 44,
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
        {/* Large Title */}
        <View style={styles.largeTitleContainer}>
          <Text style={styles.largeTitle}>Cambios de Salida</Text>
        </View>
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          style={styles.filterContainer}
          contentContainerStyle={styles.filterContent}
        >
          {filters.map((filter) => (
            <TouchableOpacity
              key={filter.key}
              onPress={() => setSelectedFilter(filter.key)}
              style={[
                styles.filterChip,
                selectedFilter === filter.key && styles.filterChipSelected
              ]}
            >
              <Icon
                name={filter.icon}
                size={16}
                color={selectedFilter === filter.key ? '#fff' : '#666'}
                style={{ marginRight: 6 }}
              />
              <Text style={[
                styles.filterChipText,
                selectedFilter === filter.key && styles.filterChipTextSelected
              ]}>
                {filter.label}
              </Text>
            </TouchableOpacity>
          ))}
        </ScrollView>

        <View style={styles.permissionsList}>
          {filterPermissions().map(renderPermissionCard)}
        </View>

        {filterPermissions().length === 0 && (
          <View style={styles.emptyContainer}>
            <Icon name="assignment" size={64} color="#C7C7CC" />
            <Text style={styles.emptyText}>No hay solicitudes</Text>
          </View>
        )}
      </Animated.ScrollView>

      <TouchableOpacity
        style={styles.fab}
        onPress={() => navigation.navigate('CreateExitPermission' as never)}
      >
        <Icon name="add" size={24} color="#fff" />
      </TouchableOpacity>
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
  filterContainer: {
    height: 44,
    marginBottom: 16,
  },
  filterContent: {
    paddingHorizontal: 16,
    alignItems: 'center',
  },
  filterChip: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 8,
    marginRight: 8,
    borderRadius: 18,
    backgroundColor: '#fff',
    borderWidth: 1,
    borderColor: '#E5E5EA',
  },
  filterChipSelected: {
    backgroundColor: '#007AFF',
    borderColor: '#007AFF',
  },
  filterChipText: {
    fontSize: 14,
    color: '#333',
    fontWeight: '500',
  },
  filterChipTextSelected: {
    color: '#fff',
  },
  badge: {
    backgroundColor: '#FF3B30',
    borderRadius: 10,
    paddingHorizontal: 6,
    paddingVertical: 2,
    marginLeft: 6,
  },
  badgeText: {
    color: '#fff',
    fontSize: 11,
    fontWeight: 'bold',
  },
  permissionsList: {
    paddingHorizontal: 16,
  },
  card: {
    backgroundColor: '#fff',
    borderRadius: 12,
    marginBottom: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  cardHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    padding: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#F2F2F7',
  },
  studentInfo: {
    flex: 1,
  },
  studentName: {
    fontSize: 17,
    fontWeight: '600',
    color: '#000',
    marginBottom: 4,
  },
  grade: {
    fontSize: 14,
    color: '#8E8E93',
  },
  statusBadge: {
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 12,
  },
  statusText: {
    color: '#fff',
    fontSize: 12,
    fontWeight: '600',
  },
  cardContent: {
    padding: 16,
  },
  infoRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 8,
  },
  infoText: {
    fontSize: 14,
    color: '#3C3C43',
    marginLeft: 8,
    flex: 1,
  },
  commentsContainer: {
    marginTop: 8,
    padding: 8,
    backgroundColor: '#FFF3CD',
    borderRadius: 8,
  },
  commentsLabel: {
    fontSize: 12,
    fontWeight: '600',
    color: '#856404',
    marginBottom: 4,
  },
  commentsText: {
    fontSize: 13,
    color: '#856404',
  },
  cardFooter: {
    padding: 16,
    paddingTop: 0,
  },
  requestDate: {
    fontSize: 12,
    color: '#8E8E93',
  },
  emptyContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingVertical: 100,
  },
  emptyText: {
    marginTop: 16,
    fontSize: 17,
    color: '#8E8E93',
  },
  fab: {
    position: 'absolute',
    bottom: 20,
    right: 20,
    width: 56,
    height: 56,
    borderRadius: 28,
    backgroundColor: '#007AFF',
    justifyContent: 'center',
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 6,
    elevation: 8,
  },
});