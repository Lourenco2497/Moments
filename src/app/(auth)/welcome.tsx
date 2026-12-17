import { Image } from 'expo-image';
import { useRouter } from 'expo-router';
import { Camera, Compass, Users } from 'lucide-react-native';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Button } from '@/components/ui/Button';
import { useAppStore } from '@/store/useAppStore';
import { BRAND_ASSETS } from '@/theme/assets';
import { COLORS, FONTS, RADIUS, SPACING } from '@/theme/tokens';

const HIGHLIGHTS = [
  {
    icon: <Compass size={18} color={COLORS.primary} />,
    title: 'Percursos na Ria de Aveiro',
    desc: 'Explora 7 trilhos e ciclovias com pontos de interesse georreferenciados.',
  },
  {
    icon: <Camera size={18} color={COLORS.primary} />,
    title: 'Momentos geolocalizados',
    desc: 'Guarda fotografias e vídeos ao longo do caminho, públicos ou só para ti.',
  },
  {
    icon: <Users size={18} color={COLORS.primary} />,
    title: 'Comunidade local',
    desc: 'Descobre histórias de outros exploradores, grupos e passeios em Aveiro.',
  },
];

export default function WelcomeScreen() {
  const router = useRouter();
  const loginDemo = useAppStore((s) => s.loginDemo);
  const showToast = useAppStore((s) => s.showToast);

  const handleDemoEntry = () => {
    loginDemo();
    showToast('Sessão de demonstração iniciada');
    router.replace('/(tabs)');
  };

  return (
    <SafeAreaView style={styles.screen} edges={['top', 'bottom']}>
      <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
        <View style={styles.hero}>
          <Image source={BRAND_ASSETS.logo} style={styles.logo} contentFit="contain" />
          <Text style={styles.title}>Vive cada percurso em Aveiro</Text>
          <Text style={styles.subtitle}>
            Caminha ou pedala pela Ria, descobre miradouros e partilha os teus momentos com a comunidade.
          </Text>
        </View>

        <View style={styles.highlightsCard}>
          {HIGHLIGHTS.map((item, idx) => (
            <View key={item.title} style={[styles.row, idx > 0 && styles.rowBorder]}>
              <View style={styles.iconBox}>{item.icon}</View>
              <View style={styles.texts}>
                <Text style={styles.rowTitle}>{item.title}</Text>
                <Text style={styles.rowDesc}>{item.desc}</Text>
              </View>
            </View>
          ))}
        </View>

        <View style={styles.actions}>
          <Button
            label="Iniciar sessão"
            size="lg"
            onPress={() => router.push('/(auth)/login')}
          />
          <Button
            label="Criar conta"
            variant="outline"
            size="lg"
            onPress={() => router.push('/(auth)/register')}
          />
          <Pressable onPress={handleDemoEntry} style={styles.demoLink}>
            <Text style={styles.demoLinkText}>Entrar em modo demonstração</Text>
          </Pressable>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: COLORS.background },
  content: {
    flexGrow: 1,
    padding: SPACING.lg,
    justifyContent: 'space-between',
    gap: SPACING.lg,
  },
  hero: {
    alignItems: 'center',
    gap: SPACING.sm,
    marginTop: SPACING.md,
  },
  logo: { width: 230, height: 64, marginBottom: SPACING.xs },
  title: {
    fontFamily: FONTS.heading,
    fontSize: 24,
    color: COLORS.primary,
    textAlign: 'center',
  },
  subtitle: {
    fontFamily: FONTS.regular,
    fontSize: 14,
    color: COLORS.textMuted,
    textAlign: 'center',
    lineHeight: 21,
  },
  highlightsCard: {
    backgroundColor: COLORS.surface,
    borderRadius: RADIUS.lg,
    borderWidth: 1,
    borderColor: COLORS.border,
    paddingHorizontal: SPACING.md,
    paddingVertical: 4,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    paddingVertical: 14,
  },
  rowBorder: { borderTopWidth: 1, borderTopColor: COLORS.borderSubtle },
  iconBox: {
    width: 40,
    height: 40,
    borderRadius: RADIUS.md,
    backgroundColor: COLORS.tintSoft,
    alignItems: 'center',
    justifyContent: 'center',
  },
  texts: { flex: 1, gap: 2 },
  rowTitle: { fontFamily: FONTS.heading, fontSize: 14, color: COLORS.primary },
  rowDesc: { fontFamily: FONTS.regular, fontSize: 12, color: COLORS.textMuted, lineHeight: 17 },
  actions: { gap: 10 },
  demoLink: { paddingVertical: 10, alignItems: 'center' },
  demoLinkText: { fontFamily: FONTS.subheading, fontSize: 14, color: COLORS.primary },
});
