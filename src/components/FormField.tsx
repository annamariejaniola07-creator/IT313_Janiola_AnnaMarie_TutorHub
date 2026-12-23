import {
  View,
  Text,
  TextInput,
  StyleSheet,
} from 'react-native';

import { Ionicons } from '@expo/vector-icons';
import type { TextInputProps } from 'react-native';
import { colors } from '@/theme/colors';

type Props = TextInputProps & {
  label: string;
  error?: string;
};

export default function FormField({
  label,
  error,
  style,
  ...inputProps
}: Props) {
  return (
    <View style={styles.container}>
      <Text style={styles.label}>
        {label}
      </Text>

      <TextInput
        {...inputProps}
        placeholderTextColor={colors.textSecondary}
        selectionColor={colors.primary}
        style={[
          styles.input,
          inputProps.multiline && styles.multiline,
          !!error && styles.inputError,
          style,
        ]}
      />

      {!!error && (
        <View style={styles.errorContainer}>
          <Ionicons
            name="alert-circle-outline"
            size={17}
            color={colors.error}
          />

          <Text style={styles.errorText}>
            {error}
          </Text>
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    marginBottom: 18,
  },

  label: {
    fontSize: 14,
    fontWeight: '700',
    color: colors.primaryDark,
    marginBottom: 8,
  },

  input: {
    minHeight: 50,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 8,
    paddingHorizontal: 14,
    paddingVertical: 12,
    fontSize: 15,
    color: colors.text,
  },

  multiline: {
    minHeight: 110,
    textAlignVertical: 'top',
    paddingTop: 14,
  },

  inputError: {
    borderColor: colors.error,
    backgroundColor: '#FEF2F2',
  },

  errorContainer: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 6,
    marginTop: 8,
  },

  errorText: {
    flex: 1,
    color: colors.error,
    fontSize: 12,
    fontWeight: '500',
    lineHeight: 18,
  },
});