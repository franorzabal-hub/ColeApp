import React, { useState, useRef } from 'react';
import {
  View,
  ScrollView,
  Text,
  StyleSheet,
  RefreshControl,
  Animated,
  TouchableOpacity,
  Image,
  Dimensions,
  Platform,
} from 'react-native';
import { useNavigation } from '@react-navigation/native';
import Icon from 'react-native-vector-icons/MaterialIcons';
import { format, isSameDay } from 'date-fns';
import { es } from 'date-fns/locale';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import IOSHeader from '@/components/IOSHeader';
import Calendar from '@/components/Calendar';

const { width } = Dimensions.get('window');

interface EventItem {
  id: string;
  title: string;
  description: string;
  location: string;
  date: Date;
  time: string;
  category: string;
  imageUrl?: string;
  attendees?: number;
  maxAttendees?: number;
  isRegistered?: boolean;
  isRead?: boolean;
  studentId?: string;
  studentName?: string;
}

const mockEvents: EventItem[] = [
  {
    id: '1',
    title: 'Festival de Primavera',
    description: 'Gran festival con actividades para toda la familia',
    location: 'Patio Principal',
    date: new Date(Date.now() + 86400000 * 7),
    time: '10:00 - 18:00',
    category: 'Festival',
    imageUrl: 'https://via.placeholder.com/400x200',
    attendees: 45,
    maxAttendees: 100,
    isRegistered: true,
    isRead: false,
  },
  {
    id: '2',
    title: 'Reunión de Padres 3er Grado',
    description: 'Reunión informativa sobre el progreso académico',
    location: 'Sala de Conferencias',
    date: new Date(Date.now() + 86400000 * 3),
    time: '18:30',
    category: 'Reunión',
    attendees: 25,
    maxAttendees: 30,
    isRegistered: false,
    isRead: false,
    studentId: '1',
    studentName: 'Juan Pérez',
  },
  {
    id: '3',
    title: 'Torneo de Fútbol Interescolar',
    description: 'Competencia deportiva entre colegios',
    location: 'Campo Deportivo',
    date: new Date(Date.now() + 86400000 * 14),
    time: '08:00 - 13:00',
    category: 'Deportes',
    imageUrl: 'https://via.placeholder.com/400x200',
    attendees: 120,
    maxAttendees: 200,
    isRegistered: false,
    isRead: true,
    studentId: '2',
    studentName: 'María Pérez',
  },
  {
    id: '4',
    title: 'Obra de Teatro Escolar',
    description: 'Presentación del grupo de teatro de secundaria',
    location: 'Auditorio',
    date: new Date(Date.now() + 86400000 * 10),
    time: '19:00',
    category: 'Cultural',
    imageUrl: 'https://via.placeholder.com/400x200',
    attendees: 80,
    maxAttendees: 150,
    isRegistered: true,
    isRead: true,
  },
  {
    id: '5',
    title: 'Día del Libro',
    description: 'Celebración con actividades de lectura y cuentacuentos',
    location: 'Biblioteca',
    date: new Date(Date.now() + 86400000 * 21),
    time: '09:00 - 14:00',
    category: 'Cultural',
    attendees: 60,
    maxAttendees: 100,
    isRegistered: false,
    isRead: false,
  },
];

const filters = [
  { key: 'all', label: 'Todos', icon: 'filter-list' },
  { key: 'unread', label: 'No leídos', icon: 'markunread' },
  { key: 'student-1', label: 'Juan Pérez', icon: 'face' },
  { key: 'student-2', label: 'María Pérez', icon: 'face' },
];

export default function EventsScreen() {
  const navigation = useNavigation();
  const insets = useSafeAreaInsets();
  const [refreshing, setRefreshing] = useState(false);
  const [selectedFilter, setSelectedFilter] = useState<string>('all');
  const [selectedDate, setSelectedDate] = useState<Date | null>(null);

  const scrollY = useRef(new Animated.Value(0)).current;
  const scrollViewRef = useRef<ScrollView>(null);

  const onRefresh = () => {
    setRefreshing(true);
    setTimeout(() => {
      setRefreshing(false);
    }, 2000);
  };

  const filterEvents = () => {
    let filtered = mockEvents;

    // Apply filter
    if (selectedFilter === 'unread') {
      filtered = filtered.filter(item => !item.isRead);
    } else if (selectedFilter.startsWith('student-')) {
      const studentId = selectedFilter.split('-')[1];
      filtered = filtered.filter(item => item.studentId === studentId);
    }

    // Apply date filter if a date is selected
    if (selectedDate) {
      filtered = filtered.filter(item => isSameDay(item.date, selectedDate));
    }

    // Sort by date
    return filtered.sort((a, b) => a.date.getTime() - b.date.getTime());
  };

  const handleDateSelect = (date: Date) => {
    setSelectedDate(date);
    // Scroll to events section
    scrollViewRef.current?.scrollTo({ y: 400, animated: true });
  };

  const getCategoryColor = (category: string) => {
    switch (category) {
      case 'Festival':
        return '#FF9500';
      case 'Reunión':
        return '#007AFF';
      case 'Deportes':
        return '#34C759';
      case 'Cultural':
        return '#5856D6';
      default:
        return '#8E8E93';
    }
  };

  const renderEventCard = (item: EventItem) => (
    <TouchableOpacity
      key={item.id}
      onPress={() => navigation.navigate('EventDetail' as never, { eventId: item.id, event: item } as never)}
      style={styles.cardTouchable}
    >
      <View style={styles.card}>
        {item.imageUrl && (
          <Image source={{ uri: item.imageUrl }} style={styles.cardImage} />
        )}
        <View style={styles.cardContent}>
          <View style={styles.cardHeader}>
            <View style={[styles.categoryBadge, { backgroundColor: getCategoryColor(item.category) }]}>
              <Text style={styles.categoryText}>{item.category.toUpperCase()}</Text>
            </View>
            {!item.isRead && (
              <View style={styles.unreadBadge}>
                <Text style={styles.unreadText}>NUEVO</Text>
              </View>
            )}
            {item.isRegistered && (
              <View style={styles.registeredBadge}>
                <Icon name="check-circle" size={14} color="#34C759" />
                <Text style={styles.registeredText}>Inscrito</Text>
              </View>
            )}
            {item.studentName && (
              <Text style={styles.studentTag}>{item.studentName}</Text>
            )}
          </View>

          <Text style={styles.cardTitle}>{item.title}</Text>
          <Text style={styles.cardDescription} numberOfLines={2}>
            {item.description}
          </Text>

          <View style={styles.cardDetails}>
            <View style={styles.detailRow}>
              <Icon name="event" size={16} color="#8E8E93" />
              <Text style={styles.detailText}>
                {format(item.date, "d 'de' MMMM", { locale: es })}
              </Text>
            </View>
            <View style={styles.detailRow}>
              <Icon name="access-time" size={16} color="#8E8E93" />
              <Text style={styles.detailText}>{item.time}</Text>
            </View>
            <View style={styles.detailRow}>
              <Icon name="location-on" size={16} color="#8E8E93" />
              <Text style={styles.detailText}>{item.location}</Text>
            </View>
          </View>

          {item.maxAttendees && (
            <View style={styles.attendeesContainer}>
              <View style={styles.progressBar}>
                <View
                  style={[
                    styles.progressFill,
                    { width: `${(item.attendees! / item.maxAttendees) * 100}%` },
                  ]}
                />
              </View>
              <Text style={styles.attendeesText}>
                {item.attendees}/{item.maxAttendees} asistentes confirmados
              </Text>
            </View>
          )}
        </View>
      </View>
    </TouchableOpacity>
  );

  const calendarEvents = mockEvents.map(event => ({
    id: event.id,
    date: event.date,
    title: event.title,
  }));

  return (
    <View style={styles.container}>
      <IOSHeader title="Eventos" scrollY={scrollY} />

      <Animated.ScrollView
        ref={scrollViewRef}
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
        <View style={styles.largeTitleContainer}>
          <Text style={styles.largeTitle}>Eventos</Text>
        </View>

        {/* Filters */}
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          style={styles.categoriesContainer}
          contentContainerStyle={styles.categoriesContent}
        >
          {filters.map((filter) => (
            <TouchableOpacity
              key={filter.key}
              onPress={() => setSelectedFilter(filter.key)}
              style={[
                styles.categoryChip,
                selectedFilter === filter.key && styles.categoryChipSelected
              ]}
            >
              <Icon
                name={filter.icon}
                size={16}
                color={selectedFilter === filter.key ? '#fff' : '#666'}
                style={{ marginRight: 6 }}
              />
              <Text style={[
                styles.categoryChipText,
                selectedFilter === filter.key && styles.categoryChipTextSelected
              ]}>
                {filter.label}
              </Text>
            </TouchableOpacity>
          ))}
        </ScrollView>

        {/* Calendar */}
        <Calendar
          events={calendarEvents}
          onDateSelect={handleDateSelect}
          selectedDate={selectedDate}
        />

        {/* Selected Date Header */}
        {selectedDate && (
          <View style={styles.selectedDateHeader}>
            <Text style={styles.selectedDateText}>
              Eventos del {format(selectedDate, "d 'de' MMMM", { locale: es })}
            </Text>
            <TouchableOpacity onPress={() => setSelectedDate(null)}>
              <Text style={styles.clearDateText}>Ver todos</Text>
            </TouchableOpacity>
          </View>
        )}

        {/* Events List */}
        <View style={styles.eventsList}>
          {filterEvents().map(renderEventCard)}
        </View>

        {filterEvents().length === 0 && (
          <View style={styles.emptyContainer}>
            <Icon name="event-busy" size={64} color="#C7C7CC" />
            <Text style={styles.emptyText}>
              {selectedDate
                ? `No hay eventos el ${format(selectedDate, "d 'de' MMMM", { locale: es })}`
                : 'No hay eventos'}
            </Text>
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
    paddingBottom: 8,
  },
  largeTitle: {
    fontSize: 34,
    fontWeight: 'bold',
    color: '#000',
  },
  selectedDateHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 12,
  },
  selectedDateText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#000',
  },
  clearDateText: {
    fontSize: 14,
    color: '#007AFF',
  },
  categoriesContainer: {
    height: 44,
    marginTop: 16,
    marginBottom: 16,
  },
  categoriesContent: {
    paddingHorizontal: 16,
    alignItems: 'center',
  },
  categoryChip: {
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
  categoryChipSelected: {
    backgroundColor: '#007AFF',
    borderColor: '#007AFF',
  },
  categoryChipText: {
    fontSize: 14,
    color: '#333',
    fontWeight: '500',
  },
  categoryChipTextSelected: {
    color: '#fff',
  },
  eventsList: {
    paddingHorizontal: 16,
  },
  cardTouchable: {
    marginBottom: 16,
  },
  card: {
    backgroundColor: '#fff',
    borderRadius: 12,
    overflow: 'hidden',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  cardImage: {
    width: '100%',
    height: 180,
    resizeMode: 'cover',
  },
  cardContent: {
    padding: 16,
  },
  cardHeader: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    alignItems: 'center',
    marginBottom: 8,
    gap: 8,
  },
  categoryBadge: {
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 6,
  },
  categoryText: {
    fontSize: 11,
    color: '#fff',
    fontWeight: 'bold',
  },
  unreadBadge: {
    backgroundColor: '#007AFF',
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 4,
  },
  unreadText: {
    fontSize: 10,
    color: '#fff',
    fontWeight: 'bold',
  },
  registeredBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#E8F5E9',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 4,
  },
  registeredText: {
    color: '#34C759',
    fontSize: 11,
    fontWeight: 'bold',
    marginLeft: 4,
  },
  studentTag: {
    fontSize: 11,
    color: '#666',
    backgroundColor: '#F2F2F7',
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 10,
  },
  cardTitle: {
    fontSize: 20,
    fontWeight: '600',
    color: '#000',
    marginBottom: 8,
  },
  cardDescription: {
    fontSize: 15,
    color: '#3C3C43',
    lineHeight: 20,
    marginBottom: 12,
  },
  cardDetails: {
    marginBottom: 12,
  },
  detailRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 6,
  },
  detailText: {
    fontSize: 13,
    color: '#8E8E93',
    marginLeft: 8,
  },
  attendeesContainer: {
    marginTop: 8,
  },
  progressBar: {
    height: 4,
    backgroundColor: '#E5E5EA',
    borderRadius: 2,
    marginBottom: 4,
  },
  progressFill: {
    height: '100%',
    backgroundColor: '#007AFF',
    borderRadius: 2,
  },
  attendeesText: {
    fontSize: 11,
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
    textAlign: 'center',
  },
});