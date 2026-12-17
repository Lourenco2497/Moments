import * as Haptics from 'expo-haptics';
import { useRouter } from 'expo-router';
import { ArrowLeft, Lock, Mail, User } from 'lucide-react-native';
import { useState } from 'react';
import {
  KeyboardAvoidingView,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { AuthHeroBanner, AuthModeTabs, SocialAuthSection } from '@/components/auth/AuthChrome';
import { Button } from '@/components/ui/Button';
import { ModalDialog } from '@/components/ui/ModalDialog';
import { TextInputField } from '@/components/ui/TextInputField';
import { authService } from '@/services/authService';
import { useAppStore } from '@/store/useAppStore';
import { COLORS, FONTS, RADIUS, SPACING } from '@/theme/tokens';
import { evaluatePasswordStrength } from '@/utils/passwordStrength';

export default function RegisterScreen() {
  const router = useRouter();
  const loginDemo = useAppStore((s) => s.loginDemo);
  const showToast = useAppStore((s) => s.showToast);

  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [nameError, setNameError] = useState('');
  const [emailError, setEmailError] = useState('');
  const [passwordError, setPasswordError] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [legalModalTitle, setLegalModalTitle] = useState<string | null>(null);

  const strength = evaluatePasswordStrength(password);

  const handleRegister = async () => {
    const cleanName = name.trim();
    const cleanEmail = email.trim();
    if (!cleanName) {
      setNameError('Indica o teu nome.');
      return;
    }
    if (!cleanEmail || !cleanEmail.includes('@')) {
      setEmailError('Indica um endereço de email válido.');
      return;
    }
    if (password.trim().length < 8) {
      setPasswordError('Usa pelo menos 8 caracteres na palavra-passe.');
      return;
    }
    setSubmitting(true);
    try {
      const user = await authService.registerDemo(cleanName, cleanEmail);
      loginDemo(user);
      if (process.env.EXPO_OS === 'ios') {
        Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
      }
      showToast('Conta criada com sucesso!');
      router.replace('/(tabs)');
    } finally {
      setSubmitting(false);
    }
  };

  const handleSocialRegister = async (provider: 'Google' | 'Apple') => {
    setSubmitting(true);
    try {
      const user = await authService.loginDemo();
      loginDemo(user);
      if (process.env.EXPO_OS === 'ios') {
        Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
      }
      showToast(`Conta ligada via ${provider} (simulação)`);
      router.replace('/(tabs)');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <SafeAreaView style={styles.screen} edges={['top', 'bottom']}>
      <KeyboardAvoidingView
        style={styles.flex}
        behavior={process.env.EXPO_OS === 'ios' ? 'padding' : undefined}>
        <ScrollView
          contentContainerStyle={styles.content}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}>
          <Pressable
            onPress={() => router.replace('/(auth)/welcome')}
            hitSlop={10}
            style={styles.guideLink}>
            <ArrowLeft size={15} color={COLORS.primary} />
            <Text style={styles.guideText}>Ver guia da aplicação</Text>
          </Pressable>

          <AuthHeroBanner
            tone="amber"
            title="Junta-te à Moments."
            subtitle="Cria a tua conta e partilha os teus percursos."
          />

          <AuthModeTabs
            active="register"
            onSelect={(mode) => {
              if (mode === 'login') router.replace('/(auth)/login');
            }}
          />

          <View style={styles.formCard}>
            <TextInputField
              label="Nome"
              placeholder="Como te chamas?"
              leadingIcon={<User size={18} color={COLORS.textMuted} />}
              value={name}
              onChangeText={(text) => {
                setNameError('');
                setName(text);
              }}
              error={nameError}
            />

            <TextInputField
              label="Email"
              placeholder="O teu email"
              keyboardType="email-address"
              autoCapitalize="none"
              leadingIcon={<Mail size={18} color={COLORS.textMuted} />}
              value={email}
              onChangeText={(text) => {
                setEmailError('');
                setEmail(text);
              }}
              error={emailError}
            />

            <View style={styles.passwordGroup}>
              <TextInputField
                label="Palavra-passe"
                placeholder="Cria uma palavra-passe"
                isPassword
                helper="Usa pelo menos 8 caracteres."
                leadingIcon={<Lock size={18} color={COLORS.textMuted} />}
                value={password}
                onChangeText={(text) => {
                  setPasswordError('');
                  setPassword(text);
                }}
                error={passwordError}
              />

              {strength.score > 0 ? (
                <View style={styles.strengthRow}>
                  <View style={styles.strengthBars}>
                    {[1, 2, 3].map((segment) => (
                      <View
                        key={segment}
                        style={[
                          styles.strengthSegment,
                          {
                            backgroundColor:
                              strength.score >= segment ? strength.color : COLORS.borderSubtle,
                          },
                        ]}
                      />
                    ))}
                  </View>
                  <Text style={[styles.strengthLabel, { color: strength.color }]}>
                    Força: {strength.label}
                  </Text>
                </View>
              ) : null}
            </View>

            <Button
              label={submitting ? 'A criar conta...' : 'Criar conta'}
              size="lg"
              disabled={submitting}
              onPress={handleRegister}
            />

            <Text style={styles.legalText}>
              Ao criar uma conta, aceitas os{' '}
              <Text
                onPress={() => setLegalModalTitle('Termos de utilização')}
                style={styles.legalLink}>
                Termos de utilização
              </Text>{' '}
              e confirmas que leste a{' '}
              <Text
                onPress={() => setLegalModalTitle('Política de privacidade')}
                style={styles.legalLink}>
                Política de privacidade
              </Text>
              .
            </Text>
          </View>

          <SocialAuthSection disabled={submitting} onContinueWith={handleSocialRegister} />

          <Pressable
            onPress={() => router.replace('/(auth)/login')}
            hitSlop={8}
            style={styles.switchLink}>
            <Text style={styles.switchText}>
              Já tens conta? <Text style={styles.switchBold}>Entrar</Text>
            </Text>
          </Pressable>
        </ScrollView>
      </KeyboardAvoidingView>

      <ModalDialog
        visible={Boolean(legalModalTitle)}
        title={legalModalTitle ?? 'Informação legal'}
        onClose={() => setLegalModalTitle(null)}>
        <Text style={styles.modalBody}>
          Esta versão MVP da aplicação Moments (Mestrado MCTW · Universidade de Aveiro) funciona localmente com dados de demonstração no teu dispositivo. Nenhum dado pessoal é enviado para servidores externos nesta fase.
        </Text>
        <Button label="Compreendido" size="md" onPress={() => setLegalModalTitle(null)} />
      </ModalDialog>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: COLORS.background },
  flex: { flex: 1 },
  content: { padding: SPACING.md, gap: SPACING.md, paddingBottom: SPACING.xl },
  guideLink: {
    alignSelf: 'flex-start',
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingVertical: 4,
  },
  guideText: { fontFamily: FONTS.subheading, fontSize: 13, color: COLORS.primary },
  formCard: {
    backgroundColor: COLORS.surface,
    borderRadius: RADIUS.xl,
    borderCurve: 'continuous',
    borderWidth: 1,
    borderColor: COLORS.borderSubtle,
    padding: SPACING.md,
    gap: 14,
    boxShadow: '0 8px 24px rgba(13, 89, 49, 0.06)',
  },
  passwordGroup: { gap: 8 },
  strengthRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 10,
  },
  strengthBars: {
    flex: 1,
    flexDirection: 'row',
    gap: 6,
  },
  strengthSegment: {
    flex: 1,
    height: 4,
    borderRadius: RADIUS.pill,
  },
  strengthLabel: { fontFamily: FONTS.heading, fontSize: 11 },
  legalText: {
    fontFamily: FONTS.regular,
    fontSize: 12,
    lineHeight: 18,
    color: COLORS.textMuted,
    textAlign: 'center',
  },
  legalLink: {
    fontFamily: FONTS.subheading,
    color: COLORS.primary,
    textDecorationLine: 'underline',
  },
  switchLink: { paddingVertical: 6, alignItems: 'center' },
  switchText: { fontFamily: FONTS.subheading, fontSize: 13, color: COLORS.textMuted },
  switchBold: { fontFamily: FONTS.heading, color: COLORS.primary },
  modalBody: { fontFamily: FONTS.regular, fontSize: 13, color: COLORS.text, lineHeight: 20 },
});
