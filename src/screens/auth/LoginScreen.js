import React, { useState } from 'react';
import { 
  View, Text, TextInput, TouchableOpacity, 
  StyleSheet, Alert, KeyboardAvoidingView, Platform 
} from 'react-native';
import { signInWithEmailAndPassword } from 'firebase/auth';
import { auth } from '../../../firebase';
import { COLORS } from '../../constants/colors';
import { Ionicons } from '@expo/vector-icons';

export default function LoginScreen({ navigation }) {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [showPass, setShowPass] = useState(false);

  const handleLogin = async () => {
    if (!email || !password) 
      return Alert.alert('Error', 'Please fill in all fields');
    setLoading(true);
    try {
      await signInWithEmailAndPassword(auth, email, password);
    } catch (e) {
      Alert.alert('Login Failed', e.message);
    }
    setLoading(false);
  };

  return (
    <KeyboardAvoidingView 
      style={styles.container} 
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
    >
      <View style={styles.header}>
        <Text style={styles.logo}>VOZDA</Text>
        <Text style={styles.subtitle}>How can I help you?</Text>
      </View>

      <View style={styles.form}>
        <TextInput
          style={styles.input}
          placeholder="Email"
          placeholderTextColor={COLORS.gray}
          value={email}
          onChangeText={setEmail}
          keyboardType="email-address"
          autoCapitalize="none"
        />
        <View style={styles.passRow}>
          <TextInput
            style={[styles.input, { flex: 1, marginBottom: 0 }]}
            placeholder="Password"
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

        <TouchableOpacity 
          style={styles.button} 
          onPress={handleLogin} 
          disabled={loading}
        >
          <Text style={styles.buttonText}>
            {loading ? 'Signing in...' : 'Sign In'}
          </Text>
        </TouchableOpacity>

        <TouchableOpacity 
          onPress={() => navigation.navigate('Register')}
        >
          <Text style={styles.link}>
            Don't have an account?{' '}
            <Text style={{ color: COLORS.secondary }}>Register</Text>
          </Text>
        </TouchableOpacity>
      </View>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: { 
    flex: 1, 
    backgroundColor: COLORS.primary, 
    justifyContent: 'center', 
    paddingHorizontal: 30 
  },
  header: { alignItems: 'center', marginBottom: 50 },
  logo: { 
    fontSize: 44, 
    fontWeight: '900', 
    color: COLORS.secondary, 
    letterSpacing: 6 
  },
  subtitle: { color: COLORS.gray, fontSize: 16, marginTop: 8 },
  form: { gap: 16 },
  input: { 
    backgroundColor: COLORS.accent, 
    color: COLORS.white, 
    paddingHorizontal: 20, 
    paddingVertical: 16, 
    borderRadius: 12, 
    fontSize: 16 
  },
  passRow: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  eyeBtn: { 
    padding: 14, 
    backgroundColor: COLORS.accent, 
    borderRadius: 12 
  },
  button: { 
    backgroundColor: COLORS.secondary, 
    paddingVertical: 18, 
    borderRadius: 12, 
    alignItems: 'center', 
    marginTop: 8 
  },
  buttonText: { color: COLORS.white, fontSize: 16, fontWeight: '700' },
  link: { color: COLORS.gray, textAlign: 'center', marginTop: 16 },
});
