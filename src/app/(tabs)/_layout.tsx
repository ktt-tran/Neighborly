import { Tabs } from 'expo-router';
import { StyleSheet, type ColorValue } from 'react-native';

import { HapticTab } from '@/components/haptic-tab';
import { Icon, type IconName } from '@/components/ui/icon';
import { Colors, Fonts } from '@/constants/theme';

function tabIcon(outline: IconName, filled: IconName) {
  return function TabIcon({ color, focused }: { color: ColorValue; focused: boolean }) {
    return <Icon name={focused ? filled : outline} size={24} color={String(color)} />;
  };
}

export default function TabLayout() {
  return (
    <Tabs
      screenOptions={{
        headerShown: false,
        tabBarButton: HapticTab,
        tabBarActiveTintColor: Colors.coralInk,
        tabBarInactiveTintColor: Colors.stone,
        tabBarStyle: styles.bar,
        tabBarLabelStyle: styles.label,
        sceneStyle: { backgroundColor: Colors.paper },
      }}>
      <Tabs.Screen
        name="index"
        options={{ title: 'Home', tabBarIcon: tabIcon('home-outline', 'home') }}
      />
      <Tabs.Screen
        name="explore"
        options={{ title: 'Map', tabBarIcon: tabIcon('map-outline', 'map') }}
      />
      <Tabs.Screen
        name="post"
        options={{
          title: 'Lend',
          tabBarIcon: tabIcon('add-circle-outline', 'add-circle'),
          tabBarAccessibilityLabel: 'Lend a tool',
        }}
      />
      <Tabs.Screen
        name="messages"
        options={{ title: 'Messages', tabBarIcon: tabIcon('chatbubbles-outline', 'chatbubbles') }}
      />
      <Tabs.Screen
        name="profile"
        options={{ title: 'Profile', tabBarIcon: tabIcon('person-outline', 'person') }}
      />
    </Tabs>
  );
}

const styles = StyleSheet.create({
  bar: {
    backgroundColor: Colors.surface,
    borderTopColor: Colors.line,
  },
  label: {
    fontFamily: Fonts.bodySemiBold,
    fontSize: 11,
  },
});
