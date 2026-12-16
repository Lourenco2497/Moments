import { Eye, EyeOff } from 'lucide-react-native';
import { ReactNode, useState } from 'react';
import { Pressable, StyleSheet, Text, TextInput, TextInputProps, View } from 'react-native';
import { COLORS, FONTS, RADIUS } from '@/theme/tokens';

interface TextInputFieldProps extends TextInputProps {
  label?: string;
  leadingIcon?: ReactNode;
  error?: string;
  helper?: string;
  isPassword?: boolean;
}

export function TextInputField({
  label,
  leadingIcon,
  error,
  helper,
  isPassword = false,
  multiline,
  style,
  ...rest
}: TextInputFieldProps) {
  const [hidden, setHidden] = useState(isPassword);

  return (
    <View style={styles.wrapper}>
      {label ? <Text style={styles.label}>{label}</Text> : null}
      <View
        style={[
          styles.inputBox,
          multiline && styles.multilineBox,
          error ? styles.errorBox : null,
        ]}>
        {leadingIcon ? <View style={styles.icon}>{leadingIcon}</View> : null}
        <TextInput
          {...rest}
          multiline={multiline}
          secureTextEntry={isPassword ? hidden : rest.secureTextEntry}
          placeholderTextColor={COLORS.textMuted}
          style={[styles.input, multiline && styles.multilineInput, style]}
        />
        {isPassword ? (
          <Pressable
            onPress={() => setHidden((prev) => !prev)}
            style={styles.eyeBtn}
            accessibilityLabel={hidden ? 'Mostrar palavra-passe' : 'Ocultar palavra-passe'}>
            {hidden ? (
              <Eye size={18} color={COLORS.textMuted} />
            ) : (
              <EyeOff size={18} color={COLORS.textMuted} />
            )}
          </Pressable>
        ) : null}
      </View>
      {error ? <Text style={styles.errorText}>{error}</Text> : null}
      {!error && helper ? <Text style={styles.helperText}>{helper}</Text> : null}
    </View>
  );
}

const styles = StyleSheet.create({
  wrapper: {
    gap: 6,
  },
  label: {
    fontFamily: FONTS.subheading,
    fontSize: 13,
    color: COLORS.text,
  },
  inputBox: {
    minHeight: 48,
    borderRadius: RADIUS.md,
    borderCurve: 'continuous',
    borderWidth: 1,
    borderColor: COLORS.border,
    backgroundColor: COLORS.surface,
    paddingHorizontal: 14,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  multilineBox: {
    alignItems: 'flex-start',
    paddingVertical: 12,
    minHeight: 88,
  },
  errorBox: {
    borderColor: COLORS.danger,
  },
  icon: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  input: {
    flex: 1,
    fontFamily: FONTS.body,
    fontSize: 14,
    color: COLORS.text,
    paddingVertical: 10,
  },
  multilineInput: {
    paddingVertical: 0,
    textAlignVertical: 'top',
  },
  eyeBtn: {
    padding: 4,
  },
  errorText: {
    fontFamily: FONTS.subheading,
    fontSize: 12,
    color: COLORS.danger,
  },
  helperText: {
    fontFamily: FONTS.regular,
    fontSize: 12,
    color: COLORS.textMuted,
  },
});
