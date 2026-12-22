import { Image } from 'expo-image';
import * as ImagePicker from 'expo-image-picker';
import { useRouter } from 'expo-router';
import {
  AtSign,
  Bell,
  Camera,
  ChevronRight,
  Info,
  KeyRound,
  MapPinOff,
  RotateCcw,
  Trash2,
  WifiOff,
} from 'lucide-react-native';
import { useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { AppHeader } from '@/components/ui/AppHeader';
import { Button } from '@/components/ui/Button';
import { ModalDialog } from '@/components/ui/ModalDialog';
import { TextInputField } from '@/components/ui/TextInputField';
import { ToggleSwitch } from '@/components/ui/ToggleSwitch';
import { MOCK_IMAGES, MockImageKey } from '@/mocks/images';
import { authService } from '@/services/authService';
import { useAppStore } from '@/store/useAppStore';
import { COLORS, FONTS, RADIUS, SPACING } from '@/theme/tokens';
import { evaluatePasswordStrength } from '@/utils/passwordStrength';

const AVATAR_PRESETS: { key: MockImageKey; label: string }[] = [
  { key: 'costaNova', label: 'Costa Nova' },
  { key: 'passadicos', label: 'Passadiços' },
  { key: 'bicicleta', label: 'Bicicleta' },
  { key: 'sunset', label: 'Pôr do sol' },
  { key: 'farol', label: 'Farol' },
  { key: 'flamingos', label: 'Flamingos' },
];

export default function SettingsScreen() {
  const router = useRouter();
  const currentUser = useAppStore((s) => s.currentUser);
  const demoPasswordUpdatedAt = useAppStore((s) => s.demoPasswordUpdatedAt);
  const notificationsEnabled = useAppStore((s) => s.notificationsEnabled);
  const demoFlags = useAppStore((s) => s.demoFlags);
  const updateProfile = useAppStore((s) => s.updateProfile);
  const changeDemoPassword = useAppStore((s) => s.changeDemoPassword);
  const setNotificationsEnabled = useAppStore((s) => s.setNotificationsEnabled);
  const setDemoFlag = useAppStore((s) => s.setDemoFlag);
  const resetDemo = useAppStore((s) => s.resetDemo);
  const logout = useAppStore((s) => s.logout);
  const showToast = useAppStore((s) => s.showToast);

  const [resetModalVisible, setResetModalVisible] = useState(false);
  const [logoutModalVisible, setLogoutModalVisible] = useState(false);

  const [avatarModalVisible, setAvatarModalVisible] = useState(false);
  const [handleModalVisible, setHandleModalVisible] = useState(false);
  const [handleInput, setHandleInput] = useState('');
  const [handleError, setHandleError] = useState('');

  const [passwordModalVisible, setPasswordModalVisible] = useState(false);
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [passwordError, setPasswordError] = useState('');

  const avatarSource = currentUser?.avatarUri
    ? typeof currentUser.avatarUri === 'number'
      ? currentUser.avatarUri
      : { uri: currentUser.avatarUri }
    : null;

  const initials = (currentUser?.name ?? 'M')
    .split(' ')
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0])
    .join('')
    .toUpperCase();

  const strength = evaluatePasswordStrength(newPassword);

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

  const handlePickAvatar = async () => {
    try {
      const perm = await ImagePicker.requestMediaLibraryPermissionsAsync();
      if (!perm.granted) {
        showToast('Escolhe uma das fotografias de demonstração abaixo');
        return;
      }
      const res = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ['images'],
        allowsEditing: true,
        aspect: [1, 1],
        quality: 0.7,
      });
      if (!res.canceled && res.assets[0]?.uri) {
        updateProfile({ avatarUri: res.assets[0].uri });
        setAvatarModalVisible(false);
      }
    } catch {
      showToast('Escolhe uma das fotografias de demonstração abaixo');
    }
  };

  const handleOpenHandleModal = () => {
    setHandleInput((currentUser?.handle ?? '').replace(/^@+/, ''));
    setHandleError('');
    setHandleModalVisible(true);
  };

  const handleSaveHandle = () => {
    const cleaned = handleInput.trim().replace(/^@+/, '');
    if (!cleaned) {
      setHandleError('Indica um nome de utilizador.');
      return;
    }
    if (/\s/.test(cleaned)) {
      setHandleError('O nome de utilizador não pode conter espaços.');
      return;
    }
    updateProfile({ handle: `@${cleaned}` });
    setHandleModalVisible(false);
    setHandleError('');
  };

  const handleSavePassword = () => {
    if (!currentPassword.trim()) {
      setPasswordError('Indica a palavra-passe atual (qualquer valor em modo demonstração).');
      return;
    }
    if (newPassword !== confirmPassword) {
      setPasswordError('As novas palavras-passe não coincidem.');
      return;
    }
    const res = changeDemoPassword(newPassword);
    if (!res.ok) {
      setPasswordError(res.error ?? 'Palavra-passe inválida.');
      return;
    }
    setCurrentPassword('');
    setNewPassword('');
    setConfirmPassword('');
    setPasswordError('');
    setPasswordModalVisible(false);
  };

  return (
    <SafeAreaView style={styles.screen} edges={['top', 'bottom']}>
      <AppHeader variant="back" title="Definições" hideProfile />

      <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
        <Text style={styles.sectionTitle}>Conta e perfil (demonstração)</Text>
        <View style={styles.card}>
          <Pressable
            onPress={() => setAvatarModalVisible(true)}
            style={styles.row}
            accessibilityLabel="Alterar foto de perfil">
            <View style={styles.avatarThumb}>
              {avatarSource ? (
                <Image source={avatarSource} style={styles.avatarThumbImg} contentFit="cover" />
              ) : (
                <Text style={styles.avatarThumbText}>{initials}</Text>
              )}
            </View>
            <View style={styles.texts}>
              <Text style={styles.rowTitle}>Foto de perfil</Text>
              <Text style={styles.rowSub}>Escolhe da galeria ou usa uma foto de Aveiro.</Text>
            </View>
            <ChevronRight size={18} color={COLORS.textMuted} />
          </Pressable>

          <View style={styles.divider} />

          <Pressable
            onPress={handleOpenHandleModal}
            style={styles.row}
            accessibilityLabel="Alterar nome de utilizador">
            <View style={styles.iconBox}>
              <AtSign size={18} color={COLORS.primary} />
            </View>
            <View style={styles.texts}>
              <Text style={styles.rowTitle}>Nome de utilizador</Text>
              <Text style={styles.rowSub}>{currentUser?.handle ?? '@joaomartins'}</Text>
            </View>
            <ChevronRight size={18} color={COLORS.textMuted} />
          </Pressable>

          <View style={styles.divider} />

          <Pressable
            onPress={() => {
              setCurrentPassword('');
              setNewPassword('');
              setConfirmPassword('');
              setPasswordError('');
              setPasswordModalVisible(true);
            }}
            style={styles.row}
            accessibilityLabel="Alterar palavra-passe">
            <View style={styles.iconBox}>
              <KeyRound size={18} color={COLORS.primary} />
            </View>
            <View style={styles.texts}>
              <Text style={styles.rowTitle}>Palavra-passe</Text>
              <Text style={styles.rowSub}>
                {demoPasswordUpdatedAt
                  ? '•••••••• · Atualizada nesta sessão'
                  : '•••••••• · Alteração simulada'}
              </Text>
            </View>
            <ChevronRight size={18} color={COLORS.textMuted} />
          </Pressable>
        </View>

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

      {/* Avatar Modal */}
      <ModalDialog
        visible={avatarModalVisible}
        title="Foto de perfil"
        onClose={() => setAvatarModalVisible(false)}>
        <Text style={styles.modalBody}>
          Esta alteração aplica-se apenas à tua sessão de demonstração.
        </Text>
        <Button
          label="Escolher foto da galeria"
          icon={<Camera size={16} color={COLORS.surface} />}
          onPress={handlePickAvatar}
        />
        <Text style={styles.presetLabel}>Ou escolhe uma fotografia de Aveiro:</Text>
        <View style={styles.presetsGrid}>
          {AVATAR_PRESETS.map((preset) => (
            <Pressable
              key={preset.key}
              onPress={() => {
                updateProfile({ avatarUri: MOCK_IMAGES[preset.key] });
                setAvatarModalVisible(false);
              }}
              style={styles.presetItem}>
              <Image
                source={MOCK_IMAGES[preset.key]}
                style={styles.presetImg}
                contentFit="cover"
              />
              <Text style={styles.presetText} numberOfLines={1}>
                {preset.label}
              </Text>
            </Pressable>
          ))}
        </View>
        {currentUser?.avatarUri ? (
          <Button
            label="Remover foto"
            variant="outline"
            icon={<Trash2 size={15} color={COLORS.primary} />}
            onPress={() => {
              updateProfile({ avatarUri: undefined });
              setAvatarModalVisible(false);
            }}
          />
        ) : null}
      </ModalDialog>

      {/* Handle Modal */}
      <ModalDialog
        visible={handleModalVisible}
        title="Alterar nome de utilizador"
        onClose={() => setHandleModalVisible(false)}>
        <Text style={styles.modalBody}>
          O teu identificador público apresentado no perfil e nos momentos.
        </Text>
        <TextInputField
          label="Nome de utilizador"
          placeholder="joaomartins"
          autoCapitalize="none"
          autoCorrect={false}
          leadingIcon={<AtSign size={16} color={COLORS.primary} />}
          value={handleInput}
          onChangeText={(text) => {
            setHandleInput(text);
            if (handleError) setHandleError('');
          }}
          error={handleError}
        />
        <Button label="Guardar nome de utilizador" onPress={handleSaveHandle} />
      </ModalDialog>

      {/* Demo Password Modal */}
      <ModalDialog
        visible={passwordModalVisible}
        title="Alterar palavra-passe"
        onClose={() => setPasswordModalVisible(false)}>
        <Text style={styles.modalBody}>
          Simulação local de demonstração — nenhuma credencial real é armazenada.
        </Text>
        <TextInputField
          label="Palavra-passe atual"
          placeholder="••••••••"
          isPassword
          value={currentPassword}
          onChangeText={(text) => {
            setCurrentPassword(text);
            if (passwordError) setPasswordError('');
          }}
        />
        <TextInputField
          label="Nova palavra-passe"
          placeholder="Mínimo 6 caracteres"
          isPassword
          value={newPassword}
          onChangeText={(text) => {
            setNewPassword(text);
            if (passwordError) setPasswordError('');
          }}
        />
        {newPassword ? (
          <View style={styles.strengthRow}>
            <View style={styles.strengthBars}>
              {[1, 2, 3].map((level) => (
                <View
                  key={level}
                  style={[
                    styles.strengthBar,
                    {
                      backgroundColor:
                        strength.score >= level ? strength.color : COLORS.borderSubtle,
                    },
                  ]}
                />
              ))}
            </View>
            <Text style={[styles.strengthLabel, { color: strength.color }]}>
              {strength.label}
            </Text>
          </View>
        ) : null}
        <TextInputField
          label="Confirmar nova palavra-passe"
          placeholder="Repete a nova palavra-passe"
          isPassword
          value={confirmPassword}
          onChangeText={(text) => {
            setConfirmPassword(text);
            if (passwordError) setPasswordError('');
          }}
          error={passwordError}
        />
        <Button label="Guardar palavra-passe" onPress={handleSavePassword} />
      </ModalDialog>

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
  avatarThumb: {
    width: 38,
    height: 38,
    borderRadius: RADIUS.pill,
    backgroundColor: COLORS.primary,
    alignItems: 'center',
    justifyContent: 'center',
    overflow: 'hidden',
  },
  avatarThumbImg: { width: '100%', height: '100%' },
  avatarThumbText: { fontFamily: FONTS.heading, fontSize: 13, color: COLORS.surface },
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
  presetLabel: { fontFamily: FONTS.subheading, fontSize: 12, color: COLORS.textMuted },
  presetsGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  presetItem: {
    width: '30.5%',
    borderRadius: RADIUS.sm,
    borderWidth: 1,
    borderColor: COLORS.border,
    overflow: 'hidden',
    backgroundColor: COLORS.background,
  },
  presetImg: { width: '100%', height: 62 },
  presetText: {
    fontFamily: FONTS.subheading,
    fontSize: 10,
    color: COLORS.primary,
    padding: 4,
    textAlign: 'center',
  },
  strengthRow: { flexDirection: 'row', alignItems: 'center', gap: 8, marginTop: -4 },
  strengthBars: { flex: 1, flexDirection: 'row', gap: 4 },
  strengthBar: { flex: 1, height: 4, borderRadius: 2 },
  strengthLabel: { fontFamily: FONTS.heading, fontSize: 11 },
});
