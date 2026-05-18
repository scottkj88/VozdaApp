import React from 'react';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { Ionicons } from '@expo/vector-icons';
import { COLORS } from '../constants/colors';
import HelperHomeScreen from '../screens/helper/HelperHomeScreen';
import HelperHistoryScreen from '../screens/helper/HelperHistoryScreen';
import HelperProfileScreen from '../screens/helper/HelperProfileScreen';

const Tab = createBottomTabNavigator();

export default function HelperTabs() {
  return (
    <Tab.Navigator
      screenOptions={({ route }) => ({
        headerShown: false,
        tabBarStyle: {
          backgroundColor: COLORS.primary,
          borderTopColor: COLORS.accent,
          height: 65,
          paddingBottom: 8,
        },
        tabBarActiveTintColor: COLORS.secondary,
        tabBarInactiveTintColor: COLORS.gray,
        tabBarIcon: ({ focused, color, size }) => {
          let iconName;
          if (route.name === 'Jobs') iconName = focused ? 'briefcase' : 'briefcase-outline';
          else if (route.name === 'History') iconName = focused ? 'time' : 'time-outline';
          else if (route.name === 'Profile') iconName = focused ? 'person' : 'person-outline';
          return <Ionicons name={iconName} size={size} color={color} />;
        },
      })}
    >
      <Tab.Screen name="Jobs" component={HelperHomeScreen} />
      <Tab.Screen name="History" component={HelperHistoryScreen} />
      <Tab.Screen name="Profile" component={HelperProfileScreen} />
    </Tab.Navigator>
  );
}
