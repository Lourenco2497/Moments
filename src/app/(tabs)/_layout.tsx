import { Tabs } from 'expo-router';
import { Compass, Map, User, Users } from 'lucide-react-native';
import { View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { ActiveWalkBanner } from '@/components/ui/ActiveWalkBanner';
import { COLORS, FONTS } from '@/theme/tokens';

export default function TabsLayout() {
  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: COLORS.background }} edges={['top']}>
      <View style={{ flex: 1 }}>
        <ActiveWalkBanner />
        <Tabs
          screenOptions={{
            headerShown: false,
            tabBarActiveTintColor: COLORS.primary,
            tabBarInactiveTintColor: COLORS.textMuted,
            tabBarLabelStyle: {
              fontFamily: FONTS.subheading,
              fontSize: 11,
            },
            tabBarStyle: {
              backgroundColor: COLORS.surface,
              borderTopColor: COLORS.borderSubtle,
              height: 62,
              paddingBottom: 8,
              paddingTop: 6,
            },
          }}>
          <Tabs.Screen
            name="explorar"
            options={{
              title: 'Explorar',
              tabBarIcon: ({ color, size }) => <Map size={size} color={color} />,
            }}
          />
          <Tabs.Screen
            name="index"
            options={{
              title: 'Novidades',
              tabBarIcon: ({ color, size }) => <Compass size={size} color={color} />,
            }}
          />
          <Tabs.Screen
            name="comunidade"
            options={{
              title: 'Comunidade',
              tabBarIcon: ({ color, size }) => <Users size={size} color={color} />,
            }}
          />
          <Tabs.Screen
            name="perfil"
            options={{
              title: 'Perfil',
              tabBarIcon: ({ color, size }) => <User size={size} color={color} />,
            }}
          />
        </Tabs>
      </View>
    </SafeAreaView>
  );
}
