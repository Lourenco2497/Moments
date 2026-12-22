import { Image } from 'expo-image';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { Check, ChevronRight } from 'lucide-react-native';
import { useMemo } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Button } from '@/components/ui/Button';
import { useAppStore } from '@/store/useAppStore';
import { COLORS, FONTS, RADIUS, SPACING } from '@/theme/tokens';

export default function CaptureFeedbackScreen() {
  const { momentId } = useLocalSearchParams<{ momentId?: string }>();
  const router = useRouter();
  const moments = useAppStore((s) => s.moments);

  const moment = useMemo(() => {
    if (momentId) {
      const found = moments.find((m) => m.id === momentId);
      if (found) return found;
    }
    return moments[0] ?? null;
  }, [moments, momentId]);

  const isPrivate = moment?.visibility === 'private';

  const handleBackToWalk = () => {
    useAppStore.getState().resumeWalk();
    try {
      router.dismissTo('/walk/active');
    } catch {
      router.replace('/walk/active');
    }
  };

  return (
    <SafeAreaView style={styles.screen} edges={['top', 'bottom']}>
      <View style={styles.container}>
        <View style={styles.hero}>
          <View style={styles.checkCircle}>
            <Check size={52} color={COLORS.primary} strokeWidth={2.6} />
          </View>
          <Text style={styles.title}>Feito!</Text>
          <Text style={styles.subtitle}>
            {isPrivate
              ? 'O teu momento foi guardado apenas para ti.'
              : 'O teu momento foi publicado.'}
          </Text>
          <Text style={styles.helper}>
            {isPrivate
              ? 'Podes consultá-lo a qualquer altura no teu perfil pessoal.'
              : 'Já está disponível no feed da comunidade e associado ao percurso.'}
          </Text>

          {moment ? (
            <View style={styles.card}>
              <Image
                source={
                  typeof moment.imageUri === 'number'
                    ? moment.imageUri
                    : { uri: moment.imageUri }
                }
                style={styles.thumb}
                contentFit="cover"
              />
              <View style={styles.cardBody}>
                <Text style={styles.cardTitle} numberOfLines={1}>
                  {moment.title}
                </Text>
                <Text style={styles.cardLoc} numberOfLines={1}>
                  {moment.locationName}
                </Text>
                {moment.routeId ? (
                  <Pressable
                    onPress={() =>
                      router.replace({
                        pathname: '/(tabs)/explorar',
                        params: { routeId: moment.routeId! },
                      })
                    }
                    style={styles.mapLink}>
                    <Text style={styles.mapLinkText}>Ver no mapa</Text>
                    <ChevronRight size={15} color={COLORS.primary} />
                  </Pressable>
                ) : null}
              </View>
            </View>
          ) : null}
        </View>

        <View style={styles.footer}>
          <Button
            label="Voltar ao percurso"
            size="lg"
            onPress={handleBackToWalk}
          />
        </View>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: COLORS.background },
  container: { flex: 1, padding: SPACING.lg, justifyContent: 'space-between' },
  hero: { flex: 1, alignItems: 'center', justifyContent: 'center', gap: 10 },
  checkCircle: {
    width: 118,
    height: 118,
    borderRadius: 59,
    backgroundColor: COLORS.tintGreen,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: SPACING.sm,
  },
  title: { fontFamily: FONTS.heading, fontSize: 30, color: COLORS.primary },
  subtitle: { fontFamily: FONTS.heading, fontSize: 17, color: COLORS.text, textAlign: 'center' },
  helper: {
    fontFamily: FONTS.regular,
    fontSize: 13,
    color: COLORS.textMuted,
    textAlign: 'center',
    maxWidth: 300,
    lineHeight: 19,
  },
  card: {
    width: '100%',
    marginTop: SPACING.md,
    backgroundColor: COLORS.surface,
    borderRadius: RADIUS.md,
    borderWidth: 1,
    borderColor: COLORS.border,
    padding: 12,
    flexDirection: 'row',
    gap: 12,
    alignItems: 'center',
  },
  thumb: { width: 88, height: 88, borderRadius: RADIUS.sm, backgroundColor: COLORS.tintGreen },
  cardBody: { flex: 1, gap: 4 },
  cardTitle: { fontFamily: FONTS.heading, fontSize: 15, color: COLORS.primary },
  cardLoc: { fontFamily: FONTS.body, fontSize: 13, color: COLORS.textMuted },
  mapLink: { flexDirection: 'row', alignItems: 'center', gap: 2, marginTop: 4 },
  mapLinkText: { fontFamily: FONTS.heading, fontSize: 13, color: COLORS.primary },
  footer: {
    borderTopWidth: 1,
    borderTopColor: COLORS.borderSubtle,
    paddingTop: SPACING.md,
  },
});
