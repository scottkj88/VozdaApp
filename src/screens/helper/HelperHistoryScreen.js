import React, { useState, useEffect } from 'react';
import { 
  View, Text, StyleSheet, FlatList 
} from 'react-native';
import { collection, query, where, orderBy, onSnapshot } from 'firebase/firestore';
import { db, auth } from '../../../firebase';
import { COLORS } from '../../constants/colors';
import { Ionicons } from '@expo/vector-icons';

export default function HelperHistoryScreen() {
  const [jobs, setJobs] = useState([]);

  useEffect(() => {
    if (!auth.currentUser) return;
    const q = query(
      collection(db, 'jobs'),
      where('helperId', '==', auth.currentUser.uid),
      orderBy('createdAt', 'desc')
    );
    return onSnapshot(q, snap => {
      setJobs(snap.docs.map(d => ({ id: d.id, ...d.data() })));
    });
  }, []);

  const totalEarnings = jobs
    .filter(j => j.status === 'completed' || j.status === 'rated')
    .reduce((sum, j) => sum + (j.price * 0.8), 0);

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.title}>My Job History</Text>
        <View style={styles.earningsBadge}>
          <Text style={styles.earningsLabel}>Total Earned</Text>
          <Text style={styles.earningsValue}>
            ${Math.round(totalEarnings)}
          </Text>
        </View>
      </View>
      <FlatList
        data={jobs}
        keyExtractor={item => item.id}
        contentContainerStyle={{ padding: 16 }}
        ListEmptyComponent={
          <View style={styles.empty}>
            <Ionicons 
              name="briefcase-outline" 
              size={64} 
              color={COLORS.lightGray} 
            />
            <Text style={styles.emptyText}>No jobs yet</Text>
            <Text style={styles.emptySubText}>
              Accept jobs to start earning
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
              <Text style={styles.jobDuration}>{item.duration}</Text>
            </View>
            <View style={styles.jobRight}>
              <Text style={styles.jobEarning}>
                +${Math.round(item.price * 0.8)}
              </Text>
              <Text style={styles.jobTotal}>${item.price} total</Text>
              <View style={[
                styles.statusBadge,
                { backgroundColor: item.status === 'completed' || 
                  item.status === 'rated' 
                  ? COLORS.success + '20' 
                  : COLORS.warning + '20' 
                }
              ]}>
                <Text style={[
                  styles.statusText,
                  { color: item.status === 'completed' || 
                    item.status === 'rated'
                    ? COLORS.success 
                    : COLORS.warning 
                  }
                ]}>
                  {item.status}
                </Text>
              </View>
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
    paddingTop: 55,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  title: { 
    color: COLORS.white, fontSize: 22, fontWeight: '900' 
  },
  earningsBadge: { alignItems: 'flex-end' },
  earningsLabel: { color: COLORS.gray, fontSize: 11 },
  earningsValue: { 
    color: COLORS.secondary, fontSize: 22, fontWeight: '900' 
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
  jobAddr: { fontSize: 12, color: COLORS.gray, marginTop: 3 },
  jobDuration: { fontSize: 11, color: COLORS.gray, marginTop: 2 },
  jobRight: { alignItems: 'flex-end', gap: 4 },
  jobEarning: { 
    fontSize: 18, fontWeight: '900', color: COLORS.success 
  },
  jobTotal: { fontSize: 11, color: COLORS.gray },
  statusBadge: { 
    paddingHorizontal: 8, paddingVertical: 3, borderRadius: 8 
  },
  statusText: { 
    fontSize: 11, fontWeight: '600', textTransform: 'capitalize' 
  },
  empty: { alignItems: 'center', paddingTop: 80, gap: 12 },
  emptyText: { 
    color: COLORS.darkGray, fontSize: 18, fontWeight: '700' 
  },
  emptySubText: { color: COLORS.gray, fontSize: 14 },
});
