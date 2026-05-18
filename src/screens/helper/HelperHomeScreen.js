import React, { useState, useEffect } from 'react';
import {
  View, Text, StyleSheet, Switch,
  FlatList, TouchableOpacity, Alert
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { 
  collection, query, where, onSnapshot, 
  doc, updateDoc, serverTimestamp 
} from 'firebase/firestore';
import { db, auth } from '../../../firebase';
import { COLORS } from '../../constants/colors';
import { useAuth } from '../../context/AuthContext';

export default function HelperHomeScreen() {
  const { userProfile } = useAuth();
  const [available, setAvailable] = useState(false);
  const [availableJobs, setAvailableJobs] = useState([]);
  const [myJobs, setMyJobs] = useState([]);

  const toggleAvailability = async (val) => {
    setAvailable(val);
    if (auth.currentUser) {
      await updateDoc(doc(db, 'helpers', auth.currentUser.uid), { 
        available: val 
      });
    }
  };

  useEffect(() => {
    const q = query(
      collection(db, 'jobs'), 
      where('status', '==', 'searching')
    );
    return onSnapshot(q, (snap) => {
      setAvailableJobs(snap.docs.map(d => ({ id: d.id, ...d.data() })));
    });
  }, []);

  useEffect(() => {
    if (!auth.currentUser) return;
    const q = query(
      collection(db, 'jobs'),
      where('helperId', '==', auth.currentUser.uid),
      where('status', 'in', ['accepted', 'otw', 'arrived', 'inProgress'])
    );
    return onSnapshot(q, (snap) => {
      setMyJobs(snap.docs.map(d => ({ id: d.id, ...d.data() })));
    });
  }, []);

  const acceptJob = async (job) => {
    Alert.alert(
      'Accept Job', 
      `${job.serviceName} at ${job.address}.\nEarn $${job.price}?`, 
      [
        { text: 'Cancel' },
        {
          text: 'Accept!',
          onPress: async () => {
            await updateDoc(doc(db, 'jobs', job.id), {
              helperId: auth.currentUser.uid,
              helperName: userProfile?.name,
              helperRating: userProfile?.rating || 4.8,
              status: 'accepted',
              acceptedAt: serverTimestamp(),
            });
          }
        }
      ]
    );
  };

  const updateJobStatus = async (jobId, newStatus) => {
    await updateDoc(doc(db, 'jobs', jobId), {
      status: newStatus,
      [`${newStatus}At`]: serverTimestamp(),
    });
  };

  const getNextStatus = (current) => {
    const flow = { 
      accepted: 'otw', otw: 'arrived', 
      arrived: 'inProgress', inProgress: 'completed' 
    };
    return flow[current];
  };

  const getNextLabel = (current) => {
    const labels = {
      accepted: "I'm On The Way",
      otw: "I've Arrived",
      arrived: 'Start Job',
      inProgress: 'Complete Job',
    };
    return labels[current] || '';
  };

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <View>
          <Text style={styles.greeting}>
            Hello, {userProfile?.name?.split(' ')[0]} 👷
          </Text>
          <Text style={styles.subtitle}>Helper Dashboard</Text>
        </View>
        <View style={styles.availRow}>
          <Text style={[
            styles.availText, 
            { color: available ? COLORS.success : COLORS.gray }
          ]}>
            {available ? 'Available' : 'Offline'}
          </Text>
          <Switch
            value={available}
            onValueChange={toggleAvailability}
            trackColor={{ false: COLORS.gray, true: COLORS.success }}
            thumbColor={COLORS.white}
          />
        </View>
      </View>

      <View style={styles.earningsRow}>
        <View style={styles.earningCard}>
          <Text style={styles.earningVal}>{myJobs.length}</Text>
          <Text style={styles.earningLabel}>Active Jobs</Text>
        </View>
        <View style={styles.earningCard}>
          <Text style={styles.earningVal}>
            {userProfile?.totalJobs || 0}
          </Text>
          <Text style={styles.earningLabel}>Completed</Text>
        </View>
        <View style={styles.earningCard}>
          <Text style={styles.earningVal}>
            ⭐ {userProfile?.rating || 'New'}
          </Text>
          <Text style={styles.earningLabel}>Rating</Text>
        </View>
      </View>

      {myJobs.length > 0 && (
        <>
          <Text style={styles.sectionTitle}>My Active Jobs</Text>
          {myJobs.map(job => (
            <View key={job.id} style={styles.activeJobCard}>
              <View style={styles.activeJobInfo}>
                <Text style={styles.activeJobService}>{job.serviceName}</Text>
                <Text style={styles.activeJobAddr}>{job.address}</Text>
                <Text style={styles.activeJobPrice}>${job.price}</Text>
              </View>
              <TouchableOpacity
                style={styles.nextStatusBtn}
                onPress={() => updateJobStatus(job.id, getNextStatus(job.status))}
              >
                <Text style={styles.nextStatusText}>
                  {getNextLabel(job.status)}
                </Text>
              </TouchableOpacity>
            </View>
          ))}
        </>
      )}

      <Text style={styles.sectionTitle}>
        Available Jobs {availableJobs.length > 0 && `(${availableJobs.length})`}
      </Text>

      {!available && (
        <View style={styles.offlineNote}>
          <Ionicons name="power" size={18} color={COLORS.gray} />
          <Text style={styles.offlineText}>
            Toggle Available to see and accept jobs
          </Text>
        </View>
      )}

      <FlatList
        data={available ? availableJobs : []}
        keyExtractor={item => item.id}
        contentContainerStyle={{ paddingHorizontal: 16, paddingBottom: 100 }}
        renderItem={({ item }) => (
          <TouchableOpacity 
            style={styles.jobCard} 
            onPress={() => acceptJob(item)}
          >
            <View style={styles.jobLeft}>
              <View style={styles.jobIconBox}>
                <Ionicons 
                  name="briefcase" 
                  size={22} 
                  color={COLORS.secondary} 
                />
              </View>
              <View>
                <Text style={styles.jobService}>{item.serviceName}</Text>
                <Text style={styles.jobAddr} numberOfLines={1}>
                  {item.address}
                </Text>
                <Text style={styles.jobDuration}>{item.duration}</Text>
              </View>
            </View>
            <View style={styles.jobRight}>
              <Text style={styles.jobPrice}>${item.price}</Text>
              <TouchableOpacity 
                style={styles.acceptBtn} 
                onPress={() => acceptJob(item)}
              >
                <Text style={styles.acceptText}>Accept</Text>
              </TouchableOpacity>
            </View>
          </TouchableOpacity>
        )}
        ListEmptyComponent={
          available ? (
            <View style={styles.emptyState}>
              <Ionicons name="hourglass" size={48} color={COLORS.lightGray} />
              <Text style={styles.emptyText}>No jobs right now. Stand by!</Text>
            </View>
          ) : null
        }
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.background },
  header: {
    backgroundColor: COLORS.primary, paddingHorizontal: 20,
    paddingTop: 55, paddingBottom: 20,
    flexDirection: 'row', justifyContent: 'space-between', 
    alignItems: 'center',
  },
  greeting: { color: COLORS.white, fontSize: 20, fontWeight: '800' },
  subtitle: { color: COLORS.gray, fontSize: 13 },
  availRow: { alignItems: 'center', gap: 4 },
  availText: { fontSize: 12, fontWeight: '600' },
  earningsRow: { flexDirection: 'row', margin: 16, gap: 10 },
  earningCard: {
    flex: 1, backgroundColor: COLORS.white, padding: 14,
    borderRadius: 14, alignItems: 'center', elevation: 2,
  },
  earningVal: { fontSize: 20, fontWeight: '900', color: COLORS.primary },
  earningLabel: { fontSize: 11, color: COLORS.gray, marginTop: 2 },
  sectionTitle: {
    paddingHorizontal: 16, fontSize: 16, fontWeight: '800',
    color: COLORS.primary, marginBottom: 10, marginTop: 4,
  },
  activeJobCard: {
    marginHorizontal: 16, backgroundColor: COLORS.primary,
    borderRadius: 14, padding: 16, marginBottom: 10,
    flexDirection: 'row', alignItems: 'center', 
    justifyContent: 'space-between',
  },
  activeJobInfo: { flex: 1 },
  activeJobService: { color: COLORS.white, fontWeight: '700', fontSize: 15 },
  activeJobAddr: { color: COLORS.gray, fontSize: 12, marginTop: 2 },
  activeJobPrice: { 
    color: COLORS.secondary, fontWeight: '900', 
    fontSize: 18, marginTop: 4 
  },
  nextStatusBtn: {
    backgroundColor: COLORS.secondary, paddingHorizontal: 14,
    paddingVertical: 10, borderRadius: 10,
  },
  nextStatusText: { color: COLORS.white, fontWeight: '700', fontSize: 12 },
  offlineNote: {
    flexDirection: 'row', alignItems: 'center', gap: 8,
    marginHorizontal: 16, marginBottom: 10,
  },
  offlineText: { color: COLORS.gray, fontSize: 13 },
  jobCard: {
    backgroundColor: COLORS.white, borderRadius: 14,
    padding: 14, marginBottom: 10,
    flexDirection: 'row', justifyContent: 'space-between', 
    alignItems: 'center', elevation: 2,
  },
  jobLeft: { flexDirection: 'row', gap: 12, alignItems: 'center', flex: 1 },
  jobIconBox: {
    width: 44, height: 44, borderRadius: 12,
    backgroundColor: COLORS.secondary + '15',
    justifyContent: 'center', alignItems: 'center',
  },
  jobService: { fontSize: 14, fontWeight: '700', color: COLORS.primary },
  jobAddr: { fontSize: 12, color: COLORS.gray, marginTop: 2, maxWidth: 180 },
  jobDuration: { fontSize: 11, color: COLORS.gray, marginTop: 2 },
  jobRight: { alignItems: 'flex-end', gap: 6 },
  jobPrice: { fontSize: 18, fontWeight: '900', color: COLORS.secondary },
  acceptBtn: {
    backgroundColor: COLORS.primary, paddingHorizontal: 12,
    paddingVertical: 7, borderRadius: 8,
  },
  acceptText: { color: COLORS.white, fontWeight: '700', fontSize: 12 },
  emptyState: { alignItems: 'center', paddingTop: 60, gap: 12 },
  emptyText: { color: COLORS.gray, fontSize: 15 },
});
