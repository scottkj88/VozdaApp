import React from 'react';
import { 
  View, Text, StyleSheet, TouchableOpacity, 
  ScrollView, Alert 
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { signOut } from 'firebase/auth';
import { auth } from '../../../firebase';
import { COLORS } from '../../constants/colors';
import { useAuth } from '../../context/AuthContext';

const MENU_ITEMS = [
  { icon: 'person-outline', label: 'Edit Profile', screen: 'EditProfile' },
  { icon: 'card-outline', label: 'Payment Methods', screen: 'Payment' },
  { icon: 'notifications-outline', label: 'Notifications', screen: 'Notifications' },
  { icon: 'shield-outline', label: 'Privacy & Security', screen: 'Privacy' },
  { icon: 'help-circle-outline', label: 'Help & Support', screen: 'Help' },
  { icon: 'document-text-outline', label: 'Terms of Service', screen: 'Terms' },
];

export default function ProfileScreen({ navigation }) {
  const { userProfile } = useAuth();

  const handleLogout = () => {
    Alert.alert('Logout', 'Are you sure you want to logout?', [
      { text: 'Cancel' },
      { 
        text: 'Logout', 
        style: 'destructive',
        onPress: async () => {
          await signOut(auth);
        }
      }
    ]);
  };

  return (
    <ScrollView style={styles.container}>
      <View style={styles.header}>
        <View style={styles.avatar}>
          <Text style={styles.avatarText}>
            {userProfile?.name?.charAt(0).toUpperCase() || 'U'}
          </Text>
        </View>
        <Text style={styles.name}>{userProfile?.name || 'User'}</Text>
        <Text style={styles.email}>{userProfile?.email || ''}</Text>
        <View style={styles.statsRow}>
          <View style={styles.stat}>
            <Text style={styles.statValue}>{userProfile?.totalJobs || 0}</Text>
            <Text style={styles.statLabel}>Bookings</Text>
          </View>
          <View style={styles.statDivider} />
          <View style={styles.stat}>
            <Text style={styles.statValue}>
              ⭐ {userProfile?.rating || 'New'}
            </Text>
            <Text style={styles.statLabel}>Rating</Text>
          </View>
          <View style={styles.statDivider} />
          <View style={styles.stat}>
            <Text style={styles.statValue}>
              {userProfile?.verified ? '✅' : '⏳'}
            </Text>
            <Text style={styles.statLabel}>Verified</Text>
          </View>
        </View>
      </View>

      <View style={styles.menuContainer}>
        {MENU_ITEMS.map((item, i) => (
          <TouchableOpacity 
            key={i} 
            style={styles.menuItem}
            onPress={() => Alert.alert('Coming Soon', `${item.label} coming soon!`)}
          >
            <View style={styles.menuLeft}>
              <View style={styles.menuIconBox}>
                <Ionicons 
                  name={item.icon} 
                  size={20} 
                  color={COLORS.secondary} 
                />
              </View>
              <Text style={styles.menuLabel}>{item.label}</Text>
            </View>
            <Ionicons 
              name="chevron-forward" 
              size={18} 
              color={COLORS.gray} 
            />
          </TouchableOpacity>
        ))}
      </View>

      <TouchableOpacity 
        style={styles.logoutBtn} 
        onPress={handleLogout}
      >
        <Ionicons name="log-out-outline" size={20} color="#F44336" />
        <Text style={styles.logoutText}>Logout</Text>
      </TouchableOpacity>

      <Text style={styles.version}>Vozda v1.0.0</Text>
      <View style={{ height: 40 }} />
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.background },
  header: { 
    backgroundColor: COLORS.primary, 
    padding: 24, 
    paddingTop: 60,
    alignItems: 'center',
  },
  avatar: {
    width: 80, height: 80, borderRadius: 40,
    backgroundColor: COLORS.secondary,
    justifyContent: 'center', alignItems: 'center',
    marginBottom: 12,
  },
  avatarText: { 
    fontSize: 32, fontWeight: '900', color: COLORS.white 
  },
  name: { 
    fontSize: 22, fontWeight: '800', color: COLORS.white 
  },
  email: { 
    fontSize: 14, color: COLORS.gray, marginTop: 4 
  },
  statsRow: { 
    flexDirection: 'row', marginTop: 20, 
    backgroundColor: COLORS.accent,
    borderRadius: 16, padding: 16, gap: 16,
  },
  stat: { flex: 1, alignItems: 'center' },
  statValue: { 
    fontSize: 18, fontWeight: '800', color: COLORS.white 
  },
  statLabel: { 
    fontSize: 11, color: COLORS.gray, marginTop: 4 
  },
  statDivider: { 
    width: 1, backgroundColor: COLORS.gray + '40' 
  },
  menuContainer: {
    backgroundColor: COLORS.white,
    borderRadius: 16, margin: 16,
    overflow: 'hidden',
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.06,
    shadowRadius: 8,
  },
  menuItem: {
    flexDirection: 'row', alignItems: 'center',
    justifyContent: 'space-between',
    padding: 16,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.lightGray,
  },
  menuLeft: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  menuIconBox: {
    width: 36, height: 36, borderRadius: 10,
    backgroundColor: COLORS.secondary + '15',
    justifyContent: 'center', alignItems: 'center',
  },
  menuLabel: { 
    fontSize: 15, color: COLORS.primary, fontWeight: '500' 
  },
  logoutBtn: {
    flexDirection: 'row', alignItems: 'center',
    justifyContent: 'center', gap: 8,
    marginHorizontal: 16, padding: 16,
    backgroundColor: COLORS.white,
    borderRadius: 14, marginBottom: 8,
    borderWidth: 1, borderColor: '#F44336' + '40',
  },
  logoutText: { 
    color: '#F44336', fontSize: 16, fontWeight: '700' 
  },
  version: { 
    color: COLORS.gray, textAlign: 'center', 
    fontSize: 12, marginBottom: 8 
  },
});
