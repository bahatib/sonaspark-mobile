import { Tabs } from 'expo-router';
import { NavBar, type TabKey } from '@/components/NavBar';
import { colors } from '@/theme';

/** Route file for each item of the navigation bar. */
const ROUTES: Record<TabKey, string> = {
  home: 'index',
  alerts: 'alerts',
  toolkits: 'toolkits',
  policy: 'policy',
  profile: 'profile',
};

export default function TabsLayout() {
  return (
    <Tabs
      screenOptions={{ headerShown: false, sceneStyle: { backgroundColor: colors.peach } }}
      tabBar={({ state, navigateToTab }) => {
        const routeName = state.routes[state.index].name;
        const active = (Object.keys(ROUTES) as TabKey[]).find((key) => ROUTES[key] === routeName) ?? 'home';
        const select = (tab: TabKey) => {
          const route = state.routes.find((candidate) => candidate.name === ROUTES[tab]);
          if (route) navigateToTab(route.key);
        };
        return <NavBar active={active} onSelect={select} />;
      }}
    >
      {Object.values(ROUTES).map((name) => (
        <Tabs.Screen key={name} name={name} />
      ))}
    </Tabs>
  );
}
