import React, { useState, useRef } from 'react';
import { 
  View, Text, StyleSheet, FlatList, 
  TouchableOpacity, Dimensions 
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { COLORS } from '../../constants/colors';

const { width } = Dimensions.get('window');

const slides = [
  {
    id: '1',
    title: 'Request a Service',
    description: 'Need a plumber, cleaner or locksmith? Request instantly through our mobile app.',
    icon: 'build',
    color: '#4FC3F7',
  },
  {
    id: '2',
    title: 'Verified Professionals',
    description: 'Every helper on Vozda is screened, verified and rated by real customers.',
    icon: 'shield-checkmark',
    color: '#81C784',
  },
  {
    id: '3',
    title: 'Track in Real-Time',
    description: 'Watch your helper on the map as they make their way to you.',
    icon: 'location',
    color: '#FFB74D',
  },
  {
    id: '4',
    title: 'Safe & Secure Payment',
    description: 'Pay securely via card, PayLah or PayNow. No cash needed.',
    icon: 'card',
    color: COLORS.secondary,
  },
];

export default function OnboardingScreen({ navigation }) {
  const [currentIndex, setCurrentIndex] = useState(0);
  const flatListRef = useRef(null);

  const goNext = () => {
    if (currentIndex < slides.length - 1) {
      flatListRef.current.scrollToIndex({ index: currentIndex + 1 });
      setCurrentIndex(currentIndex + 1);
    } else {
      navigation.replace('Login');
    }
  };

  return (
    <View style={styles.container}>
      <FlatList
        ref={flatListRef}
        data={slides}
        horizontal
        pagingEnabled
        showsHorizontalScrollIndicator={false}
        onMomentumScrollEnd={(e) => {
          setCurrentIndex(
            Math.round(e.nativeEvent.contentOffset.x / width)
          );
        }}
        renderItem={({ item }) => (
          <View style={[styles.slide, { width }]}>
            <View style={[
              styles.iconCircle, 
              { backgroundColor: item.color + '20' }
            ]}>
              <Ionicons name={item.icon} size={80} color={item.color} />
            </View>
            <Text style={styles.title}>{item.title}</Text>
            <Text style={styles.description}>{item.description}</Text>
          </View>
        )}
        keyExtractor={(item) => item.id}
      />

      <View style={styles.footer}>
        <View style={styles.dots}>
          {slides.map((_, i) => (
            <View 
              key={i} 
              style={[styles.dot, i === currentIndex && styles.activeDot]} 
            />
          ))}
        </View>

        <TouchableOpacity style={styles.button} onPress={goNext}>
          <Text style={styles.buttonText}>
            {currentIndex === slides.length - 1 ? 'Get Started' : 'Next'}
          </Text>
          <Ionicons name="arrow-forward" size={20} color={COLORS.white} />
        </TouchableOpacity>

        <TouchableOpacity onPress={() => navigation.replace('Login')}>
          <Text style={styles.skip}>Skip</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.primary },
  slide: { 
    flex: 1, 
    alignItems: 'center', 
    justifyContent: 'center', 
    paddingHorizontal: 40 
  },
  iconCircle: { 
    width: 160, 
    height: 160, 
    borderRadius: 80, 
    justifyContent: 'center', 
    alignItems: 'center', 
    marginBottom: 40 
  },
  title: { 
    fontSize: 28, 
    fontWeight: '800', 
    color: COLORS.white, 
    textAlign: 'center', 
    marginBottom: 16 
  },
  description: { 
    fontSize: 16, 
    color: COLORS.gray, 
    textAlign: 'center', 
    lineHeight: 24 
  },
  footer: { 
    paddingBottom: 50, 
    paddingHorizontal: 40, 
    alignItems: 'center' 
  },
  dots: { flexDirection: 'row', marginBottom: 30 },
  dot: { 
    width: 8, 
    height: 8, 
    borderRadius: 4, 
    backgroundColor: COLORS.gray, 
    marginHorizontal: 4 
  },
  activeDot: { width: 24, backgroundColor: COLORS.secondary },
  button: { 
    flexDirection: 'row', 
    backgroundColor: COLORS.secondary, 
    paddingHorizontal: 40, 
    paddingVertical: 16, 
    borderRadius: 30, 
    alignItems: 'center', 
    gap: 8, 
    marginBottom: 16 
  },
  buttonText: { color: COLORS.white, fontSize: 16, fontWeight: '700' },
  skip: { color: COLORS.gray, fontSize: 14 },
});
