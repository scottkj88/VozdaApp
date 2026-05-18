import React, { useState } from 'react';
import {
  View, Text, TextInput, TouchableOpacity,
  StyleSheet, Alert, KeyboardAvoidingView,
  Platform, ScrollView
} from 'react-native';
import { createUserWithEmailAndPassword } from 'firebase/auth';
import { doc, setDoc, serverTimestamp } from 'firebase/firestore';
import { auth, db } from '../../../firebase';
import { COLORS } from '../../constants/colors';
import { Ionicons } from '@expo/vector-icons';

const ROLES = ['Consumer', 'Helper'];

export default function RegisterScreen({ navigation }) {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [password, setPassword] = useState('');
  const [role, setRole] = useState('Consumer');
  const [loading, setLoading] = useState(false);
  const [showPass, setShowPass] = useState(false);

  const handleRegister = async () => {
    if (!name || !email || !phone || !password) {
      return Alert.alert('Missing Fields', 'Please fill in all fields');
    }
    if (password.length < 6) {
      return Alert.alert('Weak Password', 'Password must be at least 6 characters');
    }
    setLoading(true);
    try {
      const cred = await createUserWithEmailAndPassword(auth, email, password);
      await setDoc(doc(db, 'users', cred.user.uid), {
        uid: cred.user.uid,
        name,
        email,
        phone,
        role: role.toLowerCase(),
        rating: 0,
        totalJobs: 0,
        verified: false,
        createdAt: serverTimestamp(),
      });
      if (role === 'Helper') {
        await setDoc(doc(db, 'helpers', cred.user.uid), {
          uid: cred.user.uid,
          name,
          phone,
          services: [],
          available: false,
          rating: 0,
          totalJobs: 0,
          verified: false,
          createdAt: serverTimestamp(),
        });
      }
    } catch (e) {
      Alert.alert('Registration Failed', e.message);
    }
    setLoading(false);
  };

  return (
    <KeyboardAvoidingView
      style={styles.container}
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
    >
      <ScrollView 
        contentContainerStyle={styles.scroll} 
        showsVerticalScrollIndicator={false}
      >
        <TouchableOpacity 
          style={styles.backBtn} 
          onPress={() => navigation.goBack()}
        >
          <Ionicons name="arrow-back" size={24} color={COLORS.white} />
        </TouchableOpacity>

        <Text style={styles.title}>Create Account</Text>
        <Text style={styles.subtitle}>Join Vozda today</Text>

        <Text style={styles.label}>I am a...</Text>
        <View style={styles.roleRow}>
          {ROLES.map((r) => (
            <TouchableOpacity
              key={r}
              style={[styles.roleBtn, role === r && styles.roleActive]}
              onPress={() => setRole(r)}
            >
              <Ionicons
                name={r === 'Consumer' ? 'person' : 'construct'}
                size={20}
                color={role === r ? COLORS.white : COLORS.gray}
              />
              <Text style={[
                styles.roleText, 
                role === r && styles.roleTextActive
              ]}>
                {r}
              </Text>
            </TouchableOpacity>
          ))}
        </View>

        <Text style={styles.label}>Full Name</Text>
        <TextInput
          style={styles.input}
          placeholder="Your full name"
          placeholderTextColor={COLORS.gray}
          value={name}
          onChangeText={setName}
        />

        <Text style={styles.label}>Email</Text>
        <TextInput
          style={styles.input}
          placeholder="your@email.com"
          placeholderTextColor={COLORS.gray}
          value={email}
          onChangeText={setEmail}
          keyboardType="email-address"
          autoCapitalize="none"
        />

        <Text style={styles.label}>Phone Number</Text>
        <TextInput
          style={styles.input}
          placeholder="+65 9XXX XXXX"
          placeholderTextColor={COLORS.gray}
          value={phone}
          onChangeText={setPhone}
          keyboardType="phone-pad"
        />

        <Text style={styles.label}>Password</Text>
        <View style={styles.passRow}>
          <TextInput
            style={[styles.input, { flex: 1, marginBottom: 0 }]}
            placeholder="Min. 6 characters"
            placeholderTextColor={COLORS.gray}
            value={password}
            onChangeText={setPassword}
            secureTextEntry={!showPass}
          />
          <TouchableOpacity 
            style={styles.eyeBtn} 
            onPress={() => setShowPass(!showPass)}
          >
            <Ionicons 
              name={showPass ? 'eye-off' : 'eye'} 
              size={20} 
              color={COLORS.gray} 
            />
          </TouchableOpacity>
        </View>

        {role === 'Helper' && (
          <View style={styles.helperNote}>
            <Ionicons 
              name="information-circle" 
              size={18} 
              color={COLORS.warning} 
            />
            <Text style={styles.helperNoteText}>
              As a Helper, you'll need to verify your 
              NRIC/FIN after registration.
            </Text>
          </View>
        )}

        <TouchableOpacity 
          style={styles.button} 
          onPress={handleRegister} 
          disabled={loading}
        >
          <Text style={styles.buttonText}>
            {loading ? 'Creating Account...' : 'Register'}
          </Text>
        </TouchableOpacity>

        <TouchableOpacity onPress={() => navigation.navigate('Login')}>
          <Text style={styles.link}>
            Already have an account?{' '}
            <Text style={{ color: COLORS.secondary }}>Sign In</Text>
          </Text>
        </TouchableOpacity>

        <View style={{ height: 40 }} />
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.primary },
  scroll: { paddingHorizontal: 24, paddingTop: 60 },
  backBtn: { marginBottom: 20 },
  title: { 
    fontSize: 32, 
    fontWeight: '900', 
    color: COLORS.white, 
    marginBottom: 6 
  },
  subtitle: { color: COLORS.gray, fontSize: 15, marginBottom: 28 },
  label: { 
    color: COLORS.gray, 
    fontSize: 13, 
    marginBottom: 6, 
    marginTop: 12 
  },
  roleRow: { flexDirection: 'row', gap: 12, marginBottom: 8 },
  roleBtn: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    paddingVertical: 14,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: COLORS.gray,
  },
  roleActive: { 
    backgroundColor: COLORS.secondary, 
    borderColor: COLORS.secondary 
  },
  roleText: { color: COLORS.gray, fontSize: 15, fontWeight: '600' },
  roleTextActive: { color: COLORS.white },
  input: {
    backgroundColor: COLORS.accent,
    color: COLORS.white,
    paddingHorizontal: 16,
    paddingVertical: 14,
    borderRadius: 12,
    fontSize: 15,
    marginBottom: 4,
  },
  passRow: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  eyeBtn: { 
    padding: 14, 
    backgroundColor: COLORS.accent, 
    borderRadius: 12 
  },
  helperNote: {
    flexDirection: 'row',
    gap: 8,
    backgroundColor: COLORS.warning + '15',
    padding: 12,
    borderRadius: 10,
    marginTop: 12,
    alignItems: 'flex-start',
  },
  helperNoteText: { 
    color: COLORS.warning, 
    fontSize: 12, 
    flex: 1, 
    lineHeight: 18 
  },
  button: {
    backgroundColor: COLORS.secondary,
    paddingVertical: 18,
    borderRadius: 14,
    alignItems: 'center',
    marginTop: 24,
  },
  buttonText: { color: COLORS.white, fontSize: 16, fontWeight: '800' },
  link: { color: COLORS.gray, textAlign: 'center', marginTop: 16 },
});
