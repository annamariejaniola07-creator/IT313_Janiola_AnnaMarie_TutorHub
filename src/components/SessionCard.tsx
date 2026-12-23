import { memo } from 'react';
import { colors } from '@/theme/colors';

import {
  View,
  Text,
  Pressable,
  StyleSheet,
} from 'react-native';

import { Ionicons } from '@expo/vector-icons';

import type { TutorSession } from '@/types/tutoring';

type SessionCardProps = {
  session: TutorSession;
  booked: boolean;
  conflict?: boolean;
  favorite?: boolean;
  onToggleFavorite?: () => void;
  onPress: () => void;
};

function SessionCard({
  session,
  booked,
  conflict = false,
  favorite = false,
  onToggleFavorite,
  onPress,
}: SessionCardProps) {
  return (
    <View style={styles.card}>
      <Pressable
        onPress={onPress}
        accessibilityRole="button"
        style={({ pressed }) => [
          styles.cardBody,
          pressed && styles.pressed,
        ]}
      >
        <View style={styles.circle}>
          <Text style={styles.initial}>
            {session.subject.charAt(0)}
          </Text>
        </View>

        <View style={styles.content}>
          <Text style={styles.subject}>
            {session.subject}
          </Text>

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

          <View style={styles.scheduleRow}>
            <Ionicons
              name="time-outline"
              size={15}
              color={colors.primary}
            />

            <Text style={styles.schedule}>
              {session.day} · {session.start_time} - {session.end_time}
            </Text>
          </View>

          <Text
            style={styles.description}
            numberOfLines={2}
          >
            {session.description}
          </Text>

          {(booked || conflict) && (
            <View style={styles.badgeRow}>
              {booked && (
                <View style={styles.badge}>
                  <Ionicons
                    name="checkmark-circle-outline"
                    size={14}
                    color="#166534"
                  />

                  <Text style={styles.badgeText}>
                    Booked
                  </Text>
                </View>
              )}

              {conflict && (
                <View style={styles.conflictBadge}>
                  <Ionicons
                    name="alert-circle-outline"
                    size={14}
                    color="#92400E"
                  />

                  <Text style={styles.conflictText}>
                    Conflict
                  </Text>
                </View>
              )}
            </View>
          )}
        </View>
      </Pressable>

      {onToggleFavorite && (
        <Pressable
          onPress={onToggleFavorite}
          accessibilityRole="button"
          accessibilityLabel={
            favorite
              ? `Remove ${session.subject} from favorites`
              : `Add ${session.subject} to favorites`
          }
          accessibilityState={{
            selected: favorite,
          }}
          hitSlop={8}
          style={({ pressed }) => [
            styles.favoriteButton,
            favorite && styles.activeFavoriteButton,
            pressed && styles.pressed,
          ]}
        >
          <Ionicons
            name={favorite ? 'heart' : 'heart-outline'}
            size={21}
            color={colors.primary}
          />
        </Pressable>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    padding: 14,
    borderRadius: 12,
    marginBottom: 10,
    gap: 8,
  },

  cardBody: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 12,
  },

  pressed: {
    opacity: 0.7,
  },

  circle: {
    width: 44,
    height: 44,
    borderRadius: 10,
    backgroundColor: colors.primaryLight,
    borderWidth: 1,
    borderColor: colors.border,
    justifyContent: 'center',
    alignItems: 'center',
  },

  initial: {
    color: colors.primaryDark,
    fontSize: 21,
    fontWeight: '800',
  },

  content: {
    flex: 1,
  },

  subject: {
    fontSize: 16,
    fontWeight: '800',
    color: colors.text,
    lineHeight: 22,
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

  scheduleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    marginTop: 8,
  },

  schedule: {
    flex: 1,
    fontSize: 12,
    color: colors.textSecondary,
    lineHeight: 18,
  },

  description: {
    fontSize: 13,
    color: colors.textSecondary,
    marginTop: 8,
    lineHeight: 19,
  },

  badgeRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    alignItems: 'center',
    gap: 6,
    marginTop: 10,
  },

  badge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: '#DCFCE7',
    paddingHorizontal: 8,
    paddingVertical: 5,
    borderRadius: 6,
  },

  badgeText: {
    color: '#166534',
    fontSize: 11,
    fontWeight: '700',
  },

  conflictBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: '#FEF3C7',
    paddingHorizontal: 8,
    paddingVertical: 5,
    borderRadius: 6,
  },

  conflictText: {
    color: '#92400E',
    fontSize: 11,
    fontWeight: '700',
  },

  favoriteButton: {
    width: 36,
    height: 36,
    borderRadius: 8,
    backgroundColor: colors.background,
    alignItems: 'center',
    justifyContent: 'center',
  },

  activeFavoriteButton: {
    backgroundColor: colors.primaryLight,
  },
});

export default memo(SessionCard);