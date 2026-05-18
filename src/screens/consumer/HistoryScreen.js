import React, { useState, useEffect } from 'react';
import { 
  View, Text, StyleSheet, FlatList 
} from 'react-native';
import { collection, query, where, orderBy, onSnapshot } from 'firebase/firestore';
import { db, auth } from '../../../firebase';
import { COLORS } from '../../constants/colors';
import { Ionicons } from '@expo/vector-icons';

const STATUS_COLORS = {
  completed: COLORS.success, 
  rated: COLORS.success,
  cancelled: '#F44336', 
  inProgress: COLORS.warning,
  searching: COLORS.warning,
  accepted: COLORS.warning,
};

export default function HistoryScreen() {
  const [jobs, setJobs] = useState([]);

  useEffect(() => {
    if (!auth.currentUser) return;
    const q = query(
      collection(db, 'jobs'),
      where('consumerId', '==', auth.currentUser.uid),
      orderBy('createdAt', 'desc')
    );
    return onSnapshot(q, snap => {
      setJobs(snap.docs.map(d => ({ id: d.id, ...d.data() })));
    });
  }, []);

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.title}>My Bookings</Text>
      </View>
      <FlatList
        data={jobs}
        keyExtractor={item => item.id}
        contentContainerStyle={{ padding: 16 }}
        ListEmptyComponent={
          <View style={styles.empty}>
            <Ionicons 
              name="calendar-outline" 
              size={64} 
              color={COLORS.lightGray} 
            />
            <Text style={styles.emptyText}>No bookings yet</Text>
            <Text style={styles.emptySubText}>
              Your service history will appear here
            </Text>
          </View>
        }
        renderItem={({ item }) => (
          <View style={styles.jobCard}>
            <View style={styles.jobLeft}>
              <Text style={styles.jobService}>{item.serviceName}</Text>
              <Text style={styles.jobAddr} numberOfLines={1}>
                {item.address}
              </Text>
              <Text style={styles.jobDuration}>
                {item.duration} · {item.isPeak ? 'Peak' : 'Normal'}
              </Text>
            </View>
            <View style={styles.jobRight}>
              <Text style={styles.jobPrice}>${item.price}</Text>
              <View style={[
                styles.statusBadge, 
                { backgroundColor: (STATUS_COLORS[item.status] || COLORS.gray) + '20' }
              ]}>
                <Text style={[
                  styles.statusText, 
                  { color: STATUS_COLORS[item.status] || COLORS.gray }
                ]}>
                  {item.status}
                </Text>
              </View>
              {item.rating && (
                <View style={styles.ratingRow}>
                  <Ionicons name="star" size={12} color="#FFD700" />
                  <Text style={styles.ratingText}>{item.rating}</Text>
                </View>
              )}
            </View>
          </View>
        )}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.background },
  header: { 
    backgroundColor: COLORS.primary, 
    padding: 20, 
    paddingTop: 55 
  },
  title: { 
    color: COLORS.white, fontSize: 22, fontWeight: '900' 
  },
  jobCard: {
    backgroundColor: COLORS.white, borderRadius: 14, 
    padding: 14, marginBottom: 10, 
    flexDirection: 'row',
    justifyContent: 'space-between', 
    elevation: 1,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 4,
  },
  jobLeft: { flex: 1 },
  jobService: { 
    fontSize: 15, fontWeight: '700', color: COLORS.primary 
  },
  jobAddr: { 
    fontSize: 12, color: COLORS.gray, marginTop: 3 
  },
  jobDuration: { 
    fontSize: 11, color: COLORS.gray, marginTop: 2 
  },
  jobRight: { alignItems: 'flex-end', gap: 4 },
  jobPrice: { 
    fontSize: 18, fontWeight: '900', color: COLORS.secondary 
  },
  statusBadge: { 
    paddingHorizontal: 8, paddingVertical: 3, borderRadius: 8 
  },
  statusText: { 
    fontSize: 11, fontWeight: '600', textTransform: 'capitalize' 
  },
  ratingRow: { 
    flexDirection: 'row', alignItems: 'center', gap: 3 
  },
  ratingText: { fontSize: 12, color: COLORS.gray },
  empty: { 
    alignItems: 'center', paddingTop: 80, gap: 12 
  },
  emptyText: { 
    color: COLORS.darkGray, fontSize: 18, fontWeight: '700' 
  },
  emptySubText: { 
    color: COLORS.gray, fontSize: 14 
  },
});
