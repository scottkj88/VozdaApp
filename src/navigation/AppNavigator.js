import React from 'react';
import { createStackNavigator } from '@react-navigation/stack';
import { useAuth } from '../context/AuthContext';
import { View, ActivityIndicator } from 'react-native';
import AuthNavigator from './AuthNavigator';
import ConsumerTabs from './ConsumerTabs';
import HelperTabs from './HelperTabs';
import { COLORS } from '../constants/colors';

const Stack = createStackNavigator();

export default function AppNavigator() {
  const { user, userProfile, loading } = useAuth();

  if (loading) {
    return (
      <View style={{ 
        flex: 1, 
        justifyContent: 'center', 
        alignItems: 'center', 
        backgroundColor: COLORS.primary 
      }}>
        <ActivityIndicator size="large" color={COLORS.secondary} />
      </View>
    );
  }

  if (!user) return <AuthNavigator />;
  if (userProfile?.role === 'helper') return <HelperTabs />;
  return <ConsumerTabs />;
}
