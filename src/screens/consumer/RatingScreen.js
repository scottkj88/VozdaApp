import React, { useState } from 'react';
import { 
  View, Text, StyleSheet, TouchableOpacity, 
  TextInput, Alert 
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { doc, updateDoc, addDoc, collection, serverTimestamp } from 'firebase/firestore';
import { db, auth } from '../../../firebase';
import { COLORS } from '../../constants/colors';

const TAGS = [
  'Professional', 'On Time', 'Clean Work', 
  'Friendly', 'Would Book Again'
];

export default function RatingScreen({ route, navigation }) {
  const { jobId, service, price, helperId } = route.params;
  const [rating, setRating] = useState(0);
  const [comment, setComment] = useState('');
  const [loading, setLoading] = useState(false);
  const [selectedTags, setSelectedTags] = useState([]);

  const toggleTag = (tag) => {
    setSelectedTags(prev =>
      prev.includes(tag) 
        ? prev.filter(t => t !== tag) 
        : [...prev, tag]
    );
  };

  const handleSubmit = async () => {
    if (rating === 0) 
      return Alert.alert('Please rate your helper');
    setLoading(true);
    try {
      await updateDoc(doc(db, 'jobs', jobId), {
        status: 'rated', 
        rating, 
        review: comment,
      });
      await addDoc(collection(db, 'reviews'), {
        jobId, 
        consumerId: auth.currentUser.uid,
        helperId, 
        rating, 
        comment,
        tags: selectedTags,
        serviceType: service?.id,
        createdAt: serverTimestamp(),
      });
      navigation.reset({ 
        index: 0, 
        routes: [{ name: 'Home' }] 
      });
    } catch (e) {
      Alert.alert('Error', e.message);
    }
    setLoading(false);
  };

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <View style={styles.checkCircle}>
          <Ionicons name="checkmark" size={40} color={COLORS.white} />
        </View>
        <Text style={styles.title}>Job Complete!</Text>
        <Text style={styles.subtitle}>{service?.name} · ${price} paid</Text>
      </View>

      <View style={styles.card}>
        <Text style={styles.rateLabel}>Rate your helper</Text>
        <View style={styles.starsRow}>
          {[1, 2, 3, 4, 5].map((i) => (
            <TouchableOpacity key={i} onPress={() => setRating(i)}>
              <Ionicons
                name={i <= rating ? 'star' : 'star-outline'}
                size={40}
                color={i <= rating ? '#FFD700' : COLORS.lightGray}
              />
            </TouchableOpacity>
          ))}
        </View>

        <Text style={styles.tagLabel}>What went well?</Text>
        <View style={styles.tagsRow}>
          {TAGS.map(tag => (
            <TouchableOpacity
              key={tag}
              style={[
                styles.tag, 
                selectedTags.includes(tag) && styles.tagActive
              ]}
              onPress={() => toggleTag(tag)}
            >
              <Text style={[
                styles.tagText, 
                selectedTags.includes(tag) && styles.tagTextActive
              ]}>
                {tag}
              </Text>
            </TouchableOpacity>
          ))}
        </View>

        <TextInput
          style={styles.commentInput}
          placeholder="Leave a comment (optional)"
          placeholderTextColor={COLORS.gray}
          value={comment}
          onChangeText={setComment}
          multiline
          numberOfLines={3}
        />

        <TouchableOpacity 
          style={styles.submitBtn} 
          onPress={handleSubmit} 
          disabled={loading}
        >
          <Text style={styles.submitText}>
            {loading ? 'Submitting...' : 'Submit Review'}
          </Text>
        </TouchableOpacity>

        <TouchableOpacity 
          onPress={() => navigation.reset({ 
            index: 0, 
            routes: [{ name: 'Home' }] 
          })}
        >
          <Text style={styles.skipText}>Skip</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.primary },
  header: { 
    alignItems: 'center', 
    paddingTop: 80, 
    paddingBottom: 30 
  },
  checkCircle: {
    width: 80, height: 80, borderRadius: 40,
    backgroundColor: COLORS.success, 
    justifyContent: 'center',
    alignItems: 'center', 
    marginBottom: 16,
  },
  title: { 
    fontSize: 28, fontWeight: '900', color: COLORS.white 
  },
  subtitle: { color: COLORS.gray, marginTop: 8 },
  card: {
    flex: 1, backgroundColor: COLORS.white,
    borderTopLeftRadius: 30, 
    borderTopRightRadius: 30, 
    padding: 24,
  },
  rateLabel: { 
    fontSize: 18, fontWeight: '700', 
    color: COLORS.primary, textAlign: 'center', 
    marginBottom: 16 
  },
  starsRow: { 
    flexDirection: 'row', justifyContent: 'center', 
    gap: 8, marginBottom: 24 
  },
  tagLabel: { 
    fontSize: 14, color: COLORS.darkGray, marginBottom: 10 
  },
  tagsRow: { 
    flexDirection: 'row', flexWrap: 'wrap', 
    gap: 8, marginBottom: 16 
  },
  tag: {
    paddingHorizontal: 14, paddingVertical: 8, 
    borderRadius: 20, borderWidth: 1, 
    borderColor: COLORS.gray,
  },
  tagActive: { 
    backgroundColor: COLORS.primary, 
    borderColor: COLORS.primary 
  },
  tagText: { color: COLORS.gray, fontSize: 13 },
  tagTextActive: { color: COLORS.white },
  commentInput: {
    borderWidth: 1, borderColor: COLORS.lightGray, 
    borderRadius: 12, padding: 12, fontSize: 14, 
    color: COLORS.primary, height: 80, 
    textAlignVertical: 'top', marginBottom: 16,
  },
  submitBtn: {
    backgroundColor: COLORS.secondary, 
    paddingVertical: 16,
    borderRadius: 14, alignItems: 'center',
  },
  submitText: { 
    color: COLORS.white, fontWeight: '800', fontSize: 16 
  },
  skipText: { 
    color: COLORS.gray, textAlign: 'center', 
    marginTop: 14, fontSize: 14 
  },
});
