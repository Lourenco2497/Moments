import { useRouter } from 'expo-router';
import { Lock, Mail } from 'lucide-react-native';
import { useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { AppHeader } from '@/components/ui/AppHeader';
import { Button } from '@/components/ui/Button';
import { TextInputField } from '@/components/ui/TextInputField';
import { authService } from '@/services/authService';
import { useAppStore } from '@/store/useAppStore';
import { COLORS, FONTS, SPACING } from '@/theme/tokens';

export default function LoginScreen() {
  const router = useRouter();
  const loginDemo = useAppStore((s) => s.loginDemo);
  const showToast = useAppStore((s) => s.showToast);

  const [email, setEmail] = useState('joao.martins@moments.ua.pt');
  const [password, setPassword] = useState('moments2027');
  const [emailError, setEmailError] = useState('');
  const [passwordError, setPasswordError] = useState('');
  const [submitting, setSubmitting] = useState(false);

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
      showToast('Bem-vindo de volta!');
      router.replace('/(tabs)');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <SafeAreaView style={styles.screen} edges={['top', 'bottom']}>
      <AppHeader variant="back" title="Iniciar sessão" hideProfile />

      <ScrollView
        contentContainerStyle={styles.content}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}>
        <View style={styles.headerTexts}>
          <Text style={styles.title}>Olá novamente</Text>
          <Text style={styles.subtitle}>
            Entra na tua conta para aceder aos teus percursos, favoritos e momentos guardados.
          </Text>
        </View>

        <TextInputField
          label="Email"
          placeholder="nome@moments.ua.pt"
          keyboardType="email-address"
          autoCapitalize="none"
          leadingIcon={<Mail size={17} color={COLORS.textMuted} />}
          value={email}
          onChangeText={(text) => {
            setEmailError('');
            setEmail(text);
          }}
          error={emailError}
        />

        <TextInputField
          label="Palavra-passe"
          placeholder="••••••••"
          isPassword
          leadingIcon={<Lock size={17} color={COLORS.textMuted} />}
          value={password}
          onChangeText={(text) => {
            setPasswordError('');
            setPassword(text);
          }}
          error={passwordError}
        />

        <Button
          label={submitting ? 'A entrar...' : 'Iniciar sessão'}
          size="lg"
          disabled={submitting}
          onPress={handleLogin}
        />

        <Pressable
          onPress={() => router.replace('/(auth)/register')}
          style={styles.switchLink}>
          <Text style={styles.switchText}>
            Ainda não tens conta? <Text style={styles.switchBold}>Criar conta</Text>
          </Text>
        </Pressable>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: COLORS.background },
  content: { padding: SPACING.lg, gap: SPACING.md },
  headerTexts: { gap: 4, marginBottom: SPACING.xs },
  title: { fontFamily: FONTS.heading, fontSize: 24, color: COLORS.primary },
  subtitle: { fontFamily: FONTS.regular, fontSize: 14, color: COLORS.textMuted, lineHeight: 20 },
  switchLink: { paddingVertical: 10, alignItems: 'center' },
  switchText: { fontFamily: FONTS.regular, fontSize: 13, color: COLORS.textMuted },
  switchBold: { fontFamily: FONTS.heading, color: COLORS.primary },
});
