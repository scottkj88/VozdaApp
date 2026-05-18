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

export default function HelperProfileScreen() {
  const { userProfile } = useAuth();

  const handleLogout = () => {
    Alert.alert('Logout', 'Are you sure you want to logout?', [
      { text: 'Cancel' },
      { 
        text: 'Logout', 
        style: 'destructive',
        onPress: async () => await signOut(auth)
      }
    ]);
  };

  return (
    <ScrollView style={styles.container}>
      <View style={styles.header}>
        <View style={styles.avatar}>
          <Text style={styles.avatarText}>
            {userProfile?.name?.charAt(0).toUpperCase() || 'H'}
          </Text>
        </View>
        <Text style={styles.name}>{userProfile?.name || 'Helper'}</Text>
        <Text style={styles.phone}>{userProfile?.phone || ''}</Text>
        <View style={[
          styles.verifiedBadge,
          { backgroundColor: userProfile?.verified 
            ? COLORS.success + '20' 
            : COLORS.warning + '20' 
          }
        ]}>
          <Ionicons 
            name={userProfile?.verified 
              ? 'shield-checkmark' 
              : 'shield-outline'
            } 
            size={16} 
            color={userProfile?.verified 
              ? COLORS.success 
              : COLORS.warning
            } 
          />
          <Text style={[
            styles.verifiedText,
            { color: userProfile?.verified 
              ? COLORS.success 
              : COLORS.warning 
            }
          ]}>
            {userProfile?.verified ? 'Verified Helper' : 'Pending Verification'}
          </Text>
        </View>
      </View>

      <View style={styles.statsRow}>
        <View style={styles.stat}>
          <Text style={styles.statValue}>{userProfile?.totalJobs || 0}</Text>
          <Text style={styles.statLabel}>Jobs Done</Text>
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
            {userProfile?.services?.length || 0}
          </Text>
          <Text style={styles.statLabel}>Services</Text>
        </View>
      </View>

      <View style={styles.menuContainer}>
        {[
          { icon: 'construct-outline', label: 'My Services' },
          { icon: 'document-text-outline', label: 'My Documents' },
          { icon: 'wallet-outline', label: 'Earnings & Payouts' },
          { icon: 'notifications-outline', label: 'Notifications' },
          { icon: 'help-circle-outline', label: 'Help & Support' },
        ].map((item, i) => (
          <TouchableOpacity 
            key={i} 
            style={styles.menuItem}
            onPress={() => Alert.alert(
              'Coming Soon', 
              `${item.label} coming soon!`
            )}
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

      <Text style={styles.version}>Vozda Helper v1.0.0</Text>
      <View style={{ height: 40 }} />
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.background },
  header: { 
    backgroundColor: COLORS.primary, 
    padding: 24, paddingTop: 60,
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
  phone: { fontSize: 14, color: COLORS.gray, marginTop: 4 },
  verifiedBadge: {
    flexDirection: 'row', alignItems: 'center',
    gap: 6, paddingHorizontal: 12, paddingVertical: 6,
    borderRadius: 20, marginTop: 12,
  },
  verifiedText: { fontSize: 13, fontWeight: '600' },
  statsRow: {
    flexDirection: 'row', backgroundColor: COLORS.white,
    margin: 16, borderRadius: 16, padding: 16,
    elevation: 2,
  },
  stat: { flex: 1, alignItems: 'center' },
  statValue: { 
    fontSize: 18, fontWeight: '800', color: COLORS.primary 
  },
  statLabel: { fontSize: 11, color: COLORS.gray, marginTop: 4 },
  statDivider: { width: 1, backgroundColor: COLORS.lightGray },
  menuContainer: {
    backgroundColor: COLORS.white,
    borderRadius: 16, marginHorizontal: 16,
    overflow: 'hidden', elevation: 2,
  },
  menuItem: {
    flexDirection: 'row', alignItems: 'center',
    justifyContent: 'space-between', padding: 16,
    borderBottomWidth: 1, borderBottomColor: COLORS.lightGray,
  },
  menuLeft: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  menuIconBox: {
    width: 36, height: 36, borderRadius: 10,
    backgroundColor: COLORS.secondary + '15',
    justifyContent: 'center', alignItems: 'center',
  },
  menuLabel: { fontSize: 15, color: COLORS.primary, fontWeight: '500' },
  logoutBtn: {
    flexDirection: 'row', alignItems: 'center',
    justifyContent: 'center', gap: 8,
    marginHorizontal: 16, marginTop: 16, padding: 16,
    backgroundColor: COLORS.white, borderRadius: 14,
    borderWidth: 1, borderColor: '#F44336' + '40',
  },
  logoutText: { color: '#F44336', fontSize: 16, fontWeight: '700' },
  version: { 
    color: COLORS.gray, textAlign: 'center', 
    fontSize: 12, marginTop: 12 
  },
});
