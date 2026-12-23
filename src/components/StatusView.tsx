import {
  ActivityIndicator,
  Pressable,
  StyleSheet,
  Text,
  View,
} from 'react-native';

import { colors } from '@/theme/colors';
import { Ionicons } from '@expo/vector-icons';

type StatusViewProps = {
  status: 'loading' | 'error' | 'empty';
  title: string;
  message?: string;
  onRetry?: () => void;
  retrying?: boolean;
};

export default function StatusView({
  status,
  title,
  message,
  onRetry,
  retrying = false,
}: StatusViewProps) {
  return (
    <View style={styles.container}>
      <View style={styles.card}>
        <View
          style={[
            styles.iconContainer,
            status === 'error' && styles.errorIconContainer,
          ]}
        >
          {status === 'loading' && (
            <ActivityIndicator
              size="large"
              color={colors.primary}
            />
          )}

          {status === 'error' && (
            <Ionicons
              name="alert-circle-outline"
              size={38}
              color={colors.error}
            />
          )}

          {status === 'empty' && (
            <Ionicons
              name="file-tray-outline"
              size={38}
              color={colors.primary}
            />
          )}
        </View>

        <Text style={styles.title}>
          {title}
        </Text>

        {message ? (
          <Text style={styles.message}>
            {message}
          </Text>
        ) : null}

        {status === 'error' && onRetry && (
          <Pressable
            style={({ pressed }) => [
              styles.retryButton,
              (pressed || retrying) &&
                styles.disabledButton,
            ]}
            onPress={onRetry}
            disabled={retrying}
            accessibilityRole="button"
            accessibilityLabel="Retry"
          >
            {retrying ? (
              <ActivityIndicator
                size="small"
                color={colors.white}
              />
            ) : (
              <Ionicons
                name="refresh-outline"
                size={20}
                color={colors.white}
              />
            )}

            <Text style={styles.retryText}>
              {retrying ? 'Retrying...' : 'Retry'}
            </Text>
          </Pressable>
        )}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 24,
    backgroundColor: colors.background,
  },

  card: {
    width: '100%',
    maxWidth: 400,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 12,
    paddingHorizontal: 24,
    paddingVertical: 32,
    alignItems: 'center',
  },

  iconContainer: {
    width: 76,
    height: 76,
    borderRadius: 12,
    backgroundColor: colors.primaryLight,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 18,
  },

  errorIconContainer: {
    backgroundColor: '#FEF2F2',
  },

  title: {
    fontSize: 19,
    fontWeight: '800',
    color: colors.primaryDark,
    textAlign: 'center',
    lineHeight: 26,
  },

  message: {
    fontSize: 14,
    color: colors.textSecondary,
    textAlign: 'center',
    marginTop: 10,
    lineHeight: 22,
  },

  retryButton: {
    minHeight: 48,
    minWidth: 140,
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    gap: 8,
    backgroundColor: colors.primary,
    paddingHorizontal: 24,
    paddingVertical: 12,
    borderRadius: 8,
    marginTop: 24,
  },

  retryText: {
    color: colors.white,
    fontSize: 15,
    fontWeight: '700',
  },

  disabledButton: {
    opacity: 0.6,
  },
});