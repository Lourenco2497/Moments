import { Image } from 'expo-image';
import * as ImagePicker from 'expo-image-picker';
import { useRouter } from 'expo-router';
import { Camera } from 'lucide-react-native';
import { useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { AppHeader } from '@/components/ui/AppHeader';
import { Button } from '@/components/ui/Button';
import { Chip } from '@/components/ui/Chip';
import { ModalDialog } from '@/components/ui/ModalDialog';
import { TextInputField } from '@/components/ui/TextInputField';
import { MOCK_IMAGES, MockImageKey } from '@/mocks/images';
import { useAppStore } from '@/store/useAppStore';
import { COLORS, FONTS, RADIUS, SPACING } from '@/theme/tokens';

const AVATAR_PRESETS: { key: MockImageKey; label: string }[] = [
  { key: 'costaNova', label: 'Costa Nova' },
  { key: 'passadicos', label: 'Passadiços' },
  { key: 'bicicleta', label: 'Bicicleta' },
  { key: 'sunset', label: 'Pôr do sol' },
  { key: 'farol', label: 'Farol' },
  { key: 'flamingos', label: 'Flamingos' },
];

const INTEREST_OPTIONS = [
  'Ciclismo',
  'Caminhada',
  'Em família',
  'Fotografia',
  'Observação de aves',
  'Património',
];

export default function ProfileEditScreen() {
  const router = useRouter();
  const user = useAppStore((s) => s.currentUser);
  const updateProfile = useAppStore((s) => s.updateProfile);
  const showToast = useAppStore((s) => s.showToast);

  const [name, setName] = useState(user?.name ?? '');
  const [handle, setHandle] = useState(user?.handle ?? '');
  const [location, setLocation] = useState(user?.location ?? '');
  const [bio, setBio] = useState(user?.bio ?? '');
  const [avatarUri, setAvatarUri] = useState<string | number | undefined>(user?.avatarUri);
  const [avatarModalVisible, setAvatarModalVisible] = useState(false);
  const [interests, setInterests] = useState<string[]>(user?.interests ?? []);
  const [nameError, setNameError] = useState('');
  const [handleError, setHandleError] = useState('');

  const avatarSource = avatarUri
    ? typeof avatarUri === 'number'
      ? avatarUri
      : { uri: avatarUri }
    : null;

  const initials = (name || user?.name || 'M')
    .split(' ')
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0])
    .join('')
    .toUpperCase();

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
        setAvatarUri(res.assets[0].uri);
        setAvatarModalVisible(false);
      }
    } catch {
      showToast('Escolhe uma das fotografias de demonstração abaixo');
    }
  };

  const toggleInterest = (tag: string) => {
    setInterests((prev) =>
      prev.includes(tag) ? prev.filter((item) => item !== tag) : [...prev, tag]
    );
  };

  const handleSave = () => {
    const cleanName = name.trim();
    const rawHandle = handle.trim().replace(/^@+/, '');
    if (!cleanName) {
      setNameError('Indica o teu nome.');
      return;
    }
    if (!rawHandle) {
      setHandleError('Indica um nome de utilizador.');
      return;
    }
    updateProfile({
      name: cleanName,
      handle: `@${rawHandle}`,
      location: location.trim() || 'Aveiro',
      bio: bio.trim(),
      avatarUri,
      interests,
    });
    router.back();
  };

  return (
    <SafeAreaView style={styles.screen} edges={['top', 'bottom']}>
      <AppHeader variant="back" title="Editar perfil" hideProfile />

      <ScrollView
        contentContainerStyle={styles.content}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}>
        <View style={styles.avatarRow}>
          <View style={styles.avatarCircle}>
            {avatarSource ? (
              <Image source={avatarSource} style={styles.avatarImage} contentFit="cover" />
            ) : (
              <Text style={styles.avatarText}>{initials}</Text>
            )}
          </View>
          <View style={styles.avatarActions}>
            <Text style={styles.avatarTitle}>Foto de perfil</Text>
            <Button
              label="Alterar foto"
              variant="outline"
              size="sm"
              icon={<Camera size={15} color={COLORS.primary} />}
              onPress={() => setAvatarModalVisible(true)}
            />
          </View>
        </View>

        <TextInputField
          label="Nome"
          placeholder="João Martins"
          value={name}
          onChangeText={(text) => {
            setNameError('');
            setName(text);
          }}
          error={nameError}
        />

        <TextInputField
          label="Nome de utilizador"
          placeholder="@joaomartins"
          autoCapitalize="none"
          value={handle}
          onChangeText={(text) => {
            setHandleError('');
            setHandle(text);
          }}
          error={handleError}
        />

        <TextInputField
          label="Localidade"
          placeholder="Esgueira, Aveiro"
          value={location}
          onChangeText={setLocation}
        />

        <TextInputField
          label="Biografia"
          placeholder="Conta um pouco sobre como exploras Aveiro..."
          value={bio}
          onChangeText={setBio}
          multiline
        />

        <View style={styles.section}>
          <Text style={styles.sectionLabel}>Interesses</Text>
          <View style={styles.chipsWrap}>
            {INTEREST_OPTIONS.map((tag) => (
              <Chip
                key={tag}
                label={tag}
                active={interests.includes(tag)}
                showCheck
                onPress={() => toggleInterest(tag)}
              />
            ))}
          </View>
        </View>

        <Button label="Guardar alterações" size="lg" onPress={handleSave} />
      </ScrollView>

      <ModalDialog
        visible={avatarModalVisible}
        title="Foto de perfil"
        onClose={() => setAvatarModalVisible(false)}>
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
                setAvatarUri(MOCK_IMAGES[preset.key]);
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
        {avatarUri ? (
          <Button
            label="Remover foto"
            variant="outline"
            onPress={() => {
              setAvatarUri(undefined);
              setAvatarModalVisible(false);
            }}
          />
        ) : null}
      </ModalDialog>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: COLORS.background },
  content: { padding: SPACING.md, gap: SPACING.md, paddingBottom: SPACING.xl },
  section: { gap: 8 },
  sectionLabel: { fontFamily: FONTS.subheading, fontSize: 13, color: COLORS.text },
  chipsWrap: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  avatarRow: { flexDirection: 'row', alignItems: 'center', gap: 14 },
  avatarCircle: {
    width: 68,
    height: 68,
    borderRadius: RADIUS.pill,
    backgroundColor: COLORS.primary,
    alignItems: 'center',
    justifyContent: 'center',
    overflow: 'hidden',
  },
  avatarImage: { width: '100%', height: '100%' },
  avatarText: { fontFamily: FONTS.heading, fontSize: 24, color: COLORS.surface },
  avatarActions: { gap: 6, alignItems: 'flex-start' },
  avatarTitle: { fontFamily: FONTS.subheading, fontSize: 13, color: COLORS.text },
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
});
