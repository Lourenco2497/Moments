import * as Haptics from 'expo-haptics';
import { Image } from 'expo-image';
import { useRouter } from 'expo-router';
import {
  ArrowRight,
  Award,
  Camera,
  Compass,
  EyeOff,
  Heart,
  MapPin,
  MessageCircle,
  Sparkles,
} from 'lucide-react-native';
import { ComponentRef, useRef, useState } from 'react';
import {
  NativeScrollEvent,
  NativeSyntheticEvent,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  useWindowDimensions,
  View,
} from 'react-native';
import Animated, {
  Extrapolation,
  interpolate,
  SharedValue,
  useAnimatedScrollHandler,
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
} from 'react-native-reanimated';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Button } from '@/components/ui/Button';
import { MOCK_IMAGES } from '@/mocks/images';
import { useAppStore } from '@/store/useAppStore';
import { BRAND_ASSETS } from '@/theme/assets';
import { COLORS, FONTS, RADIUS, SPACING } from '@/theme/tokens';

const SLIDES = [
  {
    key: 'intro',
    badge: 'Aveiro · Mobilidade suave',
    title: 'Explora · Interage · Partilha',
    subtitle:
      'Juntos por percursos mais seguros, bonitos e sustentáveis pela Ria de Aveiro.',
  },
  {
    key: 'routes',
    badge: '7 percursos · 15 pontos de interesse',
    title: 'Descobre percursos à tua volta',
    subtitle:
      'Explora passadiços, ciclovias e trilhos costeiros com vista satélite e navegação guiada.',
  },
  {
    key: 'moments',
    badge: 'Até 10 fotos · 1 vídeo',
    title: 'Guarda momentos no local certo',
    subtitle:
      'Captura o melhor do passeio ao longo do trajeto — público no mapa ou guardado só para ti.',
  },
  {
    key: 'community',
    badge: 'Comunidade & conquistas',
    title: 'Inspira-te e conquista a Ria',
    subtitle:
      'Segue partilhas reais de exploradores, guarda favoritos e acompanha o teu histórico.',
  },
] as const;

type SlideKey = (typeof SLIDES)[number]['key'];

function PaginationPill({
  index,
  pageWidth,
  scrollX,
  reducedMotion,
  onPress,
}: {
  index: number;
  pageWidth: number;
  scrollX: SharedValue<number>;
  reducedMotion: boolean;
  onPress: () => void;
}) {
  const animStyle = useAnimatedStyle(() => {
    const input = [(index - 1) * pageWidth, index * pageWidth, (index + 1) * pageWidth];
    const scaleX = reducedMotion
      ? 1
      : interpolate(scrollX.get(), input, [0.45, 1, 0.45], Extrapolation.CLAMP);
    const opacity = interpolate(scrollX.get(), input, [0.3, 1, 0.3], Extrapolation.CLAMP);
    return {
      opacity,
      transform: [{ scaleX }],
    };
  }, [index, pageWidth, reducedMotion]);

  return (
    <Pressable
      onPress={onPress}
      hitSlop={12}
      accessibilityLabel={`Passo ${index + 1} de ${SLIDES.length}`}
      style={styles.dotHitArea}>
      <Animated.View style={[styles.dotPill, animStyle]} />
    </Pressable>
  );
}

function SlideVisual({
  slideKey,
  visualHeight,
}: {
  slideKey: SlideKey;
  visualHeight: number;
}) {
  if (slideKey === 'intro') {
    return (
      <View style={[styles.introVisualCard, { height: visualHeight }]}>
        <Image
          source={BRAND_ASSETS.trailIllustration}
          style={styles.introArt}
          contentFit="contain"
        />
        <View style={styles.floatingTagBottom}>
          <Compass size={14} color={COLORS.primary} />
          <Text style={styles.floatingTagText}>Ria de Aveiro · Costa Nova · BioRia</Text>
        </View>
      </View>
    );
  }

  if (slideKey === 'routes') {
    return (
      <View style={[styles.photoCard, { height: visualHeight }]}>
        <Image source={MOCK_IMAGES.passadicos} style={styles.photoFill} contentFit="cover" />
        <View style={styles.photoScrim} />
        <View style={styles.topFloatingPill}>
          <MapPin size={13} color={COLORS.primary} />
          <Text style={styles.topFloatingText}>Vista satélite + pontos de interesse</Text>
        </View>
        <View style={styles.bottomMetricCard}>
          <View style={styles.metricIcon}>
            <Compass size={18} color={COLORS.surface} />
          </View>
          <View style={styles.metricTexts}>
            <Text style={styles.metricTitle} numberOfLines={1}>
              Passadiços da Ria de Aveiro
            </Text>
            <Text style={styles.metricSub}>10,4 km · Fácil · 42 momentos</Text>
          </View>
        </View>
      </View>
    );
  }

  if (slideKey === 'moments') {
    return (
      <View style={[styles.photoCard, { height: visualHeight }]}>
        <Image source={MOCK_IMAGES.costaNova} style={styles.photoFill} contentFit="cover" />
        <View style={styles.photoScrim} />
        <View style={styles.topFloatingPill}>
          <EyeOff size={13} color={COLORS.primary} />
          <Text style={styles.topFloatingText}>Público ou Só para mim</Text>
        </View>
        <View style={styles.clusterPreviewRow}>
          <View style={styles.clusterStack}>
            <Image source={MOCK_IMAGES.flamingos} style={styles.clusterThumb} contentFit="cover" />
            <View style={styles.clusterCountBadge}>
              <Text style={styles.clusterCountText}>3</Text>
            </View>
          </View>
          <View style={styles.clusterCopy}>
            <View style={styles.clusterInline}>
              <Camera size={13} color={COLORS.primary} />
              <Text style={styles.metricTitle}>Momentos agrupados no mapa</Text>
            </View>
            <Text style={styles.metricSub} numberOfLines={2}>
              Várias memórias no mesmo cais ou miradouro ficam organizadas em cartões.
            </Text>
          </View>
        </View>
      </View>
    );
  }

  return (
    <View style={[styles.photoCard, { height: visualHeight }]}>
      <Image source={MOCK_IMAGES.salinas} style={styles.photoFill} contentFit="cover" />
      <View style={styles.photoScrim} />
      <View style={styles.topFloatingPill}>
        <Award size={14} color={COLORS.accent} />
        <Text style={styles.topFloatingText}>Conquista · Primeiro Passo na Ria</Text>
      </View>
      <View style={styles.bottomMetricCard}>
        <View style={styles.metricTexts}>
          <Text style={styles.metricTitle} numberOfLines={1}>
            Reflexos dourados nas salinas
          </Text>
          <View style={styles.socialPreviewRow}>
            <View style={styles.socialStat}>
              <Heart size={13} color={COLORS.danger} fill={COLORS.danger} />
              <Text style={styles.metricSub}>155 gostos</Text>
            </View>
            <View style={styles.socialStat}>
              <MessageCircle size={13} color={COLORS.primary} />
              <Text style={styles.metricSub}>Comunidade ativa</Text>
            </View>
          </View>
        </View>
      </View>
    </View>
  );
}

function OnboardingSlide({
  item,
  index,
  pageWidth,
  visualHeight,
  scrollX,
  reducedMotion,
}: {
  item: (typeof SLIDES)[number];
  index: number;
  pageWidth: number;
  visualHeight: number;
  scrollX: SharedValue<number>;
  reducedMotion: boolean;
}) {
  const animStyle = useAnimatedStyle(() => {
    const input = [(index - 1) * pageWidth, index * pageWidth, (index + 1) * pageWidth];
    const opacity = interpolate(scrollX.get(), input, [0.45, 1, 0.45], Extrapolation.CLAMP);
    const scale = reducedMotion
      ? 1
      : interpolate(scrollX.get(), input, [0.95, 1, 0.95], Extrapolation.CLAMP);
    return {
      opacity,
      transform: [{ scale }],
    };
  }, [index, pageWidth, reducedMotion]);

  return (
    <View style={[styles.slidePage, { width: pageWidth }]}>
      <Animated.View style={[styles.slideInner, animStyle]}>
        <SlideVisual slideKey={item.key} visualHeight={visualHeight} />

        <View style={styles.copyBlock}>
          <View style={styles.badgePill}>
            <Sparkles size={12} color={COLORS.primary} />
            <Text style={styles.badgeText}>{item.badge}</Text>
          </View>
          <Text style={styles.slideTitle}>{item.title}</Text>
          <Text style={styles.slideSubtitle}>{item.subtitle}</Text>
        </View>
      </Animated.View>
    </View>
  );
}

export default function WelcomeScreen() {
  const router = useRouter();
  const { width, height } = useWindowDimensions();
  const scrollRef = useRef<ComponentRef<typeof ScrollView>>(null);
  const reducedMotion = useReducedMotion();
  const scrollX = useSharedValue(0);
  const [activeIndex, setActiveIndex] = useState(0);

  const loginDemo = useAppStore((s) => s.loginDemo);
  const showToast = useAppStore((s) => s.showToast);

  const isLastSlide = activeIndex === SLIDES.length - 1;
  const visualHeight = Math.min(310, Math.max(200, Math.round(height * 0.34)));

  const onScroll = useAnimatedScrollHandler((event) => {
    scrollX.set(event.contentOffset.x);
  });

  const handleMomentumEnd = (e: NativeSyntheticEvent<NativeScrollEvent>) => {
    const nextIdx = Math.round(e.nativeEvent.contentOffset.x / Math.max(1, width));
    const clamped = Math.max(0, Math.min(SLIDES.length - 1, nextIdx));
    if (clamped !== activeIndex) {
      setActiveIndex(clamped);
      if (process.env.EXPO_OS === 'ios') {
        Haptics.selectionAsync();
      }
    }
  };

  const goToSlide = (targetIndex: number) => {
    const clamped = Math.max(0, Math.min(SLIDES.length - 1, targetIndex));
    setActiveIndex(clamped);
    scrollRef.current?.scrollTo({ x: clamped * width, animated: !reducedMotion });
    if (process.env.EXPO_OS === 'ios') {
      Haptics.selectionAsync();
    }
  };

  const handlePrimaryPress = () => {
    if (!isLastSlide) {
      goToSlide(activeIndex + 1);
      return;
    }
    if (process.env.EXPO_OS === 'ios') {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    }
    router.push('/(auth)/register');
  };

  const handleDemoEntry = () => {
    loginDemo();
    showToast('Sessão de demonstração iniciada');
    router.replace('/(tabs)');
  };

  return (
    <SafeAreaView style={styles.screen} edges={['top', 'bottom']}>
      {/* Top Bar */}
      <View style={styles.topBar}>
        <Image source={BRAND_ASSETS.logo} style={styles.logo} contentFit="contain" />
        {!isLastSlide ? (
          <Pressable
            onPress={() => router.push('/(auth)/login')}
            hitSlop={12}
            style={styles.skipBtn}>
            <Text style={styles.skipText}>Saltar</Text>
          </Pressable>
        ) : (
          <View style={styles.skipPlaceholder} />
        )}
      </View>

      {/* Swipeable Onboarding Tutorial */}
      <Animated.ScrollView
        ref={scrollRef}
        horizontal
        pagingEnabled
        showsHorizontalScrollIndicator={false}
        scrollEventThrottle={16}
        onScroll={onScroll}
        onMomentumScrollEnd={handleMomentumEnd}
        style={styles.carousel}>
        {SLIDES.map((item, idx) => (
          <OnboardingSlide
            key={item.key}
            item={item}
            index={idx}
            pageWidth={width}
            visualHeight={visualHeight}
            scrollX={scrollX}
            reducedMotion={reducedMotion}
          />
        ))}
      </Animated.ScrollView>

      {/* Indicator Pills + Actions */}
      <View style={styles.footer}>
        <View style={styles.dotsRow}>
          {SLIDES.map((slide, idx) => (
            <PaginationPill
              key={slide.key}
              index={idx}
              pageWidth={width}
              scrollX={scrollX}
              reducedMotion={reducedMotion}
              onPress={() => goToSlide(idx)}
            />
          ))}
        </View>

        <Button
          label={isLastSlide ? 'Começar' : 'Seguinte'}
          size="lg"
          icon={
            isLastSlide ? undefined : <ArrowRight size={18} color={COLORS.surface} />
          }
          onPress={handlePrimaryPress}
        />

        <View style={styles.linksRow}>
          <Pressable onPress={() => router.push('/(auth)/login')} hitSlop={8}>
            <Text style={styles.loginLink}>Já tens conta? Entrar</Text>
          </Pressable>
          <Text style={styles.linkDot}>·</Text>
          <Pressable onPress={handleDemoEntry} hitSlop={8}>
            <Text style={styles.demoLink}>Modo demonstração</Text>
          </Pressable>
        </View>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: COLORS.background },
  topBar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: SPACING.lg,
    paddingTop: SPACING.sm,
    paddingBottom: SPACING.xs,
  },
  logo: { width: 118, height: 32 },
  skipBtn: {
    minHeight: 36,
    paddingHorizontal: 12,
    borderRadius: RADIUS.pill,
    backgroundColor: COLORS.tintSoft,
    alignItems: 'center',
    justifyContent: 'center',
  },
  skipText: { fontFamily: FONTS.heading, fontSize: 13, color: COLORS.primary },
  skipPlaceholder: { width: 64, height: 36 },
  carousel: { flex: 1 },
  slidePage: {
    justifyContent: 'center',
    paddingHorizontal: SPACING.lg,
  },
  slideInner: {
    gap: SPACING.lg,
  },
  introVisualCard: {
    backgroundColor: COLORS.surface,
    borderRadius: RADIUS.xl,
    borderCurve: 'continuous',
    borderWidth: 1,
    borderColor: COLORS.border,
    alignItems: 'center',
    justifyContent: 'center',
    padding: SPACING.md,
    position: 'relative',
  },
  introArt: { width: '92%', height: '82%' },
  floatingTagBottom: {
    position: 'absolute',
    bottom: 12,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: COLORS.tintSoft,
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: RADIUS.pill,
    paddingHorizontal: 12,
    paddingVertical: 6,
  },
  floatingTagText: { fontFamily: FONTS.subheading, fontSize: 12, color: COLORS.primary },
  photoCard: {
    borderRadius: RADIUS.xl,
    borderCurve: 'continuous',
    borderWidth: 1,
    borderColor: COLORS.border,
    overflow: 'hidden',
    position: 'relative',
    backgroundColor: COLORS.tintGreen,
  },
  photoFill: { width: '100%', height: '100%' },
  photoScrim: {
    ...StyleSheet.absoluteFill,
    backgroundColor: 'rgba(13, 35, 22, 0.16)',
  },
  topFloatingPill: {
    position: 'absolute',
    top: 12,
    left: 12,
    right: 12,
    alignSelf: 'flex-start',
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: 'rgba(255, 255, 255, 0.94)',
    paddingHorizontal: 11,
    paddingVertical: 7,
    borderRadius: RADIUS.pill,
  },
  topFloatingText: { fontFamily: FONTS.heading, fontSize: 12, color: COLORS.primary },
  bottomMetricCard: {
    position: 'absolute',
    left: 12,
    right: 12,
    bottom: 12,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    backgroundColor: 'rgba(255, 255, 255, 0.96)',
    borderRadius: RADIUS.lg,
    borderCurve: 'continuous',
    padding: 12,
  },
  metricIcon: {
    width: 38,
    height: 38,
    borderRadius: RADIUS.md,
    backgroundColor: COLORS.primary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  metricTexts: { flex: 1, gap: 2 },
  metricTitle: { fontFamily: FONTS.heading, fontSize: 13, color: COLORS.primary },
  metricSub: { fontFamily: FONTS.subheading, fontSize: 12, color: COLORS.textMuted },
  clusterPreviewRow: {
    position: 'absolute',
    left: 12,
    right: 12,
    bottom: 12,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    backgroundColor: 'rgba(255, 255, 255, 0.96)',
    borderRadius: RADIUS.lg,
    borderCurve: 'continuous',
    padding: 10,
  },
  clusterStack: {
    width: 50,
    height: 50,
    position: 'relative',
  },
  clusterThumb: {
    width: 46,
    height: 46,
    borderRadius: RADIUS.md,
    borderWidth: 2,
    borderColor: COLORS.primary,
  },
  clusterCountBadge: {
    position: 'absolute',
    top: -4,
    right: -2,
    width: 20,
    height: 20,
    borderRadius: 10,
    backgroundColor: COLORS.primary,
    borderWidth: 1.5,
    borderColor: COLORS.surface,
    alignItems: 'center',
    justifyContent: 'center',
  },
  clusterCountText: { fontFamily: FONTS.heading, fontSize: 10, color: COLORS.surface },
  clusterCopy: { flex: 1, gap: 2 },
  clusterInline: { flexDirection: 'row', alignItems: 'center', gap: 5 },
  socialPreviewRow: { flexDirection: 'row', alignItems: 'center', gap: 14, marginTop: 2 },
  socialStat: { flexDirection: 'row', alignItems: 'center', gap: 4 },
  copyBlock: {
    alignItems: 'center',
    gap: 8,
    paddingHorizontal: SPACING.xs,
  },
  badgePill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    backgroundColor: COLORS.tintGreen,
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: RADIUS.pill,
  },
  badgeText: { fontFamily: FONTS.heading, fontSize: 11, color: COLORS.primary },
  slideTitle: {
    fontFamily: FONTS.heading,
    fontSize: 22,
    lineHeight: 28,
    color: COLORS.primary,
    textAlign: 'center',
  },
  slideSubtitle: {
    fontFamily: FONTS.regular,
    fontSize: 14,
    lineHeight: 21,
    color: COLORS.text,
    textAlign: 'center',
  },
  footer: {
    paddingHorizontal: SPACING.lg,
    paddingBottom: SPACING.md,
    paddingTop: SPACING.xs,
    gap: 14,
  },
  dotsRow: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    gap: 8,
  },
  dotHitArea: { paddingVertical: 6 },
  dotPill: {
    width: 24,
    height: 6,
    borderRadius: RADIUS.pill,
    backgroundColor: COLORS.primary,
  },
  linksRow: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    gap: 10,
  },
  loginLink: { fontFamily: FONTS.heading, fontSize: 13, color: COLORS.primary },
  linkDot: { fontFamily: FONTS.regular, fontSize: 13, color: COLORS.textMuted },
  demoLink: { fontFamily: FONTS.subheading, fontSize: 13, color: COLORS.textMuted },
});
