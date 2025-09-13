import React from 'react';
import { View, Text, StyleSheet, SafeAreaView, TouchableOpacity, ScrollView } from 'react-native';

export default function App() {
  const sections = ['Novedades', 'Eventos', 'Mensajes', 'Salidas', 'Boletines'];
  const [activeTab, setActiveTab] = React.useState(0);

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.headerTitle}>ColeApp</Text>
      </View>

      <ScrollView style={styles.content}>
        <View style={styles.card}>
          <Text style={styles.sectionTitle}>{sections[activeTab]}</Text>
          <Text style={styles.welcomeText}>
            Bienvenido a la sección de {sections[activeTab].toLowerCase()}
          </Text>

          {activeTab === 0 && (
            <View style={styles.newsCard}>
              <Text style={styles.newsTitle}>📢 Reunión de Padres</Text>
              <Text style={styles.newsContent}>
                Se convoca a reunión de padres para el próximo viernes a las 18:00 hrs.
              </Text>
            </View>
          )}

          {activeTab === 1 && (
            <View style={styles.eventCard}>
              <Text style={styles.eventTitle}>🎉 Festival de Primavera</Text>
              <Text style={styles.eventContent}>
                15 de Octubre - Gran festival con actividades para toda la familia
              </Text>
            </View>
          )}

          {activeTab === 2 && (
            <View style={styles.messageCard}>
              <Text style={styles.messageTitle}>💬 Mensaje de la Directora</Text>
              <Text style={styles.messageContent}>
                Estimados padres, les informamos sobre las nuevas medidas...
              </Text>
            </View>
          )}

          {activeTab === 3 && (
            <View style={styles.permitCard}>
              <Text style={styles.permitTitle}>🚶 Solicitar Permiso de Salida</Text>
              <TouchableOpacity style={styles.button}>
                <Text style={styles.buttonText}>Nueva Solicitud</Text>
              </TouchableOpacity>
            </View>
          )}

          {activeTab === 4 && (
            <View style={styles.reportCard}>
              <Text style={styles.reportTitle}>📊 Boletín Q3 2024</Text>
              <Text style={styles.reportContent}>
                Calificaciones del tercer trimestre disponibles
              </Text>
            </View>
          )}
        </View>
      </ScrollView>

      <View style={styles.tabBar}>
        {sections.map((section, index) => (
          <TouchableOpacity
            key={index}
            style={[styles.tab, activeTab === index && styles.activeTab]}
            onPress={() => setActiveTab(index)}
          >
            <Text style={[styles.tabText, activeTab === index && styles.activeTabText]}>
              {section}
            </Text>
          </TouchableOpacity>
        ))}
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f5f5f5',
  },
  header: {
    backgroundColor: '#2089dc',
    padding: 20,
    paddingTop: 10,
    alignItems: 'center',
  },
  headerTitle: {
    color: 'white',
    fontSize: 24,
    fontWeight: 'bold',
  },
  content: {
    flex: 1,
    padding: 20,
  },
  card: {
    backgroundColor: 'white',
    borderRadius: 10,
    padding: 20,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  sectionTitle: {
    fontSize: 22,
    fontWeight: 'bold',
    marginBottom: 10,
    color: '#333',
  },
  welcomeText: {
    fontSize: 16,
    color: '#666',
    marginBottom: 20,
  },
  newsCard: {
    backgroundColor: '#e3f2fd',
    padding: 15,
    borderRadius: 8,
    marginTop: 10,
  },
  newsTitle: {
    fontSize: 18,
    fontWeight: '600',
    marginBottom: 8,
  },
  newsContent: {
    fontSize: 14,
    color: '#555',
  },
  eventCard: {
    backgroundColor: '#f3e5f5',
    padding: 15,
    borderRadius: 8,
    marginTop: 10,
  },
  eventTitle: {
    fontSize: 18,
    fontWeight: '600',
    marginBottom: 8,
  },
  eventContent: {
    fontSize: 14,
    color: '#555',
  },
  messageCard: {
    backgroundColor: '#e8f5e9',
    padding: 15,
    borderRadius: 8,
    marginTop: 10,
  },
  messageTitle: {
    fontSize: 18,
    fontWeight: '600',
    marginBottom: 8,
  },
  messageContent: {
    fontSize: 14,
    color: '#555',
  },
  permitCard: {
    backgroundColor: '#fff3e0',
    padding: 15,
    borderRadius: 8,
    marginTop: 10,
  },
  permitTitle: {
    fontSize: 18,
    fontWeight: '600',
    marginBottom: 15,
  },
  reportCard: {
    backgroundColor: '#fce4ec',
    padding: 15,
    borderRadius: 8,
    marginTop: 10,
  },
  reportTitle: {
    fontSize: 18,
    fontWeight: '600',
    marginBottom: 8,
  },
  reportContent: {
    fontSize: 14,
    color: '#555',
  },
  button: {
    backgroundColor: '#2089dc',
    padding: 12,
    borderRadius: 8,
    alignItems: 'center',
  },
  buttonText: {
    color: 'white',
    fontSize: 16,
    fontWeight: '600',
  },
  tabBar: {
    flexDirection: 'row',
    backgroundColor: 'white',
    borderTopWidth: 1,
    borderTopColor: '#e0e0e0',
  },
  tab: {
    flex: 1,
    paddingVertical: 15,
    alignItems: 'center',
  },
  activeTab: {
    borderTopWidth: 3,
    borderTopColor: '#2089dc',
  },
  tabText: {
    fontSize: 11,
    color: '#666',
  },
  activeTabText: {
    color: '#2089dc',
    fontWeight: '600',
  },
});