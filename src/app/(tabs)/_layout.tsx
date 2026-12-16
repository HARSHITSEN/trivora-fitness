import { Tabs } from 'expo-router/js-tabs';

import { TabBar, tabConfig } from '@/components/navigation/TabBar';

export default function TabsLayout() {
  return (
    <Tabs tabBar={(props) => <TabBar {...props} />} screenOptions={{ headerShown: false, animation: 'shift' }}>
      {Object.entries(tabConfig).map(([name, config]) => (
        <Tabs.Screen key={name} name={name} options={{ title: config.label }} />
      ))}
    </Tabs>
  );
}
