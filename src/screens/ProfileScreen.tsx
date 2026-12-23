import { useState } from 'react';
import { colors } from '@/theme/colors';

import {
  View,
  Text,
  StyleSheet,
  Pressable,
  Alert,
  ActivityIndicator,
  Image,
  ScrollView,
} from 'react-native';

import { Ionicons } from '@expo/vector-icons';

import { useAuth } from '@/context/AuthContext';
import { signOut } from '@/services/authApi';

import {
  pickProfilePhoto,
  takeProfilePhoto,
  saveProfilePhoto,
} from '@/services/device';

import { useProfileStore } from '@/store/useProfileStore';

export default function ProfileScreen() {
  const { session } = useAuth();

  const userId = session?.user.id;

  const [loggingOut, setLoggingOut] = useState(false);
  const [updatingPhoto, setUpdatingPhoto] = useState(false);

  const photoUri = useProfileStore((state) =>
    userId ? state.photos[userId] : undefined
  );

  const setPhoto = useProfileStore(
    (state) => state.setPhoto
  );

  const removePhoto = useProfileStore(
    (state) => state.removePhoto
  );

  const isBusy = loggingOut || updatingPhoto;

  const handlePhoto = async (
    source: 'gallery' | 'camera'
  ) => {
    if (!userId || isBusy) {
      return;
    }

    setUpdatingPhoto(true);

    try {
      const uri =
        source === 'gallery'
          ? await pickProfilePhoto()
          : await takeProfilePhoto();

      if (!uri) {
        return;
      }

      const savedUri = saveProfilePhoto(uri, userId);

      setPhoto(userId, savedUri);
    } catch (error) {
      Alert.alert(
        'Photo Update Failed',
        error instanceof Error
          ? error.message
          : 'Unable to update your profile photo.'
      );
    } finally {
      setUpdatingPhoto(false);
    }
  };

  const handleRemovePhoto = () => {
    if (!userId || isBusy) {
      return;
    }

    Alert.alert(
      'Remove Photo',
      'Are you sure you want to remove your profile photo?',
      [
        {
          text: 'Cancel',
          style: 'cancel',
        },
        {
          text: 'Remove',
          style: 'destructive',
          onPress: () => removePhoto(userId),
        },
      ]
    );
  };

  const handleLogout = () => {
    if (isBusy) {
      return;
    }

    Alert.alert(
      'Log out',
      'Are you sure you want to log out?',
      [
        {
          text: 'Cancel',
          style: 'cancel',
        },
        {
          text: 'Log out',
          style: 'destructive',
          onPress: async () => {
            setLoggingOut(true);

            try {
              await signOut();
            } catch (error) {
              Alert.alert(
                'Logout Failed',
                error instanceof Error
                  ? error.message
                  : 'Unable to log out. Please try again.'
              );
            } finally {
              setLoggingOut(false);
            }
          },
        },
      ]
    );
  };

  return (
    <ScrollView
      style={styles.container}
      contentContainerStyle={styles.content}
      showsVerticalScrollIndicator={false}
    >
      <View style={styles.profilePanel}>
        <View style={styles.profileRow}>
          <View style={styles.avatarFrame}>
            <View style={styles.avatar}>
              {photoUri ? (
                <Image
                  source={{ uri: photoUri }}
                  style={styles.avatarImage}
                  accessibilityLabel="Student profile photo"
                />
              ) : (
                <Ionicons
                  name="person"
                  size={38}
                  color={colors.primaryDark}
                />
              )}
            </View>
          </View>

          <View style={styles.profileInfo}>
            <Text style={styles.name}>
              Student
            </Text>

            <Text style={styles.subtitle}>
              TutorHub Student Account
            </Text>

            <View style={styles.accentLine} />
          </View>
        </View>
      </View>

      <View style={styles.photoCard}>
        <View style={styles.photoActions}>
          <Pressable
            style={({ pressed }) => [
              styles.photoButton,
              (pressed || isBusy) &&
                styles.disabledButton,
            ]}
            onPress={() => handlePhoto('gallery')}
            disabled={isBusy}
            accessibilityRole="button"
            accessibilityLabel="Choose profile photo from gallery"
          >
            <View style={styles.photoIcon}>
              <Ionicons
                name="image-outline"
                size={23}
                color={colors.primary}
              />
            </View>

            <Text style={styles.photoButtonText}>
              Choose Photo
            </Text>
          </Pressable>

          <Pressable
            style={({ pressed }) => [
              styles.photoButton,
              (pressed || isBusy) &&
                styles.disabledButton,
            ]}
            onPress={() => handlePhoto('camera')}
            disabled={isBusy}
            accessibilityRole="button"
            accessibilityLabel="Take profile photo using camera"
          >
            <View style={styles.photoIcon}>
              <Ionicons
                name="camera-outline"
                size={23}
                color={colors.primary}
              />
            </View>

            <Text style={styles.photoButtonText}>
              Take Photo
            </Text>
          </Pressable>
        </View>

        {updatingPhoto && (
          <View style={styles.photoLoading}>
            <ActivityIndicator
              size="small"
              color={colors.primary}
            />

            <Text style={styles.loadingText}>
              Updating photo...
            </Text>
          </View>
        )}

        {photoUri && (
          <Pressable
            style={({ pressed }) => [
              styles.removePhotoButton,
              (pressed || isBusy) &&
                styles.disabledButton,
            ]}
            onPress={handleRemovePhoto}
            disabled={isBusy}
            accessibilityRole="button"
            accessibilityLabel="Remove profile photo"
          >
            <Ionicons
              name="trash-outline"
              size={18}
              color={colors.error}
            />

            <Text style={styles.removePhotoText}>
              Remove Photo
            </Text>
          </Pressable>
        )}
      </View>

      <View style={styles.card}>
        <View style={styles.infoRow}>
          <View style={styles.infoIcon}>
            <Ionicons
              name="school-outline"
              size={23}
              color={colors.primary}
            />
          </View>

          <View style={styles.info}>
            <Text style={styles.label}>
              Role
            </Text>

            <Text style={styles.value}>
              Student
            </Text>
          </View>
        </View>

        <View style={styles.divider} />

        <View style={styles.infoRow}>
          <View style={styles.infoIcon}>
            <Ionicons
              name="mail-outline"
              size={23}
              color={colors.primary}
            />
          </View>

          <View style={styles.info}>
            <Text style={styles.label}>
              Email
            </Text>

            <Text style={styles.value}>
              {session?.user.email ?? 'Not signed in'}
            </Text>
          </View>
        </View>
      </View>

      <Pressable
        style={({ pressed }) => [
          styles.logoutButton,
          (pressed || isBusy) &&
            styles.disabledButton,
        ]}
        onPress={handleLogout}
        disabled={isBusy}
        accessibilityRole="button"
        accessibilityLabel="Log out"
      >
        {loggingOut ? (
          <ActivityIndicator
            size="small"
            color={colors.error}
          />
        ) : (
          <Ionicons
            name="log-out-outline"
            size={22}
            color={colors.error}
          />
        )}

        <Text style={styles.logoutText}>
          {loggingOut ? 'Logging out...' : 'Log out'}
        </Text>
      </Pressable>

      <View style={styles.footerContainer}>
        <Ionicons
          name="book-outline"
          size={19}
          color={colors.primary}
        />

        <Text style={styles.footer}>
          TutorHub | Learn together. Grow together.
        </Text>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
  },

  content: {
    padding: 16,
    paddingBottom: 32,
  },

  profilePanel: {
    backgroundColor: colors.primaryDark,
    borderRadius: 12,
    padding: 20,
    marginBottom: 16,
  },

  profileRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 16,
  },

  avatarFrame: {
    width: 88,
    height: 88,
    borderRadius: 44,
    borderWidth: 2,
    borderColor: colors.accentSky,
    padding: 4,
  },

  avatar: {
    flex: 1,
    borderRadius: 40,
    backgroundColor: colors.primaryLight,
    alignItems: 'center',
    justifyContent: 'center',
    overflow: 'hidden',
  },

  avatarImage: {
    width: '100%',
    height: '100%',
    resizeMode: 'cover',
  },

  profileInfo: {
    flex: 1,
  },

  name: {
    fontSize: 27,
    fontWeight: '800',
    color: colors.white,
    letterSpacing: -0.5,
  },

  subtitle: {
    fontSize: 13,
    fontWeight: '500',
    color: colors.primaryLight,
    marginTop: 6,
    lineHeight: 20,
  },

  accentLine: {
    width: 36,
    height: 3,
    borderRadius: 2,
    backgroundColor: colors.accentSky,
    marginTop: 14,
  },

  photoCard: {
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 12,
    padding: 14,
    marginBottom: 16,
  },

  photoActions: {
    flexDirection: 'row',
    gap: 12,
  },

  photoButton: {
    flex: 1,
    minHeight: 96,
    backgroundColor: colors.background,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 8,
    paddingVertical: 12,
    paddingHorizontal: 8,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 9,
  },

  photoIcon: {
    width: 40,
    height: 40,
    borderRadius: 8,
    backgroundColor: colors.primaryLight,
    alignItems: 'center',
    justifyContent: 'center',
  },

  photoButtonText: {
    fontSize: 13,
    fontWeight: '700',
    color: colors.primaryDark,
    textAlign: 'center',
  },

  photoLoading: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    marginTop: 14,
    padding: 10,
    backgroundColor: colors.primaryLight,
    borderRadius: 8,
  },

  loadingText: {
    flexShrink: 1,
    fontSize: 13,
    fontWeight: '500',
    color: colors.primaryDark,
  },

  removePhotoButton: {
    minHeight: 44,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 7,
    padding: 10,
    marginTop: 12,
    borderWidth: 1,
    borderColor: '#FECACA',
    borderRadius: 8,
    backgroundColor: '#FEF2F2',
  },

  removePhotoText: {
    fontSize: 13,
    fontWeight: '700',
    color: colors.error,
  },

  card: {
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 12,
    padding: 16,
    marginBottom: 16,
  },

  divider: {
    height: 1,
    backgroundColor: colors.border,
    marginVertical: 16,
  },

  infoRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },

  infoIcon: {
    width: 44,
    height: 44,
    borderRadius: 8,
    backgroundColor: colors.primaryLight,
    alignItems: 'center',
    justifyContent: 'center',
  },

  info: {
    flex: 1,
  },

  label: {
    fontSize: 12,
    fontWeight: '600',
    color: colors.textSecondary,
    marginBottom: 5,
  },

  value: {
    fontSize: 15,
    fontWeight: '600',
    color: colors.text,
    lineHeight: 22,
  },

  logoutButton: {
    minHeight: 52,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.error,
    borderRadius: 8,
    padding: 14,
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    gap: 9,
  },

  logoutText: {
    fontSize: 15,
    fontWeight: '700',
    color: colors.error,
  },

  disabledButton: {
    opacity: 0.6,
  },

  footerContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    backgroundColor: colors.accentLight,
    borderRadius: 10,
    padding: 14,
    marginTop: 24,
  },

  footer: {
    flexShrink: 1,
    fontSize: 12,
    fontWeight: '500',
    color: colors.primaryDark,
    textAlign: 'center',
    lineHeight: 19,
  },
});