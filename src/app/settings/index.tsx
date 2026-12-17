import { useRouter } from 'expo-router';
import {
  Bell,
  ChevronRight,
  Info,
  MapPinOff,
  RotateCcw,
  WifiOff,
} from 'lucide-react-native';
import { useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { AppHeader } from '@/components/ui/AppHeader';
import { Button } from '@/components/ui/Button';
import { ModalDialog } from '@/components/ui/ModalDialog';
import { ToggleSwitch } from '@/components/ui/ToggleSwitch';
import { authService } from '@/services/authService';
import { useAppStore } from '@/store/useAppStore';
import { COLORS, FONTS, RADIUS, SPACING } from '@/theme/tokens';

export default function SettingsScreen() {
  const router = useRouter();
  const notificationsEnabled = useAppStore((s) => s.notificationsEnabled);
  const demoFlags = useAppStore((s) => s.demoFlags);
  const setNotificationsEnabled = useAppStore((s) => s.setNotificationsEnabled);
  const setDemoFlag = useAppStore((s) => s.setDemoFlag);
  const resetDemo = useAppStore((s) => s.resetDemo);
  const logout = useAppStore((s) => s.logout);
  const showToast = useAppStore((s) => s.showToast);

  const [resetModalVisible, setResetModalVisible] = useState(false);
  const [logoutModalVisible, setLogoutModalVisible] = useState(false);

  const handleConfirmReset = () => {
    setResetModalVisible(false);
    resetDemo();
  };

  const handleConfirmLogout = async () => {
    setLogoutModalVisible(false);
    await authService.logout();
    logout();
    showToast('Sessão terminada');
    router.replace('/(auth)/welcome');
  };

  return (
    <SafeAreaView style={styles.screen} edges={['top', 'bottom']}>
      <AppHeader variant="back" title="Definições" hideProfile />

      <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
        <Text style={styles.sectionTitle}>Preferências</Text>
        <View style={styles.card}>
          <View style={styles.row}>
            <View style={styles.iconBox}>
              <Bell size={18} color={COLORS.primary} />
            </View>
            <View style={styles.texts}>
              <Text style={styles.rowTitle}>Notificações</Text>
              <Text style={styles.rowSub}>
                Alertas de comentários, eventos e percursos perto de ti.
              </Text>
            </View>
            <ToggleSwitch
              value={notificationsEnabled}
              onValueChange={setNotificationsEnabled}
              accessibilityLabel="Ativar notificações"
            />
          </View>

          <View style={styles.divider} />

          <Pressable onPress={() => router.push('/settings/about')} style={styles.row}>
            <View style={styles.iconBox}>
              <Info size={18} color={COLORS.primary} />
            </View>
            <View style={styles.texts}>
              <Text style={styles.rowTitle}>Sobre o Moments</Text>
              <Text style={styles.rowSub}>Versão 1.0.0 · Contexto CBL3 / Universidade de Aveiro</Text>
            </View>
            <ChevronRight size={18} color={COLORS.textMuted} />
          </Pressable>
        </View>

        <Text style={styles.sectionTitle}>Opções de demonstração (CBL3 / QA)</Text>
        <View style={styles.card}>
          <View style={styles.row}>
            <View style={styles.iconBox}>
              <MapPinOff size={18} color={COLORS.neutral} />
            </View>
            <View style={styles.texts}>
              <Text style={styles.rowTitle}>Simular sem GPS</Text>
              <Text style={styles.rowSub}>
                Força escolha manual de ponto ao capturar um momento.
              </Text>
            </View>
            <ToggleSwitch
              value={demoFlags.simulateNoGps}
              onValueChange={(v) => setDemoFlag('simulateNoGps', v)}
              accessibilityLabel="Simular sem GPS"
            />
          </View>

          <View style={styles.divider} />

          <View style={styles.row}>
            <View style={styles.iconBox}>
              <WifiOff size={18} color={COLORS.neutral} />
            </View>
            <View style={styles.texts}>
              <Text style={styles.rowTitle}>Simular falha de ligação</Text>
              <Text style={styles.rowSub}>
                Testa recuperação de erro sem perder o formulário de publicação.
              </Text>
            </View>
            <ToggleSwitch
              value={demoFlags.simulateNetworkFailure}
              onValueChange={(v) => setDemoFlag('simulateNetworkFailure', v)}
              accessibilityLabel="Simular falha de ligação"
            />
          </View>
        </View>

        <Button
          label="Repor dados de demonstração"
          variant="outline"
          icon={<RotateCcw size={16} color={COLORS.primary} />}
          onPress={() => setResetModalVisible(true)}
        />

        <Text style={styles.sectionTitle}>Conta</Text>
        <Button
          label="Terminar sessão"
          variant="destructive"
          onPress={() => setLogoutModalVisible(true)}
        />
      </ScrollView>

      <ModalDialog
        visible={resetModalVisible}
        title="Repor dados de demonstração?"
        onClose={() => setResetModalVisible(false)}>
        <Text style={styles.modalBody}>
          Os passeios registados, momentos criados e alterações de perfil desta sessão serão repostos para os valores iniciais.
        </Text>
        <View style={styles.modalActions}>
          <Button
            label="Cancelar"
            variant="outline"
            onPress={() => setResetModalVisible(false)}
            style={{ flex: 1 }}
          />
          <Button label="Repor dados" onPress={handleConfirmReset} style={{ flex: 1 }} />
        </View>
      </ModalDialog>

      <ModalDialog
        visible={logoutModalVisible}
        title="Queres terminar sessão?"
        onClose={() => setLogoutModalVisible(false)}>
        <Text style={styles.modalBody}>
          Vais regressar ao ecrã inicial e poderás entrar novamente em modo demonstração ou criar outra conta simulada.
        </Text>
        <View style={styles.modalActions}>
          <Button
            label="Voltar"
            variant="outline"
            onPress={() => setLogoutModalVisible(false)}
            style={{ flex: 1 }}
          />
          <Button
            label="Terminar sessão"
            variant="destructive"
            onPress={handleConfirmLogout}
            style={{ flex: 1 }}
          />
        </View>
      </ModalDialog>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: COLORS.background },
  content: { padding: SPACING.md, gap: SPACING.md, paddingBottom: SPACING.xl },
  sectionTitle: {
    fontFamily: FONTS.heading,
    fontSize: 15,
    color: COLORS.primary,
    marginTop: SPACING.xs,
  },
  card: {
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
    paddingVertical: 12,
  },
  iconBox: {
    width: 36,
    height: 36,
    borderRadius: RADIUS.sm,
    backgroundColor: COLORS.tintSoft,
    alignItems: 'center',
    justifyContent: 'center',
  },
  texts: { flex: 1, gap: 2 },
  rowTitle: { fontFamily: FONTS.heading, fontSize: 14, color: COLORS.text },
  rowSub: { fontFamily: FONTS.regular, fontSize: 12, color: COLORS.textMuted, lineHeight: 17 },
  divider: { height: 1, backgroundColor: COLORS.borderSubtle },
  modalBody: { fontFamily: FONTS.regular, fontSize: 14, color: COLORS.textMuted, lineHeight: 20 },
  modalActions: { flexDirection: 'row', gap: 10 },
});
