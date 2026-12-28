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
import {
  mockAlerts,
  mockConnectionStatus,
  mockDevices,
  mockUser,
} from '../services/mockData';
import { Alert } from '../types';
import { colors } from '../theme/colors';
import StatusBanner from '../components/StatusBanner';

function severityLabel(severity: Alert['severity']): string {
  switch (severity) {
    case 'critical':
    case 'high':
      return 'Urgent';
    case 'medium':
      return 'Check soon';
    case 'low':
      return 'Info';
    default:
      return 'Alert';
  }
}

export default function CaregiverHomeScreen() {
  const [alerts, setAlerts] = useState<Alert[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [loadError, setLoadError] = useState<string | null>(null);

  useEffect(() => {
    loadAlerts();
  }, []);

  const loadAlerts = async () => {
    try {
      setLoadError(null);
      await new Promise((resolve) => setTimeout(resolve, 500));
      setAlerts(mockAlerts);
    } catch (error) {
      console.error('Failed to load alerts:', error);
      setLoadError("We couldn't load this right now. Try again.");
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  const onRefresh = () => {
    setRefreshing(true);
    loadAlerts();
  };

  const getSeverityColor = (severity: Alert['severity']) => {
    switch (severity) {
      case 'critical':
      case 'high':
        return colors.danger;
      case 'medium':
        return colors.warning;
      case 'low':
        return colors.brand;
      default:
        return colors.textMuted;
    }
  };

  const getSeverityIcon = (severity: Alert['severity']) => {
    switch (severity) {
      case 'critical':
      case 'high':
        return 'alert-circle';
      case 'medium':
        return 'warning';
      case 'low':
        return 'information-circle';
      default:
        return 'notifications';
    }
  };

  const formatTimestamp = (timestamp: string) => {
    const date = new Date(timestamp);
    const now = new Date();
    const diffMs = now.getTime() - date.getTime();
    const diffMins = Math.floor(diffMs / 60000);
    const diffHours = Math.floor(diffMs / 3600000);
    const diffDays = Math.floor(diffMs / 86400000);

    if (diffMins < 60) {
      return `${diffMins}m ago`;
    } else if (diffHours < 24) {
      return `${diffHours}h ago`;
    } else {
      return `${diffDays}d ago`;
    }
  };

  const renderAlert = ({ item }: { item: Alert }) => {
    const label = severityLabel(item.severity);
    const when = formatTimestamp(item.timestamp);
    const a11yLabel = [
      label,
      item.message,
      when,
      item.read ? undefined : 'Unread',
    ]
      .filter(Boolean)
      .join('. ');

    return (
      <TouchableOpacity
        style={[styles.alertCard, !item.read && styles.unreadAlert]}
        onPress={() => console.log('Alert details:', item.id)}
        accessibilityRole="button"
        accessibilityLabel={a11yLabel}
        accessibilityHint="Opens alert details when available"
      >
        <View style={styles.alertHeader}>
          <View style={styles.severityRow}>
            <Ionicons
              name={getSeverityIcon(item.severity)}
              size={24}
              color={getSeverityColor(item.severity)}
              accessibilityElementsHidden
              importantForAccessibility="no"
            />
            <Text style={[styles.severityLabel, { color: getSeverityColor(item.severity) }]}>
              {label}
            </Text>
            {!item.read && (
              <View style={styles.newBadge}>
                <Text style={styles.newBadgeText}>New</Text>
              </View>
            )}
          </View>
          <Text style={styles.timestamp}>{when}</Text>
        </View>
        <Text style={styles.alertMessage}>{item.message}</Text>
      </TouchableOpacity>
    );
  };

  const unreadCount = alerts.filter((a) => !a.read).length;

  if (loading) {
    return (
      <View style={styles.centerContainer}>
        <ActivityIndicator
          size="large"
          color={colors.brand}
          accessibilityLabel="Loading alerts"
        />
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <StatusBanner
        connection={mockConnectionStatus}
        devices={mockDevices}
        personName={mockUser.name.split(' ')[0]}
      />
      <View style={styles.header}>
        <Text style={styles.headerTitle} accessibilityRole="header">
          Recent Alerts
        </Text>
        {unreadCount > 0 && (
          <View
            style={styles.badge}
            accessibilityLabel={`${unreadCount} unread alerts`}
          >
            <Text style={styles.badgeText}>{unreadCount}</Text>
          </View>
        )}
      </View>

      {loadError ? (
        <View style={styles.emptyContainer}>
          <Text style={styles.errorText} accessibilityRole="alert">
            {loadError}
          </Text>
          <TouchableOpacity
            style={styles.retryButton}
            onPress={loadAlerts}
            accessibilityRole="button"
            accessibilityLabel="Try again"
          >
            <Text style={styles.retryButtonText}>Try again</Text>
          </TouchableOpacity>
        </View>
      ) : alerts.length === 0 ? (
        <View style={styles.emptyContainer}>
          <Ionicons
            name="notifications-off-outline"
            size={64}
            color={colors.textMuted}
            accessibilityElementsHidden
            importantForAccessibility="no"
          />
          <Text style={styles.emptyText}>No alerts yet</Text>
          <Text style={styles.emptySubtext}>
            You'll be notified here when something needs your attention
          </Text>
        </View>
      ) : (
        <FlatList
          data={alerts}
          renderItem={renderAlert}
          keyExtractor={(item) => item.id}
          contentContainerStyle={styles.listContent}
          refreshControl={
            <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
          }
          accessibilityLabel="Alert list"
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
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  headerTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: colors.textPrimary,
  },
  badge: {
    backgroundColor: colors.danger,
    borderRadius: 12,
    minWidth: 24,
    height: 24,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 6,
  },
  badgeText: {
    color: colors.textOnDanger,
    fontSize: 12,
    fontWeight: 'bold',
  },
  listContent: {
    padding: 16,
  },
  alertCard: {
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
  unreadAlert: {
    borderLeftWidth: 4,
    borderLeftColor: colors.unread,
  },
  alertHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 8,
  },
  severityRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    flexShrink: 1,
  },
  severityLabel: {
    fontSize: 14,
    fontWeight: '700',
  },
  newBadge: {
    backgroundColor: colors.infoLight,
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 4,
  },
  newBadgeText: {
    color: colors.info,
    fontSize: 12,
    fontWeight: '700',
  },
  timestamp: {
    fontSize: 12,
    color: colors.textMuted,
  },
  alertMessage: {
    fontSize: 16,
    color: colors.textPrimary,
    lineHeight: 22,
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
  errorText: {
    fontSize: 16,
    color: colors.danger,
    textAlign: 'center',
    marginBottom: 16,
  },
  retryButton: {
    backgroundColor: colors.brand,
    minHeight: 48,
    paddingHorizontal: 20,
    paddingVertical: 12,
    borderRadius: 8,
    alignItems: 'center',
    justifyContent: 'center',
  },
  retryButtonText: {
    color: colors.textOnBrand,
    fontSize: 16,
    fontWeight: '700',
  },
});
