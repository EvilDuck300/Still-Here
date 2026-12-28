import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  TouchableOpacity,
  ActivityIndicator,
  RefreshControl,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { mockEvents } from '../services/mockData';
import { Event } from '../types';
import { colors } from '../theme/colors';
import {
  formatEventStatusLabel,
  formatEventTypeLabel,
} from '../utils/eventLabels';

function statusBadgeColors(status: Event['status']): { bg: string; text: string } {
  switch (status) {
    case 'user_ok':
    case 'resolved':
      return { bg: colors.badgeOkBg, text: colors.badgeOkText };
    case 'escalated':
      return { bg: colors.badgeDangerBg, text: colors.badgeDangerText };
    case 'checking_in':
      return { bg: colors.badgeWarnBg, text: colors.badgeWarnText };
    case 'detected':
      return { bg: colors.badgeInfoBg, text: colors.badgeInfoText };
    default:
      return { bg: colors.backgroundMuted, text: colors.textSecondary };
  }
}

export default function EventLogScreen() {
  const [events, setEvents] = useState<Event[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [expandedId, setExpandedId] = useState<string | null>(null);

  useEffect(() => {
    loadEvents();
  }, []);

  const loadEvents = async () => {
    try {
      await new Promise((resolve) => setTimeout(resolve, 500));
      setEvents(mockEvents);
    } catch (error) {
      console.error('Failed to load events:', error);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  const onRefresh = () => {
    setRefreshing(true);
    loadEvents();
  };

  const getEventIcon = (type: Event['type']) => {
    switch (type) {
      case 'fall':
        return 'body-outline';
      case 'seizure':
        return 'pulse-outline';
      case 'inactivity':
        return 'timer-outline';
      case 'bathroom_timeout':
        return 'time-outline';
      default:
        return 'alert-circle-outline';
    }
  };

  const formatDuration = (seconds: number) => {
    const minutes = Math.floor(seconds / 60);
    const secs = seconds % 60;
    if (minutes > 0) {
      return `${minutes}m ${secs}s`;
    }
    return `${secs}s`;
  };

  const formatDate = (timestamp: string) => {
    const date = new Date(timestamp);
    return date.toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric',
    });
  };

  const formatTime = (timestamp: string) => {
    const date = new Date(timestamp);
    return date.toLocaleTimeString('en-US', {
      hour: 'numeric',
      minute: '2-digit',
    });
  };

  const renderEvent = ({ item }: { item: Event }) => {
    const isExpanded = expandedId === item.id;
    const typeLabel = formatEventTypeLabel(item.type);
    const statusLabel = formatEventStatusLabel(item.status);
    const badge = statusBadgeColors(item.status);
    const when = `${formatDate(item.timestamp)} at ${formatTime(item.timestamp)}`;

    return (
      <TouchableOpacity
        style={styles.eventCard}
        onPress={() => setExpandedId(isExpanded ? null : item.id)}
        accessibilityRole="button"
        accessibilityState={{ expanded: isExpanded }}
        accessibilityLabel={`${typeLabel}. ${statusLabel}. ${when}.`}
        accessibilityHint={
          isExpanded ? 'Collapse event details' : 'Expand event details'
        }
      >
        <View style={styles.eventHeader}>
          <View style={styles.eventIconContainer}>
            <Ionicons
              name={getEventIcon(item.type)}
              size={24}
              color={colors.brand}
              accessibilityElementsHidden
              importantForAccessibility="no"
            />
          </View>
          <View style={styles.eventHeaderText}>
            <Text style={styles.eventType}>{typeLabel}</Text>
            <Text style={styles.eventDate}>{when}</Text>
          </View>
          <View style={[styles.statusBadge, { backgroundColor: badge.bg }]}>
            <Text style={[styles.statusText, { color: badge.text }]}>
              {statusLabel}
            </Text>
          </View>
          <Ionicons
            name={isExpanded ? 'chevron-up' : 'chevron-down'}
            size={20}
            color={colors.textMuted}
            style={styles.chevron}
            accessibilityElementsHidden
            importantForAccessibility="no"
          />
        </View>

        {isExpanded && (
          <View style={styles.eventDetails}>
            <View style={styles.detailRow}>
              <Text style={styles.detailLabel}>Location:</Text>
              <Text style={styles.detailValue}>{item.location}</Text>
            </View>
            <View style={styles.detailRow}>
              <Text style={styles.detailLabel}>Duration:</Text>
              <Text style={styles.detailValue}>{formatDuration(item.duration)}</Text>
            </View>
            {item.userResponse && (
              <View style={styles.detailRow}>
                <Text style={styles.detailLabel}>Response:</Text>
                <Text style={styles.detailValue}>
                  {item.userResponse === 'acknowledged'
                    ? 'You confirmed okay'
                    : 'No response'}
                </Text>
              </View>
            )}
            {item.notes && (
              <View style={styles.detailRow}>
                <Text style={styles.detailLabel}>Notes:</Text>
                <Text style={styles.detailValue}>{item.notes}</Text>
              </View>
            )}
          </View>
        )}
      </TouchableOpacity>
    );
  };

  if (loading) {
    return (
      <View style={styles.centerContainer}>
        <ActivityIndicator
          size="large"
          color={colors.brand}
          accessibilityLabel="Loading event history"
        />
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.headerTitle} accessibilityRole="header">
          Event History
        </Text>
        <Text style={styles.headerSubtitle}>
          {events.length} {events.length === 1 ? 'event' : 'events'} recorded
        </Text>
      </View>

      {events.length === 0 ? (
        <View style={styles.emptyContainer}>
          <Ionicons
            name="document-outline"
            size={64}
            color={colors.textMuted}
            accessibilityElementsHidden
            importantForAccessibility="no"
          />
          <Text style={styles.emptyText}>No events yet</Text>
          <Text style={styles.emptySubtext}>
            Your event history will appear here
          </Text>
        </View>
      ) : (
        <FlatList
          data={events}
          renderItem={renderEvent}
          keyExtractor={(item) => item.id}
          contentContainerStyle={styles.listContent}
          refreshControl={
            <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
          }
          accessibilityLabel="Event history list"
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.backgroundMuted,
  },
  centerContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  header: {
    backgroundColor: colors.background,
    padding: 16,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  headerTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: colors.textPrimary,
  },
  headerSubtitle: {
    fontSize: 14,
    color: colors.textSecondary,
    marginTop: 4,
  },
  listContent: {
    padding: 16,
  },
  eventCard: {
    backgroundColor: colors.background,
    borderRadius: 8,
    padding: 16,
    marginBottom: 12,
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.2,
    shadowRadius: 1.41,
  },
  eventHeader: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  eventIconContainer: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: colors.brandLight,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 12,
  },
  eventHeaderText: {
    flex: 1,
  },
  eventType: {
    fontSize: 16,
    fontWeight: '600',
    color: colors.textPrimary,
  },
  eventDate: {
    fontSize: 13,
    color: colors.textSecondary,
    marginTop: 2,
  },
  statusBadge: {
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 12,
    maxWidth: 120,
  },
  statusText: {
    fontSize: 13,
    fontWeight: '700',
  },
  chevron: {
    marginLeft: 8,
  },
  eventDetails: {
    marginTop: 16,
    paddingTop: 16,
    borderTopWidth: 1,
    borderTopColor: colors.border,
  },
  detailRow: {
    flexDirection: 'row',
    marginBottom: 8,
  },
  detailLabel: {
    fontSize: 14,
    fontWeight: '600',
    color: colors.textSecondary,
    width: 90,
  },
  detailValue: {
    fontSize: 14,
    color: colors.textPrimary,
    flex: 1,
  },
  emptyContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 32,
  },
  emptyText: {
    fontSize: 20,
    fontWeight: '600',
    color: colors.textSecondary,
    marginTop: 16,
  },
  emptySubtext: {
    fontSize: 14,
    color: colors.textMuted,
    marginTop: 8,
    textAlign: 'center',
  },
});
