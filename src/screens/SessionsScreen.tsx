import { colors } from '@/theme/colors';
import { useState, useMemo, useCallback } from 'react';

import type { CompositeScreenProps } from '@react-navigation/native';
import type { BottomTabScreenProps } from '@react-navigation/bottom-tabs';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';

import type {
  RootStackParamList,
  BottomTabParamList,
} from '@/navigation/types';

import {
  View,
  Text,
  StyleSheet,
  FlatList,
  TextInput,
  Pressable,
  type ListRenderItem,
} from 'react-native';

import { Ionicons } from '@expo/vector-icons';

import SessionCard from '@/components/SessionCard';
import StatusView from '@/components/StatusView';

import { useSessions } from '@/hooks/useSessions';
import { useBookings } from '@/hooks/useBookings';
import { useAuth } from '@/context/AuthContext';

import { useFilterStore } from '@/store/useFilterStore';
import { useFavoritesStore } from '@/store/useFavoritesStore';

import type {
  Category,
  TutorSession,
} from '@/types/tutoring';

import { filterSessions } from '@/utils/filterSessions';
import { hasConflict } from '@/utils/hasConflict';

type Props = CompositeScreenProps<
  BottomTabScreenProps<BottomTabParamList, 'Sessions'>,
  NativeStackScreenProps<RootStackParamList>
>;

const categories: (Category | 'All')[] = [
  'All',
  'Programming',
  'Math',
  'Science',
  'Languages',
  'Business',
];

const EMPTY_FAVORITES: number[] = [];

const keyExtractor = (item: TutorSession) =>
  item.id.toString();

export default function SessionsScreen({ navigation }: Props) {
  const { session: authSession } = useAuth();

  const userId = authSession?.user.id;

  const [showFavorites, setShowFavorites] = useState(false);

  const {
    sessions,
    loading,
    error,
    refreshing,
    refresh,
  } = useSessions();

  const {
    bookings,
    loading: bookingsLoading,
    error: bookingsError,
    refreshing: bookingsRefreshing,
    refresh: refreshBookings,
  } = useBookings();

  const query = useFilterStore((state) => state.query);

  const category = useFilterStore((state) => state.category);

  const setQuery = useFilterStore((state) => state.setQuery);

  const setCategory = useFilterStore((state) => state.setCategory);

  const clearFilters = useFilterStore(
    (state) => state.clearFilters
  );

  const favoriteIds = useFavoritesStore((state) =>
    userId
      ? state.favorites[userId] ?? EMPTY_FAVORITES
      : EMPTY_FAVORITES
  );

  const toggleFavorite = useFavoritesStore(
    (state) => state.toggleFavorite
  );

  const favoriteSessionIds = useMemo(
    () => new Set(favoriteIds),
    [favoriteIds]
  );

  const filteredSessions = useMemo(
    () => {
      const subjectOrder = [
        'Data Structures',
        'Calculus 1',
        'Web Development',
        'General Physics',
        'Technical Writing',
        'Accounting Basics',
        'Discrete Math',
        'Database Systems',
        'Introduction to Python',
      ];

      return filterSessions(sessions, query, category)
        .filter(
          (session) =>
            !showFavorites ||
            favoriteSessionIds.has(session.id)
        )
        .sort((a, b) => {
          const rank = (subject: string) => {
            const index = subjectOrder.indexOf(subject);
            return index === -1
              ? subjectOrder.length
              : index;
          };

          return rank(a.subject) - rank(b.subject);
        });
    },
    [
      sessions,
      query,
      category,
      showFavorites,
      favoriteSessionIds,
    ]
  );

  const bookedSessionIds = useMemo(
    () =>
      new Set(
        bookings.map((booking) => booking.session_id)
      ),
    [bookings]
  );

  const bookedSessions = useMemo(
    () =>
      sessions.filter(
        (session) => bookedSessionIds.has(session.id)
      ),
    [sessions, bookedSessionIds]
  );

  const handleRefresh = useCallback(() => {
    void refresh();
    void refreshBookings();
  }, [refresh, refreshBookings]);

  const handleToggleFavorite = useCallback(
    (sessionId: number) => {
      if (!userId) {
        return;
      }

      toggleFavorite(userId, sessionId);
    },
    [userId, toggleFavorite]
  );

  const handleClearFilters = useCallback(() => {
    clearFilters();
    setShowFavorites(false);
  }, [clearFilters]);

  const handleShowFavorites = useCallback(() => {
    setShowFavorites((previous) => !previous);
  }, []);

  const handleOpenSession = useCallback(
    (sessionId: number) => {
      navigation.navigate('SessionDetails', {
        sessionId,
      });
    },
    [navigation]
  );

  const sessionCallbacks = useMemo(() => {
    const callbacks = new Map<
      number,
      {
        onPress: () => void;
        onToggleFavorite: (() => void) | undefined;
      }
    >();

    sessions.forEach((session) => {
      callbacks.set(session.id, {
        onPress: () => handleOpenSession(session.id),

        onToggleFavorite: userId
          ? () => handleToggleFavorite(session.id)
          : undefined,
      });
    });

    return callbacks;
  }, [
    sessions,
    userId,
    handleOpenSession,
    handleToggleFavorite,
  ]);

  const renderSession: ListRenderItem<TutorSession> =
    useCallback(
      ({ item }) => {
        const callbacks = sessionCallbacks.get(item.id);

        if (!callbacks) {
          return null;
        }

        return (
          <SessionCard
            session={item}
            booked={bookedSessionIds.has(item.id)}
            conflict={
              hasConflict(item, bookedSessions) !== null
            }
            favorite={
              favoriteSessionIds.has(item.id)
            }
            onToggleFavorite={
              callbacks.onToggleFavorite
            }
            onPress={callbacks.onPress}
          />
        );
      },
      [
        sessionCallbacks,
        bookedSessionIds,
        bookedSessions,
        favoriteSessionIds,
      ]
    );

  if (loading) {
    return (
      <StatusView
        status="loading"
        title="Loading tutoring sessions..."
      />
    );
  }

  if (error && sessions.length === 0) {
    return (
      <StatusView
        status="error"
        title="Unable to load sessions"
        message="Please check your internet connection and try again."
        retrying={refreshing}
        onRetry={handleRefresh}
      />
    );
  }

  return (
    <View style={styles.container}>
      <FlatList
        data={filteredSessions}
        keyExtractor={keyExtractor}
        keyboardShouldPersistTaps="handled"
        renderItem={renderSession}
        ListHeaderComponent={
          <View style={styles.header}>
            <View style={styles.introPanel}>
              <View style={styles.brandRow}>
                <View style={styles.brandContent}>
                  <Text style={styles.title}>
                    TutorHub
                  </Text>

                  <Text style={styles.subtitle}>
                    Campus Peer Tutoring
                  </Text>
                </View>

                <View style={styles.logo}>
                  <Ionicons
                    name="book-outline"
                    size={28}
                    color={colors.primaryDark}
                  />
                </View>
              </View>

              <View style={styles.accentLine} />
            </View>

            {error && (
              <View style={styles.errorBox}>
                <Ionicons
                  name="alert-circle-outline"
                  size={19}
                  color={colors.error}
                />

                <Text style={styles.refreshError}>
                  Unable to refresh sessions. Pull down to try again.
                </Text>
              </View>
            )}

            {bookingsLoading && (
              <Text style={styles.bookingStatus}>
                Loading your booking status...
              </Text>
            )}

            {bookingsError && (
              <View style={styles.errorBox}>
                <Ionicons
                  name="alert-circle-outline"
                  size={19}
                  color={colors.error}
                />

                <Text style={styles.refreshError}>
                  Unable to refresh booking status. Pull down to try again.
                </Text>
              </View>
            )}

            <View style={styles.searchContainer}>
              <Ionicons
                name="search-outline"
                size={21}
                color={colors.primary}
              />

              <TextInput
                style={styles.searchInput}
                placeholder="Search subject or tutor..."
                placeholderTextColor={colors.textSecondary}
                value={query}
                onChangeText={setQuery}
                autoCorrect={false}
                autoCapitalize="none"
              />
            </View>

            <View style={styles.chipContainer}>
              {categories.map((item) => (
                <Pressable
                  key={item}
                  onPress={() => setCategory(item)}
                  accessibilityRole="button"
                  accessibilityState={{
                    selected: category === item,
                  }}
                  style={[
                    styles.chip,
                    category === item &&
                      styles.activeChip,
                  ]}
                >
                  <Text
                    style={[
                      styles.chipText,
                      category === item &&
                        styles.activeChipText,
                    ]}
                  >
                    {item}
                  </Text>
                </Pressable>
              ))}
            </View>

            <View style={styles.favoriteContainer}>
              <Pressable
                onPress={handleShowFavorites}
                accessibilityRole="button"
                accessibilityLabel="Show favorite sessions"
                accessibilityState={{
                  selected: showFavorites,
                }}
                style={[
                  styles.favoriteChip,
                  showFavorites &&
                    styles.activeFavoriteChip,
                ]}
              >
                <Ionicons
                  name={
                    showFavorites
                      ? 'heart'
                      : 'heart-outline'
                  }
                  size={18}
                  color={
                    showFavorites
                      ? colors.white
                      : colors.primary
                  }
                />

                <Text
                  style={[
                    styles.favoriteText,
                    showFavorites &&
                      styles.activeChipText,
                  ]}
                >
                  Favorites ({favoriteIds.length})
                </Text>
              </Pressable>
            </View>

            <View style={styles.filterSummary}>
              <Text style={styles.count}>
                {filteredSessions.length}{' '}
                {showFavorites
                  ? 'favorite sessions'
                  : 'sessions available'}
              </Text>

              <Pressable
                onPress={handleClearFilters}
                accessibilityRole="button"
                accessibilityLabel="Clear search and category filters"
                style={styles.clearButton}
              >
                <Ionicons
                  name="refresh-outline"
                  size={16}
                  color={colors.primary}
                />

                <Text style={styles.clearButtonText}>
                  Clear Filters
                </Text>
              </Pressable>
            </View>
          </View>
        }
        ListEmptyComponent={
          <StatusView
            status="empty"
            title={
              sessions.length === 0
                ? 'No tutoring sessions available.'
                : showFavorites && favoriteIds.length === 0
                  ? 'No favorite sessions yet. Tap a heart to save a session.'
                  : showFavorites
                    ? 'No favorite sessions match your filters.'
                    : 'No sessions match your search.'
            }
          />
        }
        refreshing={
          refreshing || bookingsRefreshing
        }
        onRefresh={handleRefresh}
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.listContent}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
  },

  listContent: {
    paddingHorizontal: 16,
    paddingTop: 16,
    paddingBottom: 24,
  },

  header: {
    marginBottom: 12,
  },

  introPanel: {
    backgroundColor: colors.primaryDark,
    borderRadius: 12,
    padding: 18,
    marginBottom: 16,
  },

  brandRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 12,
  },

  brandContent: {
    flex: 1,
  },

  title: {
    fontSize: 28,
    fontWeight: '800',
    color: colors.white,
    letterSpacing: -0.5,
  },

  subtitle: {
    fontSize: 13,
    fontWeight: '500',
    color: colors.primaryLight,
    marginTop: 5,
    lineHeight: 20,
  },

  logo: {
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

  searchContainer: {
    minHeight: 50,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 8,
    paddingHorizontal: 14,
  },

  searchInput: {
    flex: 1,
    paddingVertical: 12,
    fontSize: 14,
    color: colors.text,
  },

  chipContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
    marginTop: 14,
  },

  chip: {
    minHeight: 36,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    paddingHorizontal: 13,
    paddingVertical: 8,
    borderRadius: 8,
    alignItems: 'center',
    justifyContent: 'center',
  },

  activeChip: {
    backgroundColor: colors.primary,
    borderColor: colors.primary,
  },

  chipText: {
    fontSize: 12,
    color: colors.primaryDark,
    fontWeight: '600',
  },

  activeChipText: {
    color: colors.white,
  },

  favoriteContainer: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
    marginTop: 14,
  },

  favoriteChip: {
    minHeight: 38,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 7,
    backgroundColor: colors.primaryLight,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 8,
    paddingHorizontal: 12,
    paddingVertical: 8,
  },

  activeFavoriteChip: {
    backgroundColor: colors.primary,
    borderColor: colors.primary,
  },

  favoriteText: {
    fontSize: 12,
    fontWeight: '700',
    color: colors.primary,
  },

  filterSummary: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: 12,
    paddingTop: 12,
    borderTopWidth: 1,
    borderTopColor: colors.border,
    gap: 8,
  },

  count: {
    flex: 1,
    fontSize: 14,
    fontWeight: '700',
    color: colors.text,
  },

  clearButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    paddingHorizontal: 10,
    paddingVertical: 8,
    borderRadius: 8,
    backgroundColor: colors.accentLight,
  },

  clearButtonText: {
    fontSize: 12,
    fontWeight: '700',
    color: colors.primary,
  },

  errorBox: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    backgroundColor: '#FEF2F2',
    borderWidth: 1,
    borderColor: '#FECACA',
    borderRadius: 8,
    padding: 12,
    marginBottom: 12,
  },

  refreshError: {
    flex: 1,
    color: colors.error,
    fontSize: 12,
    lineHeight: 18,
  },

  bookingStatus: {
    color: colors.textSecondary,
    fontSize: 13,
    lineHeight: 19,
    marginBottom: 12,
  },
});