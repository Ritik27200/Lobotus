import React from 'react';
import { View, Text } from 'react-native';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import DashboardScreen from '../screens/DashboardScreen';
import CompanyListScreen from '../screens/CompanyListScreen';
import AttendanceScreen from '../screens/AttendanceScreen';
import { Home, Handshake, Users, CalendarDays, Settings } from 'lucide-react-native';

const Tab = createBottomTabNavigator();

// Placeholder screen for Visits & Settings
const PlaceholderScreen = ({ route }: any) => (
  <View style={{ flex: 1, backgroundColor: '#F9FAFB', justifyContent: 'center', alignItems: 'center' }}>
    <Text style={{ fontSize: 18, color: '#6B7280', fontWeight: '600' }}>{route.name} — Coming Soon</Text>
  </View>
);

export default function MainTabs() {
  return (
    <Tab.Navigator
      screenOptions={{
        headerShown: false,
        tabBarStyle: {
          backgroundColor: '#5B21B6',
          borderTopLeftRadius: 24,
          borderTopRightRadius: 24,
          height: 72,
          paddingBottom: 12,
          paddingTop: 10,
          position: 'absolute',
          bottom: 0,
          left: 0,
          right: 0,
          borderTopWidth: 0,
          elevation: 12,
          shadowColor: '#3B0764',
          shadowOffset: { width: 0, height: -4 },
          shadowOpacity: 0.2,
          shadowRadius: 12,
        },
        tabBarActiveTintColor: '#FFFFFF',
        tabBarInactiveTintColor: 'rgba(255, 255, 255, 0.55)',
        tabBarLabelStyle: {
          fontSize: 11,
          fontWeight: '600',
          marginTop: -2,
        },
      }}
    >
      <Tab.Screen
        name="Dashboard"
        component={DashboardScreen}
        options={{
          tabBarLabel: 'Home',
          tabBarIcon: ({ color, focused }) => (
            <Home color={color} size={22} fill={focused ? '#FFF' : 'transparent'} />
          ),
        }}
      />
      <Tab.Screen
        name="Visits"
        component={PlaceholderScreen}
        options={{
          tabBarLabel: 'Visits',
          tabBarIcon: ({ color }) => <Handshake color={color} size={22} />,
        }}
      />
      <Tab.Screen
        name="CompanyList"
        component={CompanyListScreen}
        options={{
          tabBarLabel: 'Companies',
          tabBarIcon: ({ color }) => <Users color={color} size={22} />,
        }}
      />
      <Tab.Screen
        name="Attendance"
        component={AttendanceScreen}
        options={{
          tabBarLabel: 'Attendance',
          tabBarIcon: ({ color, focused }) => (
            <CalendarDays color={color} size={22} fill={focused ? '#FFF' : 'transparent'} />
          ),
        }}
      />
      <Tab.Screen
        name="Settings"
        component={PlaceholderScreen}
        options={{
          tabBarLabel: 'Settings',
          tabBarIcon: ({ color }) => <Settings color={color} size={22} />,
        }}
      />
    </Tab.Navigator>
  );
}
