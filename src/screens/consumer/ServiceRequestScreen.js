import React, { useState } from 'react';
import { 
  View, Text, StyleSheet, TouchableOpacity, 
  ScrollView, TextInput, Alert 
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { COLORS } from '../../constants/colors';
import { db, auth } from '../../../firebase';
import { collection, addDoc, serverTimestamp } from 'firebase/firestore';

const DURATIONS = ['1 Hour', '2 Hours', '3 Hours', '4 Hours'];

export default function ServiceRequestScreen({ route, navigation }) {
  const { service } = route.params || {};
  const [duration, setDuration] = useState('1 Hour');
  const [address, setAddress] = useState('');
  const [notes, setNotes] = useState('');
  const [loading, setLoading] = useState(false);

  const basePrice = service?.basePrice || 25;
  const hours = parseInt(duration);
  const total = basePrice * hours;
  const isPeak = new Date().getHours() >= 18 || new Date().getHours() < 9;
  const finalPrice = isPeak ? Math.round(total * 1.4) : total;

  const handleSubmit = async () => {
    if (!address) 
      return Alert.alert('Address Required', 'Please enter your address');
    setLoading(true);
    try {
      const jobRef = await addDoc(collection(db, 'jobs'), {
        consumerId: auth.currentUser.uid,
        serviceType: service?.id,
        serviceName: service?.name,
        duration,
        address,
        notes,
        price: finalPrice,
        status: 'searching',
        createdAt: serverTimestamp(),
        isPeak,
      });
      navigation.navigate('Tracking', { 
        jobId: jobRef.id, 
        service, 
        price: finalPrice 
      });
    } catch (e) {
      Alert.alert('Error', e.message);
    }
    setLoading(false);
  };

  return (
    <ScrollView style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()}>
          <Ionicons name="arrow-back" size={24} color={COLORS.white} />
        </TouchableOpacity>
        <Text style={styles.title}>
          {service?.name || 'Service Request'}
        </Text>
        <View style={{ width: 24 }} />
      </View>

      <View style={styles.content}>
        <Text style={styles.label}>Duration</Text>
        <View style={styles.durationRow}>
          {DURATIONS.map((d) => (
            <TouchableOpacity
              key={d}
              style={[
                styles.durationBtn, 
                duration === d && styles.durationActive
              ]}
              onPress={() => setDuration(d)}
            >
              <Text style={[
                styles.durationText, 
                duration === d && styles.durationTextActive
              ]}>
                {d}
              </Text>
            </TouchableOpacity>
          ))}
        </View>

        <Text style={styles.label}>Address</Text>
        <TextInput
          style={styles.input}
          placeholder="Block, Unit, Street Name"
          placeholderTextColor={COLORS.gray}
          value={address}
          onChangeText={setAddress}
          multiline
        />

        <Text style={styles.label}>Special Instructions (Optional)</Text>
        <TextInput
          style={[styles.input, { height: 80 }]}
          placeholder="Any notes for the helper..."
          placeholderTextColor={COLORS.gray}
          value={notes}
          onChangeText={setNotes}
          multiline
        />

        <View style={styles.priceCard}>
          <View style={styles.priceRow}>
            <Text style={styles.priceLabel}>Base Rate</Text>
            <Text style={styles.priceValue}>${basePrice}/hr</Text>
          </View>
          <View style={styles.priceRow}>
            <Text style={styles.priceLabel}>Duration</Text>
            <Text style={styles.priceValue}>{duration}</Text>
          </View>
          {isPeak && (
            <View style={styles.priceRow}>
              <Text style={[styles.priceLabel, { color: COLORS.warning }]}>
                Peak Hour Surcharge
              </Text>
              <Text style={[styles.priceValue, { color: COLORS.warning }]}>
                +40%
              </Text>
            </View>
          )}
          <View style={[
            styles.priceRow, 
            { 
              borderTopWidth: 1, 
              borderTopColor: COLORS.lightGray, 
              marginTop: 8, 
              paddingTop: 8 
            }
          ]}>
            <Text style={[styles.priceLabel, { fontWeight: '800', fontSize: 16 }]}>
              Total
            </Text>
            <Text style={[
              styles.priceValue, 
              { color: COLORS.secondary, fontSize: 22, fontWeight: '900' }
            ]}>
              ${finalPrice}
            </Text>
          </View>
        </View>

        <TouchableOpacity 
          style={styles.submitBtn} 
          onPress={handleSubmit} 
          disabled={loading}
        >
          <Text style={styles.submitText}>
            {loading ? 'Finding Helper...' : 'Request Now'}
          </Text>
          <Ionicons name="flash" size={20} color={COLORS.white} />
        </TouchableOpacity>
      </View>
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
    alignItems: 'center' 
  },
  title: { color: COLORS.white, fontSize: 18, fontWeight: '700' },
  content: { padding: 16, gap: 12 },
  label: { 
    fontSize: 14, 
    fontWeight: '700', 
    color: COLORS.darkGray, 
    marginTop: 8 
  },
  durationRow: { flexDirection: 'row', gap: 8, flexWrap: 'wrap' },
  durationBtn: { 
    paddingHorizontal: 16, 
    paddingVertical: 10, 
    borderRadius: 20, 
    borderWidth: 1, 
    borderColor: COLORS.gray 
  },
  durationActive: { 
    backgroundColor: COLORS.primary, 
    borderColor: COLORS.primary 
  },
  durationText: { color: COLORS.darkGray, fontSize: 14 },
  durationTextActive: { color: COLORS.white, fontWeight: '700' },
  input: { 
    backgroundColor: COLORS.white, 
    borderRadius: 12, 
    padding: 14, 
    fontSize: 15, 
    color: COLORS.primary, 
    elevation: 1 
  },
  priceCard: { 
    backgroundColor: COLORS.white, 
    borderRadius: 16, 
    padding: 16, 
    elevation: 2, 
    marginTop: 8 
  },
  priceRow: { 
    flexDirection: 'row', 
    justifyContent: 'space-between', 
    paddingVertical: 6 
  },
  priceLabel: { color: COLORS.darkGray, fontSize: 14 },
  priceValue: { color: COLORS.primary, fontSize: 14, fontWeight: '600' },
  submitBtn: { 
    backgroundColor: COLORS.secondary, 
    paddingVertical: 18, 
    borderRadius: 16, 
    flexDirection: 'row', 
    justifyContent: 'center', 
    alignItems: 'center', 
    gap: 8, 
    marginTop: 8 
  },
  submitText: { color: COLORS.white, fontSize: 17, fontWeight: '800' },
});
