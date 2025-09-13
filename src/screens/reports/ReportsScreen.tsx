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

interface Report {
  id: string;
  title: string;
  type: 'bulletin' | 'attendance' | 'behavior' | 'medical' | 'progress';
  studentName: string;
  studentId?: string;
  grade: string;
  period: string;
  date: Date;
  status: 'available' | 'pending' | 'draft';
  downloadUrl?: string;
  summary?: string;
  isRead?: boolean;
}

const mockReports: Report[] = [
  {
    id: '1',
    title: 'Boletín de Calificaciones - 1er Trimestre',
    type: 'bulletin',
    studentName: 'Juan Pérez',
    studentId: '1',
    grade: '3er Grado B',
    period: '1er Trimestre 2024',
    date: new Date(Date.now() - 604800000),
    status: 'available',
    downloadUrl: '#',
    summary: 'Promedio General: 8.5',
    isRead: false,
  },
  {
    id: '2',
    title: 'Informe de Asistencia - Marzo',
    type: 'attendance',
    studentName: 'Juan Pérez',
    grade: '3er Grado B',
    period: 'Marzo 2024',
    date: new Date(Date.now() - 259200000),
    status: 'available',
    downloadUrl: '#',
    summary: 'Asistencia: 95% (19/20 días)',
  },
  {
    id: '3',
    title: 'Reporte de Comportamiento',
    type: 'behavior',
    studentName: 'María Pérez',
    studentId: '2',
    grade: '5to Grado A',
    period: 'Marzo 2024',
    date: new Date(Date.now() - 86400000),
    status: 'pending',
    summary: 'En proceso de evaluación',
    isRead: false,
  },
  {
    id: '4',
    title: 'Informe Médico - Control Anual',
    type: 'medical',
    studentName: 'Luis Rodríguez',
    grade: '2do Grado C',
    period: '2024',
    date: new Date(Date.now() - 1209600000),
    status: 'available',
    downloadUrl: '#',
    summary: 'Estado de salud: Óptimo',
  },
  {
    id: '5',
    title: 'Reporte de Progreso Académico',
    type: 'progress',
    studentName: 'María López',
    grade: '4to Grado B',
    period: 'Febrero 2024',
    date: new Date(Date.now() - 2592000000),
    status: 'available',
    downloadUrl: '#',
    summary: 'Mejora significativa en matemáticas',
  },
];

const filters = [
  { key: 'all', label: 'Todos', icon: 'filter-list' },
  { key: 'unread', label: 'No leídos', icon: 'markunread' },
  { key: 'student-1', label: 'Juan Pérez', icon: 'face' },
  { key: 'student-2', label: 'María Pérez', icon: 'face' },
];

export default function ReportsScreen() {
  const navigation = useNavigation();
  const insets = useSafeAreaInsets();
  const [refreshing, setRefreshing] = useState(false);
  const [selectedFilter, setSelectedFilter] = useState<string>('all');

  const scrollY = useRef(new Animated.Value(0)).current;

  const onRefresh = () => {
    setRefreshing(true);
    setTimeout(() => {
      setRefreshing(false);
    }, 2000);
  };

  const filterReports = () => {
    if (selectedFilter === 'all') {
      return mockReports;
    }
    if (selectedFilter === 'unread') {
      return mockReports.filter(report => !report.isRead);
    }
    if (selectedFilter.startsWith('student-')) {
      const studentId = selectedFilter.split('-')[1];
      return mockReports.filter(report => report.studentId === studentId);
    }
    return mockReports;
  };

  const getTypeIcon = (type: string) => {
    switch (type) {
      case 'bulletin':
        return 'school';
      case 'attendance':
        return 'event-available';
      case 'behavior':
        return 'psychology';
      case 'medical':
        return 'local-hospital';
      case 'progress':
        return 'trending-up';
      default:
        return 'description';
    }
  };

  const getTypeColor = (type: string) => {
    switch (type) {
      case 'bulletin':
        return '#007AFF';
      case 'attendance':
        return '#34C759';
      case 'behavior':
        return '#FF9500';
      case 'medical':
        return '#FF3B30';
      case 'progress':
        return '#5856D6';
      default:
        return '#8E8E93';
    }
  };

  const renderReportCard = (report: Report) => (
    <TouchableOpacity
      key={report.id}
      style={styles.card}
      onPress={() => {}}
    >
      <View style={styles.cardContent}>
        <View style={[styles.iconContainer, { backgroundColor: `${getTypeColor(report.type)}15` }]}>
          <Icon name={getTypeIcon(report.type)} size={24} color={getTypeColor(report.type)} />
        </View>

        <View style={styles.reportInfo}>
          <Text style={styles.reportTitle}>{report.title}</Text>
          <Text style={styles.studentName}>{report.studentName} - {report.grade}</Text>
          <Text style={styles.period}>{report.period}</Text>

          {report.summary && (
            <View style={styles.summaryContainer}>
              <Text style={styles.summary}>{report.summary}</Text>
            </View>
          )}

          <View style={styles.cardFooter}>
            <Text style={styles.date}>
              {format(report.date, "d 'de' MMMM", { locale: es })}
            </Text>

            {report.status === 'available' && report.downloadUrl && (
              <TouchableOpacity style={styles.downloadButton}>
                <Icon name="download" size={18} color="#007AFF" />
                <Text style={styles.downloadText}>Descargar</Text>
              </TouchableOpacity>
            )}

            {report.status === 'pending' && (
              <View style={styles.pendingBadge}>
                <Text style={styles.pendingText}>En proceso</Text>
              </View>
            )}
          </View>
        </View>
      </View>
    </TouchableOpacity>
  );

  return (
    <View style={styles.container}>
      {/* Fixed Header Bar */}
      <IOSHeader title="Boletines e Informes" scrollY={scrollY} />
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
          <Text style={styles.largeTitle}>Boletines e Informes</Text>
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

        <View style={styles.reportsList}>
          {filterReports().map(renderReportCard)}
        </View>

        {filterReports().length === 0 && (
          <View style={styles.emptyContainer}>
            <Icon name="folder-open" size={64} color="#C7C7CC" />
            <Text style={styles.emptyText}>No hay informes disponibles</Text>
          </View>
        )}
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
  reportsList: {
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
  cardContent: {
    flexDirection: 'row',
    padding: 16,
  },
  iconContainer: {
    width: 48,
    height: 48,
    borderRadius: 12,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
  },
  reportInfo: {
    flex: 1,
  },
  reportTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#000',
    marginBottom: 4,
  },
  studentName: {
    fontSize: 14,
    color: '#3C3C43',
    marginBottom: 2,
  },
  period: {
    fontSize: 13,
    color: '#8E8E93',
    marginBottom: 8,
  },
  summaryContainer: {
    backgroundColor: '#F2F2F7',
    borderRadius: 8,
    padding: 8,
    marginBottom: 8,
  },
  summary: {
    fontSize: 13,
    color: '#3C3C43',
    fontWeight: '500',
  },
  cardFooter: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  date: {
    fontSize: 12,
    color: '#8E8E93',
  },
  downloadButton: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#E3F2FF',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 12,
  },
  downloadText: {
    fontSize: 13,
    color: '#007AFF',
    fontWeight: '500',
    marginLeft: 4,
  },
  pendingBadge: {
    backgroundColor: '#FFF3CD',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 10,
  },
  pendingText: {
    fontSize: 12,
    color: '#856404',
    fontWeight: '500',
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
});