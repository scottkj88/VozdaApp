import React from 'react';
import { 
  View, Text, StyleSheet, ScrollView, 
  TouchableOpacity, FlatList 
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { COLORS } from '../../constants/colors';
import { SERVICE_CATEGORIES } from '../../constants/services';
import { useAuth } from '../../context/AuthContext';

export default function HomeScreen({ navigation }) {
  const { userProfile } = useAuth();

  return (
    <ScrollView 
      style={styles.container} 
      showsVerticalScrollIndicator={false}
    >
      <View style={styles.header}>
        <View>
          <Text style={styles.greeting}>
            Hello, {userProfile?.name?.split(' ')[0] || 'there'} 👋
          </Text>
          <Text style={styles.question}>How can I help you?</Text>
        </View>
        <TouchableOpacity style={styles.notifBtn}>
          <Ionicons 
            name="notifications-outline" 
            size={24} 
            color={COLORS.white} 
          />
        </TouchableOpacity>
      </View>

      <TouchableOpacity 
        style={styles.searchBar} 
        onPress={() => navigation.navigate('ServiceRequest')}
      >
        <Ionicons name="search" size={20} color={COLORS.gray} />
        <Text style={styles.searchText}>What service do you need?</Text>
      </TouchableOpacity>

      <TouchableOpacity 
        style={styles.emergencyBanner} 
        onPress={() => navigation.navigate('ServiceRequest', { emergency: true })}
      >
        <View>
          <Text style={styles.emergencyTitle}>⚡ Need Help NOW?</Text>
          <Text style={styles.emergencySubtitle}>
            Instant service · Helper on the way
          </Text>
        </View>
        <Ionicons 
          name="arrow-forward-circle" 
          size={36} 
          color={COLORS.white} 
        />
      </TouchableOpacity>

      <Text style={styles.sectionTitle}>Our Services</Text>
      <FlatList
        data={SERVICE_CATEGORIES}
        numColumns={4}
        scrollEnabled={false}
        keyExtractor={(item) => item.id}
        renderItem={({ item }) => (
          <TouchableOpacity
            style={styles.serviceItem}
            onPress={() => navigation.navigate('ServiceRequest', { service: item })}
          >
            <View style={[
              styles.serviceIcon, 
              { backgroundColor: item.color + '20' }
            ]}>
              <Text style={styles.serviceEmoji}>{item.icon}</Text>
            </View>
            <Text style={styles.serviceName}>{item.name}</Text>
          </TouchableOpacity>
        )}
      />

      <Text style={styles.sectionTitle}>How It Works</Text>
      <View style={styles.stepsContainer}>
        {[
          { icon: 'phone-portrait', title: 'Request', desc: 'Choose your service' },
          { icon: 'person', title: 'Engage', desc: 'Get a verified helper' },
          { icon: 'star', title: 'Rate', desc: 'Rate your experience' },
        ].map((step, i) => (
          <View key={i} style={styles.step}>
            <View style={styles.stepIcon}>
              <Ionicons 
                name={step.icon} 
                size={22} 
                color={COLORS.secondary} 
              />
            </View>
            <Text style={styles.stepTitle}>{step.title}</Text>
            <Text style={styles.stepDesc}>{step.desc}</Text>
          </View>
        ))}
      </View>

      <View style={{ height: 100 }} />
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.background },
  header: { 
    backgroundColor: COLORS.primary, 
    padding: 24, 
    paddingTop: 60, 
    flexDirection: 'row', 
    justifyContent: 'space-between', 
    alignItems: 'flex-start' 
  },
  greeting: { color: COLORS.gray, fontSize: 14 },
  question: { 
    color: COLORS.white, 
    fontSize: 22, 
    fontWeight: '800', 
    marginTop: 4 
  },
  notifBtn: { padding: 8 },
  searchBar: { 
    margin: 16, 
    backgroundColor: COLORS.white, 
    flexDirection: 'row', 
    alignItems: 'center', 
    padding: 14, 
    borderRadius: 12, 
    gap: 10, 
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.08,
    shadowRadius: 8,
  },
  searchText: { color: COLORS.gray, fontSize: 15 },
  emergencyBanner: { 
    marginHorizontal: 16, 
    backgroundColor: COLORS.secondary, 
    padding: 20, 
    borderRadius: 16, 
    flexDirection: 'row', 
    justifyContent: 'space-between', 
    alignItems: 'center' 
  },
  emergencyTitle: { 
    color: COLORS.white, 
    fontSize: 18, 
    fontWeight: '800' 
  },
  emergencySubtitle: { 
    color: 'rgba(255,255,255,0.8)', 
    marginTop: 4 
  },
  sectionTitle: { 
    paddingHorizontal: 16, 
    fontSize: 18, 
    fontWeight: '800', 
    color: COLORS.primary, 
    marginTop: 24, 
    marginBottom: 12 
  },
  serviceItem: { flex: 1, alignItems: 'center', padding: 8 },
  serviceIcon: { 
    width: 60, 
    height: 60, 
    borderRadius: 16, 
    justifyContent: 'center', 
    alignItems: 'center', 
    marginBottom: 6 
  },
  serviceEmoji: { fontSize: 28 },
  serviceName: { 
    fontSize: 11, 
    color: COLORS.darkGray, 
    textAlign: 'center', 
    fontWeight: '600' 
  },
  stepsContainer: { 
    flexDirection: 'row', 
    paddingHorizontal: 16, 
    gap: 8, 
    marginBottom: 16 
  },
  step: { 
    flex: 1, 
    backgroundColor: COLORS.white, 
    padding: 12, 
    borderRadius: 12, 
    alignItems: 'center', 
    elevation: 1 
  },
  stepIcon: { 
    width: 44, 
    height: 44, 
    borderRadius: 22, 
    backgroundColor: COLORS.secondary + '15', 
    justifyContent: 'center', 
    alignItems: 'center', 
    marginBottom: 8 
  },
  stepTitle: { 
    fontSize: 13, 
    fontWeight: '700', 
    color: COLORS.primary, 
    marginBottom: 4 
  },
  stepDesc: { 
    fontSize: 10, 
    color: COLORS.gray, 
    textAlign: 'center', 
    lineHeight: 14 
  },
});
