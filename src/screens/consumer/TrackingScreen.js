import React, { useState, useEffect, useRef } from 'react';
import {
  View, Text, StyleSheet, TouchableOpacity,
  Animated, Alert
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { doc, onSnapshot, updateDoc, serverTimestamp } from 'firebase/firestore';
import { db } from '../../../firebase';
import { COLORS } from '../../constants/colors';

const STATUS_STEPS = [
  { key: 'searching', label: 'Finding Helper', icon: 'search' },
  { key: 'accepted', label: 'Helper Accepted', icon: 'checkmark-circle' },
  { key: 'otw', label: 'Helper On The Way', icon: 'navigate' },
  { key: 'arrived', label: 'Helper Arrived', icon: 'location' },
  { key: 'inProgress', label: 'Job In Progress', icon: 'construct' },
  { key: 'completed', label: 'Job Completed', icon: 'checkmark-done-circle' },
];

export default function TrackingScreen({ route, navigation }) {
  const { jobId, service, price } = route.params;
  const [job, setJob] = useState(null);
  const [timer, setTimer] = useState(0);
  const pulseAnim = useRef(new Animated.Value(1)).current;

  useEffect(() => {
    const pulse = Animated.loop(
      Animated.sequence([
        Animated.timing(pulseAnim, { 
          toValue: 1.3, duration: 800, useNativeDriver: true 
        }),
        Animated.timing(pulseAnim, { 
          toValue: 1, duration: 800, useNativeDriver: true 
        }),
      ])
    );
    pulse.start();
    return () => pulse.stop();
  }, []);

  useEffect(() => {
    const unsub = onSnapshot(doc(db, 'jobs', jobId), (snap) => {
      if (snap.exists()) setJob({ id: snap.id, ...snap.data() });
    });
    return unsub;
  }, [jobId]);

  useEffect(() => {
    if (job?.status === 'inProgress') {
      const interval = setInterval(() => setTimer(t => t + 1), 60000);
      return () => clearInterval(interval);
    }
  }, [job?.status]);

  const currentStep = STATUS_STEPS.findIndex(s => s.key === job?.status);

  const handleCancel = () => {
    Alert.alert('Cancel Job', 'Are you sure you want to cancel?', [
      { text: 'No' },
      {
        text: 'Yes, Cancel', 
        style: 'destructive',
        onPress: async () => {
          await updateDoc(doc(db, 'jobs', jobId), { status: 'cancelled' });
          navigation.goBack();
        }
      }
    ]);
  };

  const handleComplete = () => {
    navigation.replace('Rating', { 
      jobId, service, price, 
      helperId: job?.helperId 
    });
  };

  return (
    <View style={styles.container}>
      <View style={styles.mapPlaceholder}>
        <Ionicons name="map" size={64} color={COLORS.gray} />
        <Text style={styles.mapText}>Map View</Text>
        <Text style={styles.mapSubText}>
          Helper location will appear here
        </Text>
      </View>

      <TouchableOpacity 
        style={styles.backBtn} 
        onPress={() => navigation.goBack()}
      >
        <Ionicons name="arrow-back" size={22} color={COLORS.white} />
      </TouchableOpacity>

      <View style={styles.bottomCard}>
        <View style={styles.statusHeader}>
          {job?.status === 'searching' ? (
            <Animated.View style={[
              styles.searchingDot, 
              { transform: [{ scale: pulseAnim }] }
            ]} />
          ) : (
            <View style={[styles.statusDot, { backgroundColor: COLORS.success }]} />
          )}
          <Text style={styles.statusText}>
            {STATUS_STEPS.find(s => s.key === job?.status)?.label || 'Processing...'}
          </Text>
          <Text style={styles.priceTag}>${price}</Text>
        </View>

        <View style={styles.progressTrack}>
          {STATUS_STEPS.map((step, i) => (
            <View key={step.key} style={styles.progressStep}>
              <View style={[
                styles.progressDot,
                i <= currentStep && { backgroundColor: COLORS.secondary }
              ]}>
                <Ionicons
                  name={step.icon}
                  size={12}
                  color={i <= currentStep ? COLORS.white : COLORS.gray}
                />
              </View>
              {i < STATUS_STEPS.length - 1 && (
                <View style={[
                  styles.progressLine, 
                  i < currentStep && { backgroundColor: COLORS.secondary }
                ]} />
              )}
            </View>
          ))}
        </View>

        {job?.helperName && (
          <View style={styles.helperCard}>
            <View style={styles.helperAvatar}>
              <Ionicons name="person" size={28} color={COLORS.white} />
            </View>
            <View style={styles.helperInfo}>
              <Text style={styles.helperName}>{job.helperName}</Text>
              <View style={styles.ratingRow}>
                <Ionicons name="star" size={14} color="#FFD700" />
                <Text style={styles.ratingText}>
                  {job.helperRating || '4.8'} · {service?.name}
                </Text>
              </View>
            </View>
            <TouchableOpacity style={styles.callBtn}>
              <Ionicons name="call" size={20} color={COLORS.secondary} />
            </TouchableOpacity>
          </View>
        )}

        {job?.status === 'inProgress' && (
          <View style={styles.timerCard}>
            <Ionicons name="timer" size={20} color={COLORS.warning} />
            <Text style={styles.timerText}>
              Job in progress · {timer} min elapsed
            </Text>
          </View>
        )}

        <View style={styles.actionRow}>
          {job?.status !== 'completed' && job?.status !== 'inProgress' && (
            <TouchableOpacity style={styles.cancelBtn} onPress={handleCancel}>
              <Text style={styles.cancelText}>Cancel</Text>
            </TouchableOpacity>
          )}
          {job?.status === 'completed' && (
            <TouchableOpacity 
              style={styles.completeBtn} 
              onPress={handleComplete}
            >
              <Text style={styles.completeText}>Rate & Complete</Text>
              <Ionicons name="star" size={18} color={COLORS.white} />
            </TouchableOpacity>
          )}
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  mapPlaceholder: { 
    flex: 1, 
    backgroundColor: COLORS.lightGray,
    justifyContent: 'center',
    alignItems: 'center',
    gap: 8,
  },
  mapText: { fontSize: 18, fontWeight: '700', color: COLORS.gray },
  mapSubText: { fontSize: 13, color: COLORS.gray },
  backBtn: {
    position: 'absolute', top: 55, left: 16,
    backgroundColor: COLORS.primary, padding: 10,
    borderRadius: 12, elevation: 4,
  },
  bottomCard: {
    backgroundColor: COLORS.white, 
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24, 
    padding: 20,
    shadowColor: '#000', 
    shadowOffset: { width: 0, height: -4 },
    shadowOpacity: 0.1, 
    shadowRadius: 12, 
    elevation: 10,
  },
  statusHeader: { 
    flexDirection: 'row', 
    alignItems: 'center', 
    marginBottom: 16 
  },
  searchingDot: { 
    width: 12, height: 12, borderRadius: 6, 
    backgroundColor: COLORS.warning, marginRight: 10 
  },
  statusDot: { 
    width: 12, height: 12, borderRadius: 6, marginRight: 10 
  },
  statusText: { 
    flex: 1, fontSize: 16, fontWeight: '700', color: COLORS.primary 
  },
  priceTag: { 
    fontSize: 20, fontWeight: '900', color: COLORS.secondary 
  },
  progressTrack: { 
    flexDirection: 'row', 
    alignItems: 'center', 
    marginBottom: 16 
  },
  progressStep: { flexDirection: 'row', alignItems: 'center', flex: 1 },
  progressDot: {
    width: 24, height: 24, borderRadius: 12,
    backgroundColor: COLORS.lightGray, 
    justifyContent: 'center', alignItems: 'center',
  },
  progressLine: { flex: 1, height: 2, backgroundColor: COLORS.lightGray },
  helperCard: {
    flexDirection: 'row', alignItems: 'center',
    backgroundColor: COLORS.lightGray, padding: 12,
    borderRadius: 14, marginBottom: 12, gap: 10,
  },
  helperAvatar: {
    width: 48, height: 48, borderRadius: 24,
    backgroundColor: COLORS.primary, 
    justifyContent: 'center', alignItems: 'center',
  },
  helperInfo: { flex: 1 },
  helperName: { fontSize: 15, fontWeight: '700', color: COLORS.primary },
  ratingRow: { 
    flexDirection: 'row', alignItems: 'center', gap: 4, marginTop: 2 
  },
  ratingText: { fontSize: 13, color: COLORS.gray },
  callBtn: {
    width: 40, height: 40, borderRadius: 20,
    backgroundColor: COLORS.secondary + '15',
    justifyContent: 'center', alignItems: 'center',
  },
  timerCard: {
    flexDirection: 'row', alignItems: 'center', gap: 8,
    backgroundColor: COLORS.warning + '15', padding: 12,
    borderRadius: 10, marginBottom: 12,
  },
  timerText: { color: COLORS.warning, fontWeight: '600' },
  actionRow: { flexDirection: 'row', gap: 10 },
  cancelBtn: {
    flex: 1, paddingVertical: 14, borderRadius: 12,
    borderWidth: 1, borderColor: COLORS.gray, alignItems: 'center',
  },
  cancelText: { color: COLORS.gray, fontWeight: '600' },
  completeBtn: {
    flex: 1, paddingVertical: 14, borderRadius: 12,
    backgroundColor: COLORS.secondary, 
    flexDirection: 'row',
    justifyContent: 'center', alignItems: 'center', gap: 8,
  },
  completeText: { color: COLORS.white, fontWeight: '800', fontSize: 15 },
});
