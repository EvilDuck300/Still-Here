import React, { useState, useEffect, useRef } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Alert,
  ActivityIndicator,
  ScrollView,
} from 'react-native';
import {
  mockCheckInStatus,
  mockConnectionStatus,
  mockDevices,
  mockEmergencyContacts,
} from '../services/mockData';
import { CheckInStatus } from '../types';
import { colors } from '../theme/colors';
import StatusBanner from '../components/StatusBanner';
import { formatCheckInReason } from '../utils/eventLabels';

export default function CheckInScreen() {
  const [checkInStatus, setCheckInStatus] = useState<CheckInStatus>(mockCheckInStatus);
  const [timeRemaining, setTimeRemaining] = useState<number | undefined>(
    mockCheckInStatus.timeRemaining
  );
  const [loading, setLoading] = useState(false);
  const [loadError, setLoadError] = useState<string | null>(null);
  const countdownRef = useRef<ReturnType<typeof setInterval> | null>(null);

  useEffect(() => {
    loadCheckInStatus();
    return () => {
      if (countdownRef.current) {
        clearInterval(countdownRef.current);
      }
    };
  }, []);

  useEffect(() => {
    if (countdownRef.current) {
      clearInterval(countdownRef.current);
      countdownRef.current = null;
    }

    if (!checkInStatus.isActive || timeRemaining === undefined) {
      return;
    }

    countdownRef.current = setInterval(() => {
      setTimeRemaining((prev) => {
        if (prev === undefined) {
          return prev;
        }
        if (prev <= 1) {
          if (countdownRef.current) {
            clearInterval(countdownRef.current);
            countdownRef.current = null;
          }
          return 0;
        }
        return prev - 1;
      });
    }, 1000);

    return () => {
      if (countdownRef.current) {
        clearInterval(countdownRef.current);
        countdownRef.current = null;
      }
    };
  }, [checkInStatus.isActive, checkInStatus.eventId]);

  const loadCheckInStatus = async () => {
    try {
      setLoading(true);
      setLoadError(null);
      await new Promise((resolve) => setTimeout(resolve, 500));
      setCheckInStatus(mockCheckInStatus);
      setTimeRemaining(mockCheckInStatus.timeRemaining);
    } catch (error) {
      console.error('Failed to load check-in status:', error);
      setLoadError("We couldn't load this right now. Try again.");
    } finally {
      setLoading(false);
    }
  };

  const handleCheckIn = async () => {
    try {
      setLoading(true);
      await new Promise((resolve) => setTimeout(resolve, 1000));

      Alert.alert(
        'Check-In Successful',
        "We've let your caregivers know you're okay!",
        [
          {
            text: 'OK',
            onPress: () => {
              setCheckInStatus({ isActive: false });
              setTimeRemaining(undefined);
            },
          },
        ]
      );
    } catch (error) {
      Alert.alert('Error', 'Failed to submit check-in. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const formatTimeRemaining = (seconds?: number) => {
    if (seconds === undefined) return '';
    const minutes = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${minutes}:${secs.toString().padStart(2, '0')}`;
  };

  const primaryContact = mockEmergencyContacts[0]?.name ?? 'your caregivers';
  const offlineDevices = mockDevices.filter((d) => d.status === 'offline');
  const monitoringLine =
    mockConnectionStatus === 'offline'
      ? "You're offline · Check-ins will send when you reconnect"
      : offlineDevices.length > 0
        ? `${offlineDevices.map((d) => d.name).join(', ')} offline · Alerts may be missed`
        : 'Monitoring on · All devices online';

  if (loading && !checkInStatus.isActive && !loadError) {
    return (
      <View style={styles.container}>
        <ActivityIndicator
          size="large"
          color={colors.brand}
          accessibilityLabel="Loading check-in status"
        />
      </View>
    );
  }

  return (
    <View style={styles.screen}>
      <StatusBanner connection={mockConnectionStatus} devices={mockDevices} />
      <ScrollView
        contentContainerStyle={styles.container}
        accessible={false}
      >
        {loadError ? (
          <View style={styles.errorBlock}>
            <Text style={styles.errorText} accessibilityRole="alert">
              {loadError}
            </Text>
            <TouchableOpacity
              style={styles.retryButton}
              onPress={loadCheckInStatus}
              accessibilityRole="button"
              accessibilityLabel="Try again"
            >
              <Text style={styles.retryButtonText}>Try again</Text>
            </TouchableOpacity>
          </View>
        ) : checkInStatus.isActive ? (
          <>
            <Text
              style={styles.alertText}
              accessibilityRole="header"
            >
              Are you okay?
            </Text>
            <Text style={styles.eventTypeText}>
              {formatCheckInReason(checkInStatus.eventType)}
            </Text>
            {timeRemaining !== undefined && (
              <Text
                style={styles.timerText}
                accessibilityLiveRegion="polite"
                accessibilityLabel={
                  timeRemaining === 0
                    ? `Time is up. We'll let ${primaryContact} know.`
                    : `If you don't answer, we'll let ${primaryContact} know in ${formatTimeRemaining(timeRemaining)}.`
                }
              >
                {timeRemaining === 0
                  ? `We'll let ${primaryContact} know now.`
                  : `If you don't answer, we'll let ${primaryContact} know in ${formatTimeRemaining(timeRemaining)}.`}
              </Text>
            )}
            <TouchableOpacity
              style={[styles.checkInButton, styles.urgentButton]}
              onPress={handleCheckIn}
              disabled={loading}
              accessibilityRole="button"
              accessibilityLabel="I'm okay"
              accessibilityHint="Tells your caregivers you are okay and closes this check-in"
            >
              {loading ? (
                <ActivityIndicator color={colors.textOnDanger} />
              ) : (
                <Text style={styles.buttonText}>I'M OKAY</Text>
              )}
            </TouchableOpacity>
          </>
        ) : (
          <>
            <Text style={styles.statusText} accessibilityRole="header">
              Everything's good!
            </Text>
            <Text style={styles.descriptionText}>
              We're monitoring for any unusual activity. If something happens, we'll check in with
              you through this screen and Alexa.
            </Text>
            <Text style={styles.monitoringLine} accessibilityRole="text">
              {monitoringLine}
            </Text>
            <TouchableOpacity
              style={styles.checkInButton}
              onPress={handleCheckIn}
              disabled={loading}
              accessibilityRole="button"
              accessibilityLabel="Let my caregivers know I'm okay"
              accessibilityHint="Sends a manual okay message to your caregivers"
            >
              {loading ? (
                <ActivityIndicator color={colors.textOnBrand} />
              ) : (
                <Text style={styles.buttonText}>I'M OKAY</Text>
              )}
            </TouchableOpacity>
            <Text style={styles.subtleText}>
              Tap anytime to let your caregivers know you're doing well
            </Text>
          </>
        )}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: colors.background,
  },
  container: {
    flexGrow: 1,
    backgroundColor: colors.background,
    alignItems: 'center',
    justifyContent: 'center',
    padding: 20,
  },
  alertText: {
    fontSize: 32,
    fontWeight: 'bold',
    color: colors.info,
    marginBottom: 16,
    textAlign: 'center',
  },
  statusText: {
    fontSize: 28,
    fontWeight: 'bold',
    color: colors.brand,
    marginBottom: 16,
    textAlign: 'center',
  },
  eventTypeText: {
    fontSize: 18,
    color: colors.textSecondary,
    marginBottom: 24,
    textAlign: 'center',
  },
  descriptionText: {
    fontSize: 16,
    color: colors.textSecondary,
    marginBottom: 16,
    textAlign: 'center',
    lineHeight: 24,
  },
  monitoringLine: {
    fontSize: 14,
    color: colors.textMuted,
    marginBottom: 32,
    textAlign: 'center',
  },
  timerText: {
    fontSize: 20,
    fontWeight: '700',
    color: colors.warning,
    marginBottom: 32,
    textAlign: 'center',
    paddingHorizontal: 8,
  },
  checkInButton: {
    backgroundColor: colors.brand,
    paddingVertical: 24,
    paddingHorizontal: 48,
    borderRadius: 60,
    minWidth: 200,
    minHeight: 200,
    alignItems: 'center',
    justifyContent: 'center',
    elevation: 5,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.25,
    shadowRadius: 3.84,
  },
  urgentButton: {
    // Calm teal/blue for active check-in; keep red for true emergency actions elsewhere
    backgroundColor: colors.info,
  },
  buttonText: {
    color: colors.textOnBrand,
    fontSize: 24,
    fontWeight: 'bold',
    textAlign: 'center',
  },
  subtleText: {
    fontSize: 14,
    color: colors.textMuted,
    marginTop: 24,
    textAlign: 'center',
  },
  errorBlock: {
    alignItems: 'center',
    padding: 16,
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
    minWidth: 120,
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
