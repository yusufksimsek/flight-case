import { Ionicons } from '@react-native-vector-icons/ionicons';
import { Tabs } from 'expo-router';

import { colors } from '../../components/theme';

export default function TabLayout() {
  return (
    <Tabs screenOptions={{ tabBarActiveTintColor: colors.primary, headerTintColor: colors.primary }}>
      <Tabs.Screen
        name="index"
        options={{
          title: 'İstanbul → Antalya',
          tabBarLabel: 'Uçuşlar',
          tabBarIcon: ({ color, focused, size }) => (
            <Ionicons name={focused ? 'airplane' : 'airplane-outline'} size={size} color={color} />
          ),
        }}
      />
      <Tabs.Screen
        name="favorites"
        options={{
          title: 'Favoriler',
          tabBarIcon: ({ color, focused, size }) => (
            <Ionicons name={focused ? 'heart' : 'heart-outline'} size={size} color={color} />
          ),
        }}
      />
    </Tabs>
  );
}
