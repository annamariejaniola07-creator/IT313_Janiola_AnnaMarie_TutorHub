import { colors } from '@/theme/colors';

import {
  View,
  Text,
  StyleSheet,
  SectionList,
  Pressable,
} from 'react-native';

import { Ionicons } from '@expo/vector-icons';

import { useNavigation } from '@react-navigation/native';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';

import type { RootStackParamList } from '@/navigation/types';

import { useBookings } from '@/hooks/useBookings';
import { useSessions } from '@/hooks/useSessions';

import StatusView from '@/components/StatusView';

import type { Booking } from '@/types/tutoring';

type NavigationProp =
  NativeStackNavigationProp<RootStackParamList>;

type BookingSection = {
  title: string;
  data: Booking[];
};

export default function MyBookingsScreen() {
  const navigation = useNavigation<NavigationProp>();

  const {
    bookings,
    loading,
    error,
    refreshing,
    refresh,
  } = useBookings();

  const {
    sessions,
    loading: sessionsLoading,
    error: sessionsError,
    refreshing: sessionsRefreshing,
    refresh: refreshSessions,
  } = useSessions();

  const handleRefresh = () => {
    void refresh();
    void refreshSessions();
  };

  if (loading || sessionsLoading) {
    return (
      <StatusView
        status="loading"
        title="Loading your bookings..."
      />
    );
  }

  if (error || sessionsError) {
    return (
      <StatusView
        status="error"
        title="Unable to load bookings"
        message={
          error?.message ??
          sessionsError?.message
        }
        onRetry={handleRefresh}
      />
    );
  }

  const groupedBookings = new Map<string, Booking[]>();

  bookings.forEach((booking) => {
    const session = sessions.find(
      (entry) => entry.id === booking.session_id
    );

    const day = session?.day ?? 'Schedule unavailable';

    const existing = groupedBookings.get(day) ?? [];

    groupedBookings.set(day, [...existing, booking]);
  });

  const sections: BookingSection[] = Array.from(
    groupedBookings.entries()
  ).map(([title, data]) => ({
    title,
    data,
  }));

  const renderBooking = ({
    item,
  }: {
    item: Booking;
  }) => {
    const session = sessions.find(
      (entry) => entry.id === item.session_id
    );

    return (
      <View style={styles.timelineRow}>
        <View style={styles.timelineTrack}>
          <View
            style={[
              styles.timelineDot,
              item.checked_in &&
                styles.checkedInDot,
            ]}
          />

          <View style={styles.timelineLine} />
        </View>

        <Pressable
          style={({ pressed }) => [
            styles.bookingCard,
            pressed && styles.pressedCard,
          ]}
          onPress={() =>
            navigation.navigate('SessionDetails', {
              sessionId: item.session_id,
            })
          }
          accessibilityRole="button"
          accessibilityLabel={`View booking details for ${
            session?.subject ?? 'tutoring session'
          }`}
        >
          <View style={styles.cardHeader}>
            <View style={styles.sessionIcon}>
              <Ionicons
                name="book-outline"
                size={23}
                color={colors.primary}
              />
            </View>

            <View style={styles.sessionInfo}>
              <Text style={styles.subject}>
                {session?.subject ?? 'Tutoring Session'}
              </Text>

              <View style={styles.categoryRow}>
                <View
                  style={[
                    styles.categoryDot,
                    {
                      backgroundColor:
                        session?.color ??
                        colors.primaryDark,
                    },
                  ]}
                />

                <Text style={styles.category}>
                  {session?.category ?? 'Session'}
                </Text>
              </View>
            </View>
          </View>

          <View style={styles.badgeRow}>
            <View
              style={[
                styles.badge,
                item.checked_in &&
                  styles.checkedInBadge,
              ]}
            >
              <Ionicons
                name={
                  item.checked_in
                    ? 'checkmark-circle-outline'
                    : 'calendar-outline'
                }
                size={14}
                color={
                  item.checked_in
                    ? '#166534'
                    : colors.primaryDark
                }
              />

              <Text
                style={[
                  styles.badgeText,
                  item.checked_in &&
                    styles.checkedInBadgeText,
                ]}
              >
                {item.checked_in
                  ? 'Checked In'
                  : 'Booked'}
              </Text>
            </View>
          </View>

          <View style={styles.divider} />

          <View style={styles.infoRow}>
            <View style={styles.infoIcon}>
              <Ionicons
                name="person-outline"
                size={17}
                color={colors.primary}
              />
            </View>

            <Text style={styles.infoText}>
              {session?.tutor ?? 'Tutor unavailable'}
            </Text>
          </View>

          <View style={styles.infoRow}>
            <View style={styles.infoIcon}>
              <Ionicons
                name="time-outline"
                size={17}
                color={colors.primary}
              />
            </View>

            <Text style={styles.infoText}>
              {session
                ? `${session.day} | ${session.start_time} - ${session.end_time}`
                : 'Schedule unavailable'}
            </Text>
          </View>

          <View style={styles.infoRow}>
            <View style={styles.infoIcon}>
              <Ionicons
                name="location-outline"
                size={17}
                color={colors.primary}
              />
            </View>

            <Text style={styles.infoText}>
              {session?.room ?? 'Room unavailable'}
            </Text>
          </View>

          <View style={styles.infoRow}>
            <View style={styles.infoIcon}>
              <Ionicons
                name="card-outline"
                size={17}
                color={colors.primary}
              />
            </View>

            <Text style={styles.infoText}>
              Student ID: {item.student_id}
            </Text>
          </View>

          <View style={styles.topicContainer}>
            <Text style={styles.topicLabel}>
              Tutoring Topic
            </Text>

            <Text style={styles.topicText}>
              {item.topic}
            </Text>
          </View>

          {item.checked_in && (
            <View style={styles.checkedInContainer}>
              <Ionicons
                name="checkmark-circle"
                size={20}
                color={colors.success}
              />

              <Text style={styles.checkedInText}>
                Successfully Checked In
              </Text>
            </View>
          )}

          <View style={styles.viewDetailsContainer}>
            <Text style={styles.viewDetailsText}>
              View Session Details
            </Text>

            <View style={styles.arrowIcon}>
              <Ionicons
                name="chevron-forward"
                size={18}
                color={colors.primary}
              />
            </View>
          </View>
        </Pressable>
      </View>
    );
  };

  return (
    <SectionList<Booking, BookingSection>
      style={styles.list}
      contentContainerStyle={[
        styles.listContent,
        bookings.length === 0 &&
          styles.emptyListContent,
      ]}
      sections={sections}
      keyExtractor={(item) => item.id.toString()}
      renderItem={renderBooking}
      stickySectionHeadersEnabled={false}
      renderSectionHeader={({ section }) => (
        <View style={styles.dayHeader}>
          <View style={styles.dayIcon}>
            <Ionicons
              name="calendar-outline"
              size={17}
              color={colors.primary}
            />
          </View>

          <Text style={styles.dayTitle}>
            {section.title}
          </Text>

          <View style={styles.dayDivider} />
        </View>
      )}
      refreshing={
        refreshing || sessionsRefreshing
      }
      onRefresh={handleRefresh}
      showsVerticalScrollIndicator={false}
      ListHeaderComponent={
        bookings.length > 0 ? (
          <View style={styles.header}>
            <View style={styles.headerRow}>
              <View style={styles.headerContent}>
                <Text style={styles.headerTitle}>
                  My Bookings
                </Text>

                <Text style={styles.headerSubtitle}>
                  {bookings.length}{' '}
                  {bookings.length === 1
                    ? 'booked session'
                    : 'booked sessions'}
                </Text>
              </View>

              <View style={styles.headerIcon}>
                <Ionicons
                  name="calendar-outline"
                  size={28}
                  color={colors.primaryDark}
                />
              </View>
            </View>

            <View style={styles.accentLine} />
          </View>
        ) : undefined
      }
      ListEmptyComponent={
        <View style={styles.container}>
          <View style={styles.emptyCard}>
            <View style={styles.iconContainer}>
              <Ionicons
                name="calendar-outline"
                size={42}
                color={colors.primary}
              />
            </View>

            <Text style={styles.title}>
              No bookings yet
            </Text>

            <Text style={styles.description}>
              Your booked tutoring sessions will appear here.
            </Text>
          </View>
        </View>
      }
    />
  );
}

const styles = StyleSheet.create({
  list: {
    flex: 1,
    backgroundColor: colors.background,
  },

  listContent: {
    padding: 16,
    paddingBottom: 32,
  },

  emptyListContent: {
    flexGrow: 1,
  },

  container: {
    flex: 1,
    backgroundColor: colors.background,
    alignItems: 'center',
    justifyContent: 'center',
    padding: 8,
  },

  emptyCard: {
    width: '100%',
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 12,
    alignItems: 'center',
    paddingHorizontal: 24,
    paddingVertical: 32,
  },

  iconContainer: {
    width: 80,
    height: 80,
    borderRadius: 12,
    backgroundColor: colors.primaryLight,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 20,
  },

  title: {
    fontSize: 22,
    fontWeight: '800',
    color: colors.primaryDark,
    textAlign: 'center',
    marginBottom: 8,
  },

  description: {
    fontSize: 14,
    color: colors.textSecondary,
    textAlign: 'center',
    lineHeight: 22,
  },

  header: {
    backgroundColor: colors.primaryDark,
    borderRadius: 12,
    padding: 18,
    marginBottom: 18,
  },

  headerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 12,
  },

  headerContent: {
    flex: 1,
  },

  headerTitle: {
    fontSize: 27,
    fontWeight: '800',
    color: colors.white,
    letterSpacing: -0.5,
  },

  headerSubtitle: {
    fontSize: 13,
    fontWeight: '500',
    color: colors.primaryLight,
    marginTop: 6,
  },

  headerIcon: {
    width: 52,
    height: 52,
    borderRadius: 10,
    backgroundColor: colors.accentSky,
    alignItems: 'center',
    justifyContent: 'center',
  },

  accentLine: {
    width: 36,
    height: 3,
    borderRadius: 2,
    backgroundColor: colors.accentSky,
    marginTop: 16,
  },

  dayHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 9,
    marginBottom: 12,
    marginTop: 4,
  },

  dayIcon: {
    width: 32,
    height: 32,
    borderRadius: 8,
    backgroundColor: colors.primaryLight,
    alignItems: 'center',
    justifyContent: 'center',
  },

  dayTitle: {
    fontSize: 15,
    fontWeight: '800',
    color: colors.primaryDark,
  },

  dayDivider: {
    flex: 1,
    height: 1,
    backgroundColor: colors.border,
  },

  timelineRow: {
    flexDirection: 'row',
    alignItems: 'stretch',
    gap: 10,
  },

  timelineTrack: {
    width: 16,
    alignItems: 'center',
    paddingTop: 20,
  },

  timelineDot: {
    width: 12,
    height: 12,
    borderRadius: 6,
    borderWidth: 3,
    borderColor: colors.primaryLight,
    backgroundColor: colors.primary,
  },

  checkedInDot: {
    backgroundColor: colors.success,
    borderColor: '#DCFCE7',
  },

  timelineLine: {
    flex: 1,
    width: 2,
    backgroundColor: colors.border,
    marginTop: 4,
  },

  bookingCard: {
    flex: 1,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 12,
    padding: 14,
    marginBottom: 16,
  },

  pressedCard: {
    opacity: 0.8,
  },

  cardHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },

  sessionIcon: {
    width: 44,
    height: 44,
    borderRadius: 10,
    backgroundColor: colors.primaryLight,
    alignItems: 'center',
    justifyContent: 'center',
  },

  sessionInfo: {
    flex: 1,
  },

  subject: {
    fontSize: 17,
    fontWeight: '800',
    color: colors.text,
    lineHeight: 23,
  },

  categoryRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    marginTop: 4,
  },

  categoryDot: {
    width: 7,
    height: 7,
    borderRadius: 4,
  },

  category: {
    flex: 1,
    fontSize: 12,
    fontWeight: '600',
    color: colors.primaryDark,
  },

  badgeRow: {
    flexDirection: 'row',
    marginTop: 12,
  },

  badge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    backgroundColor: colors.primaryLight,
    paddingHorizontal: 9,
    paddingVertical: 6,
    borderRadius: 6,
  },

  checkedInBadge: {
    backgroundColor: '#DCFCE7',
  },

  badgeText: {
    fontSize: 11,
    fontWeight: '700',
    color: colors.primaryDark,
  },

  checkedInBadgeText: {
    color: '#166534',
  },

  divider: {
    height: 1,
    backgroundColor: colors.border,
    marginVertical: 14,
  },

  infoRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 9,
    marginBottom: 10,
  },

  infoIcon: {
    width: 30,
    height: 30,
    borderRadius: 8,
    backgroundColor: colors.primaryLight,
    alignItems: 'center',
    justifyContent: 'center',
  },

  infoText: {
    flex: 1,
    fontSize: 13,
    fontWeight: '500',
    color: colors.textSecondary,
    lineHeight: 19,
  },

  topicContainer: {
    backgroundColor: colors.background,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 8,
    padding: 12,
    marginTop: 4,
    marginBottom: 14,
  },

  topicLabel: {
    fontSize: 12,
    fontWeight: '700',
    color: colors.primaryDark,
    marginBottom: 6,
  },

  topicText: {
    fontSize: 14,
    color: colors.text,
    lineHeight: 21,
  },

  checkedInContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 7,
    backgroundColor: '#DCFCE7',
    borderRadius: 8,
    padding: 11,
    marginBottom: 14,
  },

  checkedInText: {
    flex: 1,
    fontSize: 12,
    fontWeight: '700',
    color: '#166534',
    lineHeight: 18,
  },

  viewDetailsContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 8,
    paddingTop: 12,
    borderTopWidth: 1,
    borderTopColor: colors.border,
  },

  viewDetailsText: {
    flex: 1,
    fontSize: 13,
    fontWeight: '700',
    color: colors.primary,
  },

  arrowIcon: {
    width: 28,
    height: 28,
    borderRadius: 8,
    backgroundColor: colors.primaryLight,
    alignItems: 'center',
    justifyContent: 'center',
  },
});