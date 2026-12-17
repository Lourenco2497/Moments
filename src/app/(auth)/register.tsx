import { useRouter } from 'expo-router';
import { Lock, Mail, User } from 'lucide-react-native';
import { useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { AppHeader } from '@/components/ui/AppHeader';
import { Button } from '@/components/ui/Button';
import { TextInputField } from '@/components/ui/TextInputField';
import { authService } from '@/services/authService';
import { useAppStore } from '@/store/useAppStore';
import { COLORS, FONTS, SPACING } from '@/theme/tokens';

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
    if (password.trim().length < 6) {
      setPasswordError('A palavra-passe deve ter pelo menos 6 caracteres.');
      return;
    }
    setSubmitting(true);
    try {
      const user = await authService.registerDemo(cleanName, cleanEmail);
      loginDemo(user);
      showToast('Conta criada com sucesso!');
      router.replace('/(tabs)');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <SafeAreaView style={styles.screen} edges={['top', 'bottom']}>
      <AppHeader variant="back" title="Criar conta" hideProfile />

      <ScrollView
        contentContainerStyle={styles.content}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}>
        <View style={styles.headerTexts}>
          <Text style={styles.title}>Junta-te ao Moments</Text>
          <Text style={styles.subtitle}>
            Cria o teu perfil de demonstração para explorar percursos e guardar momentos em Aveiro.
          </Text>
        </View>

        <TextInputField
          label="Nome completo"
          placeholder="Ex.: Mariana Costa"
          leadingIcon={<User size={17} color={COLORS.textMuted} />}
          value={name}
          onChangeText={(text) => {
            setNameError('');
            setName(text);
          }}
          error={nameError}
        />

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
          helper="Mínimo de 6 caracteres"
          leadingIcon={<Lock size={17} color={COLORS.textMuted} />}
          value={password}
          onChangeText={(text) => {
            setPasswordError('');
            setPassword(text);
          }}
          error={passwordError}
        />

        <Button
          label={submitting ? 'A criar conta...' : 'Criar conta'}
          size="lg"
          disabled={submitting}
          onPress={handleRegister}
        />

        <Pressable
          onPress={() => router.replace('/(auth)/login')}
          style={styles.switchLink}>
          <Text style={styles.switchText}>
            Já tens conta? <Text style={styles.switchBold}>Iniciar sessão</Text>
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
