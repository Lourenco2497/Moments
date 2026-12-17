import { Image } from 'expo-image';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { AppHeader } from '@/components/ui/AppHeader';
import { BRAND_ASSETS } from '@/theme/assets';
import { COLORS, FONTS, RADIUS, SPACING } from '@/theme/tokens';

export default function AboutScreen() {
  return (
    <SafeAreaView style={styles.screen} edges={['top', 'bottom']}>
      <AppHeader variant="back" title="Sobre o Moments" hideProfile />

      <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
        <View style={styles.heroCard}>
          <Image source={BRAND_ASSETS.logo} style={styles.logo} contentFit="contain" />
          <Text style={styles.version}>Versão 1.0.0 · MVP Front-End (CBL3)</Text>
          <Text style={styles.lead}>
            Descobre percursos de mobilidade suave na região de Aveiro e partilha momentos reais ao longo da Ria.
          </Text>
        </View>

        <View style={styles.card}>
          <Text style={styles.heading}>Contexto académico</Text>
          <Text style={styles.body}>
            Aplicação desenvolvida no âmbito do Mestrado em Comunicação e Tecnologias Web (DeCA · Universidade de Aveiro), em resposta ao desafio de mobilidade suave da Ubiwhere.
          </Text>
        </View>

        <View style={styles.card}>
          <Text style={styles.heading}>Dados cartográficos e créditos</Text>
          <Text style={styles.body}>
            • Mapas base: Esri World Imagery (satélite) e CARTO Voyager · OpenStreetMap (ruas).
          </Text>
          <Text style={styles.body}>
            • Fotografias de demonstração em Aveiro: Wikimedia Commons sob licenças Creative Commons (CC BY / CC BY-SA).
          </Text>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: COLORS.background },
  content: { padding: SPACING.md, gap: SPACING.md, paddingBottom: SPACING.xl },
  heroCard: {
    backgroundColor: COLORS.surface,
    borderRadius: RADIUS.lg,
    borderWidth: 1,
    borderColor: COLORS.border,
    padding: SPACING.lg,
    alignItems: 'center',
    gap: 10,
  },
  logo: { width: 210, height: 56 },
  version: { fontFamily: FONTS.subheading, fontSize: 12, color: COLORS.primary },
  lead: {
    fontFamily: FONTS.regular,
    fontSize: 14,
    color: COLORS.textMuted,
    textAlign: 'center',
    lineHeight: 20,
  },
  card: {
    backgroundColor: COLORS.surface,
    borderRadius: RADIUS.lg,
    borderWidth: 1,
    borderColor: COLORS.border,
    padding: SPACING.md,
    gap: 8,
  },
  heading: { fontFamily: FONTS.heading, fontSize: 15, color: COLORS.primary },
  body: { fontFamily: FONTS.regular, fontSize: 13, color: COLORS.text, lineHeight: 19 },
});
