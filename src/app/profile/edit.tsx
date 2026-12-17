import { useRouter } from 'expo-router';
import { useState } from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { AppHeader } from '@/components/ui/AppHeader';
import { Button } from '@/components/ui/Button';
import { Chip } from '@/components/ui/Chip';
import { TextInputField } from '@/components/ui/TextInputField';
import { useAppStore } from '@/store/useAppStore';
import { COLORS, FONTS, SPACING } from '@/theme/tokens';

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

  const [name, setName] = useState(user?.name ?? '');
  const [handle, setHandle] = useState(user?.handle ?? '');
  const [location, setLocation] = useState(user?.location ?? '');
  const [bio, setBio] = useState(user?.bio ?? '');
  const [interests, setInterests] = useState<string[]>(user?.interests ?? []);
  const [nameError, setNameError] = useState('');
  const [handleError, setHandleError] = useState('');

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
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: COLORS.background },
  content: { padding: SPACING.md, gap: SPACING.md, paddingBottom: SPACING.xl },
  section: { gap: 8 },
  sectionLabel: { fontFamily: FONTS.subheading, fontSize: 13, color: COLORS.text },
  chipsWrap: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
});
