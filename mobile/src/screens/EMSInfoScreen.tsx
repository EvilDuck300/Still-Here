import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  ActivityIndicator,
  TouchableOpacity,
  Alert,
  Linking,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { mockMedicationInfo, mockUser, mockEvents } from '../services/mockData';
import { MedicationInfo, Event } from '../types';
import { colors } from '../theme/colors';
import { formatEventTypeLabel } from '../utils/eventLabels';

export default function EMSInfoScreen() {
  const [medicationInfo, setMedicationInfo] = useState<MedicationInfo | null>(null);
  const [currentEvent, setCurrentEvent] = useState<Event | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadEMSInfo();
  }, []);

  const loadEMSInfo = async () => {
    try {
      await new Promise((resolve) => setTimeout(resolve, 500));
      setMedicationInfo(mockMedicationInfo);
      const recentEvent = mockEvents[0];
      setCurrentEvent(recentEvent);
    } catch (error) {
      console.error('Failed to load EMS info:', error);
    } finally {
      setLoading(false);
    }
  };

  const formatDuration = (seconds: number) => {
    const minutes = Math.floor(seconds / 60);
    const secs = seconds % 60;
    if (minutes > 0) {
      return `${minutes} min ${secs} sec`;
    }
    return `${secs} sec`;
  };

  const eventStatusLine = (event: Event) => {
    if (event.status === 'user_ok' || event.userResponse === 'acknowledged') {
      return 'Most recent event · Resolved, user confirmed okay';
    }
    if (event.status === 'checking_in' || event.status === 'detected') {
      return 'Ongoing · check-in in progress';
    }
    if (event.status === 'escalated') {
      return 'Most recent event · Contacts were notified';
    }
    return 'Most recent event';
  };

  /**
   * Product rule: Still Here never calls 911 without a person confirming.
   * This opens the phone dialer only after the user confirms in the dialog.
   * It does not auto-dial. Team can change this behavior later.
   */
  const handleCall911 = () => {
    Alert.alert(
      'Call 911?',
      'Still Here will open your phone dialer. You place the call. The app will not dial 911 by itself.',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Open dialer',
          style: 'destructive',
          onPress: () => {
            Linking.openURL('tel:911').catch((error) => {
              console.error('Failed to open dialer:', error);
              Alert.alert(
                'Could not open dialer',
                'Please dial 911 on your phone if this is an emergency.'
              );
            });
          },
        },
      ]
    );
  };

  if (loading) {
    return (
      <View style={styles.centerContainer}>
        <ActivityIndicator
          size="large"
          color={colors.brand}
          accessibilityLabel="Loading emergency information"
        />
      </View>
    );
  }

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content}>
      <View
        style={styles.warningBanner}
        accessibilityRole="header"
        accessibilityLabel="For emergency responders"
      >
        <Ionicons
          name="medical"
          size={24}
          color={colors.textOnDanger}
          accessibilityElementsHidden
          importantForAccessibility="no"
        />
        <Text style={styles.warningText}>For Emergency Responders</Text>
      </View>

      <Text style={styles.disclaimer}>
        Still Here is not a medical device. Information below is provided by the user.
      </Text>

      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Patient Information</Text>
        <View style={styles.infoRow}>
          <Text style={styles.label}>Name:</Text>
          <Text style={styles.value}>{mockUser.name}</Text>
        </View>
      </View>

      {currentEvent && (
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Most Recent Event</Text>
          <Text style={styles.eventStatus}>{eventStatusLine(currentEvent)}</Text>
          <View style={styles.infoRow}>
            <Text style={styles.label}>Type:</Text>
            <Text style={[styles.value, styles.eventType]}>
              {formatEventTypeLabel(currentEvent.type)}
            </Text>
          </View>
          <View style={styles.infoRow}>
            <Text style={styles.label}>Duration:</Text>
            <Text style={styles.value}>{formatDuration(currentEvent.duration)}</Text>
          </View>
          <View style={styles.infoRow}>
            <Text style={styles.label}>Location:</Text>
            <Text style={styles.value}>{currentEvent.location}</Text>
          </View>
          <View style={styles.infoRow}>
            <Text style={styles.label}>Time:</Text>
            <Text style={styles.value}>
              {new Date(currentEvent.timestamp).toLocaleString()}
            </Text>
          </View>
        </View>
      )}

      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Allergies</Text>
        {medicationInfo?.allergies.map((allergy, index) => (
          <View key={index} style={styles.listItem}>
            <Ionicons
              name="alert-circle-outline"
              size={16}
              color={colors.danger}
              accessibilityElementsHidden
              importantForAccessibility="no"
            />
            <Text style={[styles.listText, styles.allergy]}>{allergy}</Text>
          </View>
        ))}
      </View>

      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Rescue Medications</Text>
        {medicationInfo?.rescueMedications.map((med, index) => (
          <View key={index} style={styles.listItem}>
            <Ionicons
              name="warning-outline"
              size={16}
              color={colors.warning}
              accessibilityElementsHidden
              importantForAccessibility="no"
            />
            <Text style={[styles.listText, styles.rescueMed]}>{med}</Text>
          </View>
        ))}
      </View>

      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Current Medications</Text>
        {medicationInfo?.currentMedications.map((med, index) => (
          <View key={index} style={styles.listItem}>
            <Ionicons
              name="medical-outline"
              size={16}
              color={colors.brand}
              accessibilityElementsHidden
              importantForAccessibility="no"
            />
            <Text style={styles.listText}>{med}</Text>
          </View>
        ))}
      </View>

      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Medical History</Text>
        {medicationInfo?.medicalHistory.map((item, index) => (
          <View key={index} style={styles.listItem}>
            <Ionicons
              name="document-text-outline"
              size={16}
              color={colors.textSecondary}
              accessibilityElementsHidden
              importantForAccessibility="no"
            />
            <Text style={styles.listText}>{item}</Text>
          </View>
        ))}
      </View>

      <TouchableOpacity
        style={styles.callButton}
        onPress={handleCall911}
        accessibilityRole="button"
        accessibilityLabel="Call 911"
        accessibilityHint="Asks for confirmation, then opens the phone dialer. The app does not dial by itself."
      >
        <Ionicons
          name="call"
          size={24}
          color={colors.textOnDanger}
          accessibilityElementsHidden
          importantForAccessibility="no"
        />
        <Text style={styles.callButtonText}>CALL 911</Text>
      </TouchableOpacity>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
  },
  content: {
    paddingBottom: 32,
  },
  centerContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  warningBanner: {
    backgroundColor: colors.danger,
    padding: 16,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
  },
  warningText: {
    color: colors.textOnDanger,
    fontSize: 18,
    fontWeight: 'bold',
    marginLeft: 8,
  },
  disclaimer: {
    fontSize: 13,
    color: colors.textMuted,
    paddingHorizontal: 16,
    paddingTop: 12,
    lineHeight: 18,
  },
  section: {
    padding: 16,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: colors.textPrimary,
    marginBottom: 12,
  },
  eventStatus: {
    fontSize: 14,
    fontWeight: '600',
    color: colors.textSecondary,
    marginBottom: 12,
  },
  infoRow: {
    flexDirection: 'row',
    marginBottom: 8,
  },
  label: {
    fontSize: 16,
    fontWeight: '600',
    color: colors.textSecondary,
    width: 100,
  },
  value: {
    fontSize: 16,
    color: colors.textPrimary,
    flex: 1,
  },
  eventType: {
    fontWeight: 'bold',
    color: colors.danger,
  },
  listItem: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 8,
    paddingVertical: 4,
  },
  listText: {
    fontSize: 15,
    color: colors.textPrimary,
    marginLeft: 8,
    flex: 1,
  },
  rescueMed: {
    fontWeight: '600',
  },
  allergy: {
    fontWeight: '700',
    color: colors.danger,
  },
  callButton: {
    backgroundColor: colors.danger,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    minHeight: 56,
    padding: 16,
    margin: 16,
    borderRadius: 8,
    elevation: 3,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.25,
    shadowRadius: 3.84,
  },
  callButtonText: {
    color: colors.textOnDanger,
    fontSize: 18,
    fontWeight: 'bold',
    marginLeft: 8,
  },
});
