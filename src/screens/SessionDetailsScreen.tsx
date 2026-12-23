import { useLayoutEffect, useState } from 'react';
import { colors } from '@/theme/colors';

import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  Pressable,
  Alert,
  ActivityIndicator,
} from 'react-native';

import { Ionicons } from '@expo/vector-icons';

import type { NativeStackScreenProps } from '@react-navigation/native-stack';

import AsyncStorage from '@react-native-async-storage/async-storage';

import type { RootStackParamList } from '@/navigation/types';
import { useSession } from '@/hooks/useSessions';
import { useBookings } from '@/hooks/useBookings';

import {
  useCancelBooking,
  useCheckInBooking,
} from '@/hooks/useBookSession';

import {
  getCurrentLocation,
  scheduleSessionReminder,
  cancelSessionReminder,
} from '@/services/device';

import { distanceM } from '@/utils/distance';

import StatusView from '@/components/StatusView';

import type {
  Booking,
  TutorSession,
} from '@/types/tutoring';

type Props = NativeStackScreenProps<
  RootStackParamList,
  'SessionDetails'
>;

const CHECK_IN_RADIUS = 200;
const REMINDER_MINUTES = 15;

function getReminderKey(booking: Booking): string {
  return `tutorhub-reminder-${booking.user_id}-${booking.id}`;
}

function getReminderDate(session: TutorSession): Date {
  const days = [
    'Sun',
    'Mon',
    'Tue',
    'Wed',
    'Thu',
    'Fri',
    'Sat',
  ];

  const targetDay = days.indexOf(session.day);

  const [hours, minutes] = session.start_time
    .split(':')
    .map(Number);

  if (
    targetDay < 0 ||
    !Number.isInteger(hours) ||
    !Number.isInteger(minutes) ||
    hours < 0 ||
    hours > 23 ||
    minutes < 0 ||
    minutes > 59
  ) {
    throw new Error('Invalid session schedule.');
  }

  const now = new Date();
  const sessionDate = new Date(now);

  const daysUntil =
    (targetDay - now.getDay() + 7) % 7;

  sessionDate.setDate(now.getDate() + daysUntil);

  sessionDate.setHours(hours, minutes, 0, 0);

  if (sessionDate.getTime() <= now.getTime()) {
    sessionDate.setDate(sessionDate.getDate() + 7);
  }

  const reminderDate = new Date(
    sessionDate.getTime() -
      REMINDER_MINUTES * 60 * 1000
  );

  if (reminderDate.getTime() <= now.getTime()) {
    throw new Error(
      'This session starts in less than 15 minutes.'
    );
  }

  return reminderDate;
}

async function removeBookingReminder(
  booking: Booking
): Promise<void> {
  const key = getReminderKey(booking);

  const notificationId = await AsyncStorage.getItem(key);

  if (notificationId) {
    await cancelSessionReminder(notificationId);
    await AsyncStorage.removeItem(key);
  }
}

export default function SessionDetailsScreen({
  route,
  navigation,
}: Props) {
  const { sessionId } = route.params;

  const {
    session,
    loading,
    error,
    refresh,
  } = useSession(sessionId);

  const {
    bookings,
    loading: bookingsLoading,
    error: bookingsError,
    refresh: refreshBookings,
  } = useBookings();

  const cancelMutation = useCancelBooking();
  const checkInMutation = useCheckInBooking();

  const [checkingIn, setCheckingIn] = useState(false);
  const [reminding, setReminding] = useState(false);

  const booking = bookings.find(
    (item) => item.session_id === sessionId
  );

  const isBusy =
    checkingIn ||
    reminding ||
    cancelMutation.isPending ||
    checkInMutation.isPending;

  useLayoutEffect(() => {
    navigation.setOptions({
      title: session?.subject ?? 'Session Details',
    });
  }, [navigation, session]);

  const handleRefresh = () => {
    void refresh();
    void refreshBookings();
  };

  const handleCheckIn = async () => {
    if (!booking || !session || isBusy || booking.checked_in) {
      return;
    }

    setCheckingIn(true);

    try {
      const location = await getCurrentLocation();

      if (
        location.accuracy === null ||
        location.accuracy > 100
      ) {
        Alert.alert(
          'Location Accuracy Too Low',
          'Please enable precise location and try again in an open area.'
        );
        return;
      }

      const distance = distanceM(
        location.latitude,
        location.longitude,
        session.lat,
        session.lng
      );

      if (!Number.isFinite(distance)) {
        throw new Error(
          'Unable to calculate your distance from the tutoring room.'
        );
      }

      if (distance > CHECK_IN_RADIUS) {
        Alert.alert(
          'Check-in Denied',
          `You are approximately ${Math.ceil(distance)} meters away from the tutoring room. You must be within 200 meters to check in.`
        );
        return;
      }

      await checkInMutation.mutateAsync(booking.id);

      Alert.alert(
        'Check-in Successful',
        `You have successfully checked in for ${session.subject}. Your estimated distance is ${Math.round(distance)} meters.`
      );
    } catch (checkInError) {
      Alert.alert(
        'Check-in Failed',
        checkInError instanceof Error
          ? checkInError.message
          : 'Unable to check in. Please try again.'
      );
    } finally {
      setCheckingIn(false);
    }
  };

  const createReminder = async (
    isTest: boolean
  ) => {
    if (!booking || !session) {
      return;
    }

    setReminding(true);

    try {
      const reminderDate = isTest
        ? new Date(Date.now() + 10000)
        : getReminderDate(session);

      const notificationId =
        await scheduleSessionReminder(
          session.subject,
          session.room,
          reminderDate
        );

      const key = getReminderKey(booking);

      try {
        await removeBookingReminder(booking);

        await AsyncStorage.setItem(
          key,
          notificationId
        );
      } catch (storageError) {
        await cancelSessionReminder(notificationId);
        throw storageError;
      }

      Alert.alert(
        'Reminder Set',
        isTest
          ? 'Your test notification will appear in approximately 10 seconds.'
          : `You will receive a reminder for ${session.subject} on ${reminderDate.toLocaleString()}.`
      );
    } catch (reminderError) {
      Alert.alert(
        'Reminder Failed',
        reminderError instanceof Error
          ? reminderError.message
          : 'Unable to schedule your reminder.'
      );
    } finally {
      setReminding(false);
    }
  };

  const handleReminder = async () => {
    if (!booking || !session || isBusy || booking.checked_in) {
      return;
    }

    try {
      const existingReminder = await AsyncStorage.getItem(
        getReminderKey(booking)
      );

      if (existingReminder) {
        await removeBookingReminder(booking);

        Alert.alert(
          'Reminder Cancelled',
          `Your reminder for ${session.subject} has been cancelled.`
        );

        return;
      }

      Alert.alert(
        'Set Reminder',
        `Choose a reminder for ${session.subject}.`,
        [
          {
            text: 'Cancel',
            style: 'cancel',
          },
          {
            text: 'Test (10 seconds)',
            onPress: () => {
              void createReminder(true);
            },
          },
          {
            text: 'Before Session',
            onPress: () => {
              void createReminder(false);
            },
          },
        ]
      );
    } catch (reminderError) {
      Alert.alert(
        'Reminder Failed',
        reminderError instanceof Error
          ? reminderError.message
          : 'Unable to manage your reminder.'
      );
    }
  };

  const handleCancel = () => {
    if (!booking || isBusy) {
      return;
    }

    Alert.alert(
      'Cancel Booking',
      `Are you sure you want to cancel your booking for ${
        session?.subject ?? 'this session'
      }?`,
      [
        {
          text: 'Keep Booking',
          style: 'cancel',
        },
        {
          text: 'Cancel Booking',
          style: 'destructive',
          onPress: async () => {
            try {
              await cancelMutation.mutateAsync(booking.id);

              try {
                await removeBookingReminder(booking);
              } catch {
                Alert.alert(
                  'Booking Cancelled',
                  'Your booking was cancelled, but the scheduled reminder could not be removed.'
                );
                return;
              }

              Alert.alert(
                'Booking Cancelled',
                'Your booking has been successfully cancelled.'
              );

              void refreshBookings();
            } catch (cancelError) {
              Alert.alert(
                'Cancellation Failed',
                cancelError instanceof Error
                  ? cancelError.message
                  : 'Unable to cancel your booking. Please try again.'
              );
            }
          },
        },
      ]
    );
  };

  if (loading || bookingsLoading) {
    return (
      <StatusView
        status="loading"
        title="Loading session details..."
      />
    );
  }

  if (error || bookingsError) {
    return (
      <StatusView
        status="error"
        title="Unable to load session"
        message={
          error?.message ??
          bookingsError?.message
        }
        onRetry={handleRefresh}
      />
    );
  }

  if (!session) {
    return (
      <View style={styles.statusContainer}>
        <View style={styles.statusIcon}>
          <Ionicons
            name="alert-circle-outline"
            size={36}
            color={colors.error}
          />
        </View>

        <Text style={styles.errorTitle}>
          Session not found.
        </Text>

        <Pressable
          style={styles.retryButton}
          accessibilityRole="button"
          onPress={() => navigation.goBack()}
        >
          <Text style={styles.buttonText}>
            Go Back
          </Text>
        </Pressable>
      </View>
    );
  }

  const isBooked = !!booking;

  return (
    <ScrollView
      style={styles.container}
      contentContainerStyle={styles.content}
      showsVerticalScrollIndicator={false}
    >
      <View style={styles.subjectPanel}>
        <View style={styles.subjectRow}>
          <View style={styles.subjectContent}>
            <View style={styles.categoryRow}>
              <View
                style={[
                  styles.categoryDot,
                  { backgroundColor: session.color },
                ]}
              />

              <Text style={styles.category}>
                {session.category}
              </Text>
            </View>

            <Text style={styles.title}>
              {session.subject}
            </Text>
          </View>

          <View style={styles.avatar}>
            <Text style={styles.avatarText}>
              {session.subject.charAt(0)}
            </Text>
          </View>
        </View>

        {isBooked && (
          <View style={styles.bookedBadge}>
            <Ionicons
              name="checkmark-circle-outline"
              size={16}
              color="#166534"
            />

            <Text style={styles.bookedBadgeText}>
              {booking.checked_in ? 'Checked In' : 'Booked'}
            </Text>
          </View>
        )}

        <View style={styles.accentLine} />
      </View>

      <View style={styles.card}>
        <View style={styles.infoRow}>
          <View style={styles.infoIcon}>
            <Ionicons
              name="person-outline"
              size={21}
              color={colors.primary}
            />
          </View>

          <View style={styles.infoContent}>
            <Text style={styles.label}>Tutor</Text>

            <Text style={styles.value}>
              {session.tutor}
            </Text>
          </View>
        </View>

        <View style={styles.divider} />

        <View style={styles.infoRow}>
          <View style={styles.infoIcon}>
            <Ionicons
              name="calendar-outline"
              size={21}
              color={colors.primary}
            />
          </View>

          <View style={styles.infoContent}>
            <Text style={styles.label}>Schedule</Text>

            <Text style={styles.value}>
              {session.day} | {session.start_time} - {session.end_time}
            </Text>
          </View>
        </View>

        <View style={styles.divider} />

        <View style={styles.infoRow}>
          <View style={styles.infoIcon}>
            <Ionicons
              name="location-outline"
              size={21}
              color={colors.primary}
            />
          </View>

          <View style={styles.infoContent}>
            <Text style={styles.label}>Location</Text>

            <Text style={styles.value}>
              {session.room}
            </Text>
          </View>
        </View>

        <View style={styles.divider} />

        <View style={styles.infoRow}>
          <View style={styles.infoIcon}>
            <Ionicons
              name="people-outline"
              size={21}
              color={colors.primary}
            />
          </View>

          <View style={styles.infoContent}>
            <Text style={styles.label}>
              Available Seats
            </Text>

            <Text style={styles.seats}>
              {session.seats} seats available
            </Text>
          </View>
        </View>
      </View>

      <View style={styles.descriptionCard}>
        <View style={styles.descriptionHeader}>
          <Ionicons
            name="document-text-outline"
            size={21}
            color={colors.primary}
          />

          <Text style={styles.descriptionTitle}>
            About this session
          </Text>
        </View>

        <Text style={styles.description}>
          {session.description}
        </Text>
      </View>

      {!isBooked ? (
        <Pressable
          style={({ pressed }) => [
            styles.button,
            pressed && styles.pressed,
          ]}
          onPress={() =>
            navigation.navigate('BookSession', {
              sessionId: session.id,
            })
          }
          accessibilityRole="button"
        >
          <Ionicons
            name="calendar-outline"
            size={21}
            color={colors.white}
          />

          <Text style={styles.buttonText}>
            Book Session
          </Text>
        </Pressable>
      ) : (
        <View style={styles.actionsContainer}>
          <View style={styles.actionRow}>
            <Pressable
              style={({ pressed }) => [
                styles.checkInButton,
                (pressed || isBusy || booking.checked_in) &&
                  styles.disabledButton,
              ]}
              onPress={handleCheckIn}
              disabled={isBusy || booking.checked_in}
              accessibilityRole="button"
            >
              {checkingIn ? (
                <ActivityIndicator
                  size="small"
                  color={colors.white}
                />
              ) : (
                <>
                  <Ionicons
                    name={
                      booking.checked_in
                        ? 'checkmark-circle-outline'
                        : 'location-outline'
                    }
                    size={20}
                    color={colors.white}
                  />

                  <Text style={styles.buttonText}>
                    {booking.checked_in
                      ? 'Already Checked In'
                      : 'Check In'}
                  </Text>
                </>
              )}
            </Pressable>

            {!booking.checked_in && (
              <Pressable
                style={({ pressed }) => [
                  styles.reminderButton,
                  (pressed || isBusy) &&
                    styles.disabledButton,
                ]}
                onPress={handleReminder}
                disabled={isBusy}
                accessibilityRole="button"
              >
                {reminding ? (
                  <ActivityIndicator
                    size="small"
                    color={colors.primary}
                  />
                ) : (
                  <>
                    <Ionicons
                      name="notifications-outline"
                      size={20}
                      color={colors.primary}
                    />

                    <Text style={styles.reminderText}>
                      Remind Me
                    </Text>
                  </>
                )}
              </Pressable>
            )}
          </View>

          <Pressable
            style={({ pressed }) => [
              styles.cancelButton,
              (pressed || isBusy) &&
                styles.disabledButton,
            ]}
            onPress={handleCancel}
            disabled={isBusy}
            accessibilityRole="button"
          >
            {cancelMutation.isPending ? (
              <ActivityIndicator
                size="small"
                color={colors.error}
              />
            ) : (
              <>
                <Ionicons
                  name="close-circle-outline"
                  size={21}
                  color={colors.error}
                />

                <Text style={styles.cancelText}>
                  Cancel Booking
                </Text>
              </>
            )}
          </Pressable>
        </View>
      )}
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

  subjectPanel: {
    backgroundColor: colors.primaryDark,
    borderRadius: 12,
    padding: 20,
    marginBottom: 16,
  },

  subjectRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 16,
  },

  subjectContent: {
    flex: 1,
  },

  categoryRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 7,
    marginBottom: 8,
  },

  categoryDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    borderWidth: 1,
    borderColor: colors.primaryLight,
  },

  category: {
    flex: 1,
    fontSize: 13,
    fontWeight: '600',
    color: colors.primaryLight,
  },

  title: {
    fontSize: 26,
    fontWeight: '800',
    color: colors.white,
    lineHeight: 33,
    letterSpacing: -0.5,
  },

  avatar: {
    width: 58,
    height: 58,
    borderRadius: 12,
    backgroundColor: colors.accentSky,
    alignItems: 'center',
    justifyContent: 'center',
  },

  avatarText: {
    color: colors.primaryDark,
    fontSize: 28,
    fontWeight: '800',
  },

  bookedBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    alignSelf: 'flex-start',
    gap: 5,
    backgroundColor: '#DCFCE7',
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 6,
    marginTop: 14,
  },

  bookedBadgeText: {
    fontSize: 12,
    fontWeight: '700',
    color: '#166534',
  },

  accentLine: {
    width: 36,
    height: 3,
    borderRadius: 2,
    backgroundColor: colors.accentSky,
    marginTop: 18,
  },

  card: {
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 12,
    padding: 16,
    marginBottom: 16,
  },

  infoRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },

  infoIcon: {
    width: 42,
    height: 42,
    borderRadius: 8,
    backgroundColor: colors.primaryLight,
    alignItems: 'center',
    justifyContent: 'center',
  },

  infoContent: {
    flex: 1,
  },

  label: {
    fontSize: 12,
    fontWeight: '600',
    color: colors.textSecondary,
    marginBottom: 4,
  },

  value: {
    fontSize: 15,
    fontWeight: '600',
    color: colors.text,
    lineHeight: 22,
  },

  divider: {
    height: 1,
    backgroundColor: colors.border,
    marginVertical: 14,
  },

  seats: {
    fontSize: 15,
    fontWeight: '700',
    color: '#166534',
    lineHeight: 22,
  },

  descriptionCard: {
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 12,
    padding: 16,
  },

  descriptionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginBottom: 12,
  },

  descriptionTitle: {
    flex: 1,
    fontSize: 15,
    fontWeight: '700',
    color: colors.primaryDark,
  },

  description: {
    fontSize: 14,
    lineHeight: 23,
    color: colors.textSecondary,
  },

  button: {
    minHeight: 52,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 9,
    backgroundColor: colors.primary,
    borderRadius: 8,
    padding: 14,
    marginTop: 20,
  },

  buttonText: {
    color: colors.white,
    fontSize: 14,
    fontWeight: '700',
    textAlign: 'center',
    flexShrink: 1,
  },

  actionsContainer: {
    marginTop: 20,
    gap: 12,
  },

  actionRow: {
    flexDirection: 'row',
    alignItems: 'stretch',
    gap: 10,
  },

  checkInButton: {
    flex: 1,
    minHeight: 52,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 7,
    backgroundColor: '#15803D',
    borderRadius: 8,
    paddingHorizontal: 10,
    paddingVertical: 14,
  },

  reminderButton: {
    flex: 1,
    minHeight: 52,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 7,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.primary,
    borderRadius: 8,
    paddingHorizontal: 10,
    paddingVertical: 14,
  },

  reminderText: {
    flexShrink: 1,
    color: colors.primary,
    fontSize: 14,
    fontWeight: '700',
    textAlign: 'center',
  },

  cancelButton: {
    minHeight: 50,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    borderWidth: 1,
    borderColor: colors.error,
    backgroundColor: colors.surface,
    borderRadius: 8,
    padding: 14,
  },

  cancelText: {
    color: colors.error,
    fontSize: 14,
    fontWeight: '700',
  },

  disabledButton: {
    opacity: 0.6,
  },

  pressed: {
    opacity: 0.75,
  },

  statusContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: colors.background,
    padding: 24,
  },

  statusIcon: {
    width: 72,
    height: 72,
    borderRadius: 16,
    backgroundColor: '#FEF2F2',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 16,
  },

  errorTitle: {
    fontSize: 20,
    fontWeight: '700',
    color: colors.text,
    textAlign: 'center',
  },

  retryButton: {
    backgroundColor: colors.primary,
    paddingHorizontal: 28,
    paddingVertical: 14,
    borderRadius: 8,
    marginTop: 20,
  },
});