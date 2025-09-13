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
import { format } from 'date-fns';
import { es } from 'date-fns/locale';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import IOSHeader from '@/components/IOSHeader';
import { useHeaderHeight } from '@/hooks/useHeaderHeight';

const { width } = Dimensions.get('window');

interface NewsItem {
  id: string;
  title: string;
  content: string;
  summary: string;
  author: string;
  authorRole: string;
  category: string;
  publishedAt: Date;
  imageUrl?: string;
  priority: 'normal' | 'high' | 'urgent';
  attachments?: string[];
  isRead?: boolean;
  studentId?: string;
  studentName?: string;
}

const mockNews: NewsItem[] = [
  {
    id: '1',
    title: 'Reunión de Padres - 3er Grado',
    summary: 'Se convoca a reunión de padres para el próximo viernes',
    content: 'Estimados padres de familia, los esperamos el próximo viernes...',
    author: 'Prof. María García',
    authorRole: 'Directora',
    category: 'Académico',
    publishedAt: new Date(),
    priority: 'high',
    imageUrl: 'https://via.placeholder.com/400x200',
    isRead: false,
    studentId: '1',
    studentName: 'Juan Pérez',
  },
  {
    id: '2',
    title: 'Festival de Primavera 2024',
    summary: 'Gran festival con actividades para toda la familia',
    content: 'Este año celebraremos nuestro tradicional festival...',
    author: 'Coord. Eventos',
    authorRole: 'Administración',
    category: 'Eventos',
    publishedAt: new Date(Date.now() - 86400000),
    priority: 'normal',
    imageUrl: 'https://via.placeholder.com/400x200',
    isRead: true,
  },
  {
    id: '3',
    title: 'Cambio de Horario Temporal',
    summary: 'Salida anticipada el día jueves por mantenimiento',
    content: 'Se informa a los padres que el día jueves...',
    author: 'Administración',
    authorRole: 'Secretaría',
    category: 'Urgente',
    publishedAt: new Date(Date.now() - 172800000),
    priority: 'urgent',
    isRead: false,
    studentId: '2',
    studentName: 'María Pérez',
  },
  {
    id: '4',
    title: 'Inscripciones Actividades Extracurriculares',
    summary: 'Abiertas las inscripciones para deportes y artes',
    content: 'Ya están disponibles las inscripciones para...',
    author: 'Depto. Deportes',
    authorRole: 'Coordinación',
    category: 'Deportes',
    publishedAt: new Date(Date.now() - 259200000),
    priority: 'normal',
    imageUrl: 'https://via.placeholder.com/400x200',
    isRead: true,
    studentId: '1',
    studentName: 'Juan Pérez',
  },
];

const filters = [
  { key: 'all', label: 'Todos', icon: 'filter-list' },
  { key: 'unread', label: 'No leídos', icon: 'markunread' },
  { key: 'student-1', label: 'Juan Pérez', icon: 'face' },
  { key: 'student-2', label: 'María Pérez', icon: 'face' },
];

export default function NewsScreen() {
  const navigation = useNavigation();
  const insets = useSafeAreaInsets();
  const { totalHeaderHeight } = useHeaderHeight();
  const [refreshing, setRefreshing] = useState(false);
  const [selectedFilter, setSelectedFilter] = useState<string>('all');

  const scrollY = useRef(new Animated.Value(0)).current;

  const onRefresh = () => {
    setRefreshing(true);
    setTimeout(() => {
      setRefreshing(false);
    }, 2000);
  };

  const filterNews = () => {
    if (selectedFilter === 'all') {
      return mockNews;
    }
    if (selectedFilter === 'unread') {
      return mockNews.filter(item => !item.isRead);
    }
    if (selectedFilter.startsWith('student-')) {
      const studentId = selectedFilter.split('-')[1];
      return mockNews.filter(item => item.studentId === studentId);
    }
    return mockNews;
  };

  const renderNewsCard = (item: NewsItem) => (
    <TouchableOpacity
      key={item.id}
      onPress={() => navigation.navigate('NewsDetail' as never, { newsId: item.id } as never)}
      style={styles.cardTouchable}
    >
      <View style={styles.card}>
        {item.imageUrl && (
          <Image source={{ uri: item.imageUrl }} style={styles.cardImage} />
        )}
        <View style={styles.cardContent}>
          {item.priority === 'urgent' && (
            <View style={styles.urgentBadge}>
              <Icon name="priority-high" size={14} color="#fff" />
              <Text style={styles.urgentText}>URGENTE</Text>
            </View>
          )}

          <View style={styles.cardHeader}>
            <Text style={styles.cardCategory}>{item.category.toUpperCase()}</Text>
            {!item.isRead && (
              <View style={styles.unreadBadge}>
                <Text style={styles.unreadText}>NUEVO</Text>
              </View>
            )}
            {item.studentName && (
              <Text style={styles.studentTag}>{item.studentName}</Text>
            )}
          </View>
          <Text style={styles.cardTitle}>{item.title}</Text>
          <Text style={styles.cardSummary} numberOfLines={2}>
            {item.summary}
          </Text>

          <View style={styles.cardFooter}>
            <Text style={styles.cardAuthor}>{item.author}</Text>
            <Text style={styles.cardDate}>
              {format(item.publishedAt, "d MMM", { locale: es })}
            </Text>
          </View>
        </View>
      </View>
    </TouchableOpacity>
  );

  return (
    <View style={styles.container}>
      {/* Fixed Header Bar */}
      <IOSHeader title="Novedades" scrollY={scrollY} />

      {/* Scrollable Content */}
      <Animated.ScrollView
        style={styles.scrollView}
        contentContainerStyle={{
          paddingTop: totalHeaderHeight,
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
          <Text style={styles.largeTitle}>Novedades</Text>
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

        {/* News List */}
        <View style={styles.newsList}>
          {filterNews().map(renderNewsCard)}
        </View>

        {/* Empty State */}
        {filterNews().length === 0 && (
          <View style={styles.emptyContainer}>
            <Icon name="inbox" size={64} color="#C7C7CC" />
            <Text style={styles.emptyText}>No hay novedades</Text>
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
  categoriesContainer: {
    height: 44,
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
  newsList: {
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
  urgentBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FF3B30',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 4,
    alignSelf: 'flex-start',
    marginBottom: 8,
  },
  urgentText: {
    color: '#fff',
    fontSize: 11,
    fontWeight: 'bold',
    marginLeft: 4,
  },
  cardHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 4,
    flexWrap: 'wrap',
  },
  cardCategory: {
    fontSize: 12,
    color: '#8E8E93',
    fontWeight: '600',
    marginRight: 8,
  },
  unreadBadge: {
    backgroundColor: '#007AFF',
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 4,
    marginRight: 8,
  },
  unreadText: {
    fontSize: 10,
    color: '#fff',
    fontWeight: 'bold',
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
  cardSummary: {
    fontSize: 15,
    color: '#3C3C43',
    lineHeight: 20,
    marginBottom: 12,
  },
  cardFooter: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  cardAuthor: {
    fontSize: 13,
    color: '#8E8E93',
  },
  cardDate: {
    fontSize: 13,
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
});