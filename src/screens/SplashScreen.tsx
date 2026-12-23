import {
  View,
  Text,
  StyleSheet,
  ActivityIndicator,
} from 'react-native';

import { colors } from '@/theme/colors';
import { Ionicons } from '@expo/vector-icons';
import { StatusBar } from 'expo-status-bar';

export default function SplashScreen() {
  return (
    <View style={styles.container}>
      <StatusBar style="light" />

      <View style={styles.brandContainer}>
        <View style={styles.logo}>
          <Ionicons
            name="book-outline"
            size={48}
            color={colors.primaryDark}
          />
        </View>

        <Text style={styles.title}>
          TutorHub
        </Text>

        <Text style={styles.subtitle}>
          Learn together. Grow together.
        </Text>

        <View style={styles.accentLine} />
      </View>

      <View style={styles.loadingPanel}>
        <View style={styles.loadingRow}>
          <ActivityIndicator
            size="small"
            color={colors.white}
          />

          <Text style={styles.loadingText}>
            Loading your session...
          </Text>
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.primaryDark,
    paddingHorizontal: 28,
    paddingTop: 48,
    paddingBottom: 40,
  },

  brandContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'flex-start',
  },

  logo: {
    width: 88,
    height: 88,
    borderRadius: 12,
    backgroundColor: colors.accentSky,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 24,
  },

  title: {
    fontSize: 40,
    fontWeight: '800',
    color: colors.white,
    letterSpacing: -1,
  },

  subtitle: {
    fontSize: 15,
    fontWeight: '500',
    color: colors.primaryLight,
    marginTop: 10,
    lineHeight: 23,
  },

  accentLine: {
    width: 44,
    height: 4,
    borderRadius: 2,
    backgroundColor: colors.accentSky,
    marginTop: 22,
  },

  loadingPanel: {
    backgroundColor: colors.primary,
    borderWidth: 1,
    borderColor: colors.skyHighlight,
    borderRadius: 12,
    paddingHorizontal: 18,
    paddingVertical: 20,
  },

  loadingRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },

  loadingText: {
    flex: 1,
    fontSize: 14,
    fontWeight: '600',
    color: colors.white,
    lineHeight: 21,
  },
});