import * as Haptics from 'expo-haptics';
import { useRouter } from 'expo-router';
import { ArrowLeft, Lock, Mail } from 'lucide-react-native';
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

export default function LoginScreen() {
  const router = useRouter();
  const loginDemo = useAppStore((s) => s.loginDemo);
  const showToast = useAppStore((s) => s.showToast);

  const [email, setEmail] = useState('joao.martins@moments.ua.pt');
  const [password, setPassword] = useState('moments2027');
  const [emailError, setEmailError] = useState('');
  const [passwordError, setPasswordError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const [recoveryVisible, setRecoveryVisible] = useState(false);
  const [recoveryEmail, setRecoveryEmail] = useState('joao.martins@moments.ua.pt');
  const [recoveryError, setRecoveryError] = useState('');

  const handleLogin = async () => {
    const cleanEmail = email.trim();
    if (!cleanEmail || !cleanEmail.includes('@')) {
      setEmailError('Indica um endereço de email válido.');
      return;
    }
    if (!password.trim()) {
      setPasswordError('Introduz a tua palavra-passe.');
      return;
    }
    setSubmitting(true);
    try {
      const user = await authService.loginDemo(cleanEmail);
      loginDemo(user);
      if (process.env.EXPO_OS === 'ios') {
        Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
      }
      showToast('Bem-vindo de volta!');
      router.replace('/(tabs)');
    } finally {
      setSubmitting(false);
    }
  };

  const handleSocialLogin = async (provider: 'Google' | 'Apple') => {
    setSubmitting(true);
    try {
      const user = await authService.loginDemo();
      loginDemo(user);
      if (process.env.EXPO_OS === 'ios') {
        Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
      }
      showToast(`Sessão iniciada com ${provider} (simulação)`);
      router.replace('/(tabs)');
    } finally {
      setSubmitting(false);
    }
  };

  const handleSendRecovery = () => {
    const clean = recoveryEmail.trim();
    if (!clean || !clean.includes('@')) {
      setRecoveryError('Indica um email válido para recuperar o acesso.');
      return;
    }
    setRecoveryError('');
    setRecoveryVisible(false);
    showToast('Ligação de recuperação enviada (simulação)');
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
            tone="green"
            title="É bom ter-te de volta."
            subtitle="Entra e continua a explorar com a comunidade."
          />

          <AuthModeTabs
            active="login"
            onSelect={(mode) => {
              if (mode === 'register') router.replace('/(auth)/register');
            }}
          />

          <View style={styles.formCard}>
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

            <TextInputField
              label="Palavra-passe"
              placeholder="A tua palavra-passe"
              isPassword
              leadingIcon={<Lock size={18} color={COLORS.textMuted} />}
              value={password}
              onChangeText={(text) => {
                setPasswordError('');
                setPassword(text);
              }}
              error={passwordError}
            />

            <Pressable
              onPress={() => {
                setRecoveryEmail(email);
                setRecoveryError('');
                setRecoveryVisible(true);
              }}
              hitSlop={8}
              style={styles.forgotBtn}>
              <Text style={styles.forgotText}>Esqueceste-te da palavra-passe?</Text>
            </Pressable>

            <Button
              label={submitting ? 'A entrar...' : 'Entrar'}
              size="lg"
              disabled={submitting}
              onPress={handleLogin}
            />
          </View>

          <SocialAuthSection disabled={submitting} onContinueWith={handleSocialLogin} />

          <Pressable
            onPress={() => router.replace('/(auth)/register')}
            hitSlop={8}
            style={styles.switchLink}>
            <Text style={styles.switchText}>
              Ainda não tens conta? <Text style={styles.switchBold}>Regista-te</Text>
            </Text>
          </Pressable>
        </ScrollView>
      </KeyboardAvoidingView>

      <ModalDialog
        visible={recoveryVisible}
        title="Recuperar acesso"
        onClose={() => setRecoveryVisible(false)}>
        <Text style={styles.modalHint}>
          Indica o email associado à tua conta para simular o envio de uma ligação de reposição.
        </Text>
        <TextInputField
          label="Email"
          placeholder="O teu email"
          keyboardType="email-address"
          autoCapitalize="none"
          leadingIcon={<Mail size={18} color={COLORS.textMuted} />}
          value={recoveryEmail}
          onChangeText={(text) => {
            setRecoveryError('');
            setRecoveryEmail(text);
          }}
          error={recoveryError}
        />
        <Button label="Enviar ligação" size="md" onPress={handleSendRecovery} />
        <Button
          label="Cancelar"
          variant="outline"
          size="md"
          onPress={() => setRecoveryVisible(false)}
        />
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
  forgotBtn: {
    alignSelf: 'flex-end',
    paddingVertical: 2,
  },
  forgotText: {
    fontFamily: FONTS.subheading,
    fontSize: 13,
    color: COLORS.primary,
  },
  switchLink: { paddingVertical: 6, alignItems: 'center' },
  switchText: { fontFamily: FONTS.subheading, fontSize: 13, color: COLORS.textMuted },
  switchBold: { fontFamily: FONTS.heading, color: COLORS.primary },
  modalHint: { fontFamily: FONTS.regular, fontSize: 13, color: COLORS.textMuted, lineHeight: 19 },
});
