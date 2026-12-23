import { useState } from 'react';
import { colors } from '@/theme/colors';

import {
  View,
  Text,
  StyleSheet,
  Pressable,
  ScrollView,
  KeyboardAvoidingView,
  Platform,
  Keyboard,
  Alert,
  ActivityIndicator,
} from 'react-native';

import { Ionicons } from '@expo/vector-icons';

import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import type { RootStackParamList } from '@/navigation/types';

import {
  useSession,
  useSessions,
} from '@/hooks/useSessions';

import { useBookings } from '@/hooks/useBookings';
import { useBookSession } from '@/hooks/useBookSession';
import { hasConflict } from '@/utils/hasConflict';

import FormField from '@/components/FormField';
import StatusView from '@/components/StatusView';

type Props = NativeStackScreenProps<
  RootStackParamList,
  'BookSession'
>;

type FormErrors = {
  studentId?: string;
  topic?: string;
};

export default function BookSessionScreen({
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
    sessions,
    loading: sessionsLoading,
    error: sessionsError,
    refresh: refreshSessions,
  } = useSessions();

  const {
    bookings,
    loading: bookingsLoading,
    error: bookingsError,
    refresh: refreshBookings,
  } = useBookings();

  const bookingMutation = useBookSession();

  const [studentId, setStudentId] = useState('');
  const [topic, setTopic] = useState('');
  const [errors, setErrors] = useState<FormErrors>({});

  const bookedSessionIds = new Set(
    bookings.map((booking) => booking.session_id)
  );

  const bookedSessions = sessions.filter(
    (item) => bookedSessionIds.has(item.id)
  );

  const conflictingSession = session
    ? hasConflict(session, bookedSessions)
    : null;

  const handleRefresh = () => {
    void refresh();
    void refreshSessions();
    void refreshBookings();
  };

  const handleSubmit = async () => {
    if (
      bookingMutation.isPending ||
      loading ||
      sessionsLoading ||
      bookingsLoading ||
      error ||
      sessionsError ||
      bookingsError
    ) {
      return;
    }

    const newErrors: FormErrors = {};

    if (!/^\d{10}$/.test(studentId)) {
      newErrors.studentId =
        'Student ID must be exactly 10 digits.';
    }

    if (topic.trim().length < 5) {
      newErrors.topic =
        'Topic must be at least 5 characters.';
    }

    setErrors(newErrors);

    if (Object.keys(newErrors).length > 0) {
      return;
    }

    if (!session) {
      return;
    }

    Keyboard.dismiss();

    try {
      await bookingMutation.mutateAsync({
        session_id: session.id,
        student_id: studentId.trim(),
        topic: topic.trim(),
      });

      Alert.alert(
        'Booking Successful',
        `Your booking for ${session.subject} has been confirmed.`,
        [
          {
            text: 'OK',
            onPress: () => navigation.goBack(),
          },
        ],
        { cancelable: false }
      );
    } catch (bookingError) {
      Alert.alert(
        'Booking Failed',
        bookingError instanceof Error
          ? bookingError.message
          : 'Unable to complete your booking. Please try again.'
      );
    }
  };

  if (loading || sessionsLoading || bookingsLoading) {
    return (
      <StatusView
        status="loading"
        title="Loading booking information..."
      />
    );
  }

  if (error || sessionsError || bookingsError) {
    return (
      <View style={styles.container}>
        <StatusView
          status="error"
          title="Unable to load booking information"
          message={
            error?.message ??
            sessionsError?.message ??
            bookingsError?.message
          }
          onRetry={handleRefresh}
        />

        <Pressable
          style={styles.cancelButton}
          accessibilityRole="button"
          onPress={() => navigation.goBack()}
        >
          <Text style={styles.cancelText}>
            Cancel
          </Text>
        </Pressable>
      </View>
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

  return (
    <KeyboardAvoidingView
      style={styles.container}
      behavior={
        Platform.OS === 'ios' ? 'padding' : undefined
      }
    >
      <ScrollView
        contentContainerStyle={styles.content}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
      >
        <Text style={styles.title}>
          Book a Session
        </Text>

        <View style={styles.sessionCard}>
          <View style={styles.sessionHeader}>
            <View style={styles.sessionHeading}>
              <Text style={styles.label}>
                Selected Session
              </Text>

              <Text style={styles.subject}>
                {session.subject}
              </Text>
            </View>

            <View style={styles.sessionIcon}>
              <Ionicons
                name="book-outline"
                size={27}
                color={colors.primaryDark}
              />
            </View>
          </View>

          <View style={styles.sessionDivider} />

          <View style={styles.infoRow}>
            <Ionicons
              name="person-outline"
              size={18}
              color={colors.accentSky}
            />

            <Text style={styles.description}>
              {session.tutor}
            </Text>
          </View>

          <View style={styles.infoRow}>
            <Ionicons
              name="calendar-outline"
              size={18}
              color={colors.accentSky}
            />

            <Text style={styles.description}>
              {session.day} | {session.start_time} - {session.end_time}
            </Text>
          </View>

          <View style={styles.infoRow}>
            <Ionicons
              name="location-outline"
              size={18}
              color={colors.accentSky}
            />

            <Text style={styles.description}>
              {session.room}
            </Text>
          </View>
        </View>

        {conflictingSession && (
          <View style={styles.conflictCard}>
            <View style={styles.conflictHeader}>
              <View style={styles.conflictIcon}>
                <Ionicons
                  name="warning-outline"
                  size={22}
                  color="#92400E"
                />
              </View>

              <Text style={styles.conflictTitle}>
                Schedule Conflict
              </Text>
            </View>

            <Text style={styles.conflictMessage}>
              This session overlaps with your booking
              for {conflictingSession.subject}.
            </Text>

            <View style={styles.conflictScheduleRow}>
              <Ionicons
                name="time-outline"
                size={17}
                color="#92400E"
              />

              <Text style={styles.conflictSchedule}>
                {conflictingSession.day} |{' '}
                {conflictingSession.start_time} -{' '}
                {conflictingSession.end_time}
              </Text>
            </View>

            <Text style={styles.conflictMessage}>
              You can still continue with your booking.
            </Text>
          </View>
        )}

        <View style={styles.formCard}>
          <View style={styles.formHeader}>
            <View style={styles.formIcon}>
              <Ionicons
                name="clipboard-outline"
                size={22}
                color={colors.primary}
              />
            </View>

            <Text style={styles.formTitle}>
              Booking Information
            </Text>
          </View>

          <FormField
            label="Student ID"
            placeholder="Enter your 10-digit student ID"
            value={studentId}
            onChangeText={setStudentId}
            keyboardType="numeric"
            maxLength={10}
            error={errors.studentId}
            accessibilityLabel="Student ID"
          />

          <FormField
            label="Topic"
            placeholder="What topic do you need help with?"
            value={topic}
            onChangeText={setTopic}
            multiline
            error={errors.topic}
            accessibilityLabel="Tutoring topic"
          />

          <Pressable
            style={({ pressed }) => [
              styles.button,
              conflictingSession && styles.conflictButton,
              pressed && styles.pressed,
              bookingMutation.isPending &&
                styles.disabledButton,
            ]}
            onPress={handleSubmit}
            disabled={bookingMutation.isPending}
            accessibilityRole="button"
            accessibilityLabel={
              conflictingSession
                ? 'Book anyway'
                : 'Confirm Booking'
            }
            accessibilityState={{
              disabled: bookingMutation.isPending,
              busy: bookingMutation.isPending,
            }}
          >
            {bookingMutation.isPending ? (
              <View style={styles.loadingRow}>
                <ActivityIndicator
                  size="small"
                  color={colors.white}
                />

                <Text style={styles.buttonText}>
                  Booking...
                </Text>
              </View>
            ) : (
              <>
                <Ionicons
                  name={
                    conflictingSession
                      ? 'warning-outline'
                      : 'checkmark-circle-outline'
                  }
                  size={21}
                  color={colors.white}
                />

                <Text style={styles.buttonText}>
                  {conflictingSession
                    ? 'Book anyway'
                    : 'Confirm Booking'}
                </Text>
              </>
            )}
          </Pressable>

          <Pressable
            style={[
              styles.cancelButton,
              bookingMutation.isPending &&
                styles.disabledButton,
            ]}
            onPress={() => navigation.goBack()}
            disabled={bookingMutation.isPending}
            accessibilityRole="button"
            accessibilityState={{
              disabled: bookingMutation.isPending,
            }}
          >
            <Text style={styles.cancelText}>
              Cancel
            </Text>
          </Pressable>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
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
    flexGrow: 1,
  },

  title: {
    fontSize: 26,
    fontWeight: '800',
    color: colors.primaryDark,
    letterSpacing: -0.5,
    marginBottom: 18,
  },

  sessionCard: {
    backgroundColor: colors.primaryDark,
    borderRadius: 12,
    padding: 18,
    marginBottom: 16,
  },

  sessionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 12,
  },

  sessionHeading: {
    flex: 1,
  },

  sessionIcon: {
    width: 50,
    height: 50,
    borderRadius: 10,
    backgroundColor: colors.accentSky,
    alignItems: 'center',
    justifyContent: 'center',
  },

  label: {
    fontSize: 12,
    fontWeight: '600',
    color: colors.primaryLight,
    marginBottom: 6,
  },

  subject: {
    fontSize: 23,
    fontWeight: '800',
    color: colors.white,
    lineHeight: 30,
    letterSpacing: -0.4,
  },

  sessionDivider: {
    height: 1,
    backgroundColor: '#FFFFFF30',
    marginVertical: 16,
  },

  infoRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    marginBottom: 9,
  },

  description: {
    flex: 1,
    fontSize: 13,
    fontWeight: '500',
    color: colors.primaryLight,
    lineHeight: 21,
  },

  conflictCard: {
    backgroundColor: '#FFFBEB',
    borderWidth: 1,
    borderColor: '#FCD34D',
    borderLeftWidth: 4,
    borderLeftColor: colors.warning,
    borderRadius: 10,
    padding: 14,
    marginBottom: 16,
  },

  conflictHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    marginBottom: 10,
  },

  conflictIcon: {
    width: 36,
    height: 36,
    borderRadius: 8,
    backgroundColor: '#FEF3C7',
    alignItems: 'center',
    justifyContent: 'center',
  },

  conflictTitle: {
    flex: 1,
    fontSize: 15,
    fontWeight: '800',
    color: '#92400E',
  },

  conflictMessage: {
    fontSize: 13,
    color: '#92400E',
    lineHeight: 21,
  },

  conflictScheduleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 7,
    backgroundColor: '#FEF3C7',
    borderRadius: 6,
    padding: 10,
    marginVertical: 10,
  },

  conflictSchedule: {
    flex: 1,
    fontSize: 13,
    fontWeight: '700',
    color: '#92400E',
    lineHeight: 19,
  },

  formCard: {
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 12,
    padding: 16,
  },

  formHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    paddingBottom: 16,
    marginBottom: 16,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },

  formIcon: {
    width: 40,
    height: 40,
    borderRadius: 8,
    backgroundColor: colors.primaryLight,
    alignItems: 'center',
    justifyContent: 'center',
  },

  formTitle: {
    flex: 1,
    fontSize: 18,
    fontWeight: '800',
    color: colors.primaryDark,
    lineHeight: 24,
  },

  button: {
    minHeight: 52,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    backgroundColor: colors.primary,
    padding: 14,
    borderRadius: 8,
    marginTop: 8,
  },

  conflictButton: {
    backgroundColor: '#B45309',
  },

  buttonText: {
    color: colors.white,
    fontSize: 15,
    fontWeight: '700',
    textAlign: 'center',
  },

  pressed: {
    opacity: 0.75,
  },

  disabledButton: {
    opacity: 0.6,
  },

  loadingRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 10,
  },

  cancelButton: {
    minHeight: 48,
    padding: 14,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 10,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 8,
    backgroundColor: colors.surface,
  },

  cancelText: {
    color: colors.primaryDark,
    fontSize: 14,
    fontWeight: '700',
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
    fontWeight: '800',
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