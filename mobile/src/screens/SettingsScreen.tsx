import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  ActivityIndicator,
  TextInput,
  Alert,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import {
  mockSettings,
  mockConnectionStatus,
} from '../services/mockData';
import { Settings, EmergencyContact, DeviceStatus } from '../types';
import { colors } from '../theme/colors';
import StatusBanner from '../components/StatusBanner';

export default function SettingsScreen() {
  const [settings, setSettings] = useState<Settings | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [editingEscalation, setEditingEscalation] = useState(false);
  const [editingBathroom, setEditingBathroom] = useState(false);

  useEffect(() => {
    loadSettings();
  }, []);

  const loadSettings = async () => {
    try {
      await new Promise((resolve) => setTimeout(resolve, 500));
      setSettings(mockSettings);
    } catch (error) {
      console.error('Failed to load settings:', error);
    } finally {
      setLoading(false);
    }
  };

  const saveSettings = async () => {
    try {
      setSaving(true);
      await new Promise((resolve) => setTimeout(resolve, 1000));
      Alert.alert('Success', 'Settings saved successfully');
    } catch (error) {
      Alert.alert('Error', 'Failed to save settings');
    } finally {
      setSaving(false);
    }
  };

  const formatTime = (seconds: number) => {
    const minutes = Math.floor(seconds / 60);
    return `${minutes} minutes`;
  };

  const updateEscalationTime = (minutes: string) => {
    const mins = parseInt(minutes, 10);
    if (!isNaN(mins) && mins > 0) {
      setSettings((prev) =>
        prev ? { ...prev, escalationTimeLimit: mins * 60 } : null
      );
    }
  };

  const updateBathroomTime = (minutes: string) => {
    const mins = parseInt(minutes, 10);
    if (!isNaN(mins) && mins > 0) {
      setSettings((prev) =>
        prev ? { ...prev, bathroomTimeLimit: mins * 60 } : null
      );
    }
  };

  const deviceStatusLabel = (device: DeviceStatus) => {
    if (device.status === 'online') return 'Online';
    if (device.status === 'offline') return 'Offline';
    return 'Status unknown';
  };

  const renderContact = (contact: EmergencyContact) => (
    <View
      key={contact.id}
      style={styles.contactCard}
      accessibilityLabel={`${contact.name}, ${contact.relationship}, priority ${contact.priority}, ${contact.phone}`}
    >
      <View style={styles.contactHeader}>
        <View style={styles.priorityBadge}>
          <Text style={styles.priorityText}>{contact.priority}</Text>
        </View>
        <View style={styles.contactInfo}>
          <Text style={styles.contactName}>{contact.name}</Text>
          <Text style={styles.contactRelationship}>{contact.relationship}</Text>
        </View>
      </View>
      <View style={styles.contactDetails}>
        <View style={styles.contactDetailRow}>
          <Ionicons
            name="call-outline"
            size={16}
            color={colors.textSecondary}
            accessibilityElementsHidden
            importantForAccessibility="no"
          />
          <Text style={styles.contactDetailText}>{contact.phone}</Text>
        </View>
        {contact.email && (
          <View style={styles.contactDetailRow}>
            <Ionicons
              name="mail-outline"
              size={16}
              color={colors.textSecondary}
              accessibilityElementsHidden
              importantForAccessibility="no"
            />
            <Text style={styles.contactDetailText}>{contact.email}</Text>
          </View>
        )}
      </View>
    </View>
  );

  if (loading) {
    return (
      <View style={styles.centerContainer}>
        <ActivityIndicator
          size="large"
          color={colors.brand}
          accessibilityLabel="Loading settings"
        />
      </View>
    );
  }

  if (!settings) {
    return (
      <View style={styles.centerContainer}>
        <Text style={styles.errorText}>Failed to load settings</Text>
      </View>
    );
  }

  const devices = settings.devices ?? [];

  return (
    <View style={styles.screen}>
      <StatusBanner connection={mockConnectionStatus} devices={devices} />
      <ScrollView style={styles.container} contentContainerStyle={styles.content}>
        <View style={styles.section}>
          <Text style={styles.sectionTitle} accessibilityRole="header">
            Escalation Settings
          </Text>
          <TouchableOpacity
            style={styles.settingRow}
            onPress={() => setEditingEscalation(true)}
            accessibilityRole="button"
            accessibilityLabel={`Time before emergency contacts, currently ${formatTime(settings.escalationTimeLimit)}`}
            accessibilityHint="Double tap to edit the wait time in minutes"
          >
            <View style={styles.settingInfo}>
              <Text style={styles.settingLabel}>Time before emergency contacts</Text>
              <Text style={styles.settingDescription}>
                How long to wait for your response before alerting contacts
              </Text>
              <Text style={styles.editHint}>Tap to edit</Text>
            </View>
            {editingEscalation ? (
              <View style={styles.inputContainer}>
                <TextInput
                  style={styles.input}
                  keyboardType="numeric"
                  defaultValue={(settings.escalationTimeLimit / 60).toString()}
                  onChangeText={updateEscalationTime}
                  onBlur={() => setEditingEscalation(false)}
                  autoFocus
                  accessibilityLabel="Escalation time in minutes"
                />
                <Text style={styles.inputUnit}>min</Text>
              </View>
            ) : (
              <Text style={styles.settingValue}>
                {formatTime(settings.escalationTimeLimit)}
              </Text>
            )}
          </TouchableOpacity>
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle} accessibilityRole="header">
            Bathroom Safety Timer
          </Text>
          <TouchableOpacity
            style={styles.settingRow}
            onPress={() => setEditingBathroom(true)}
            accessibilityRole="button"
            accessibilityLabel={`Bathroom check-in window, currently ${formatTime(settings.bathroomTimeLimit)}`}
            accessibilityHint="Double tap to edit the check-in window in minutes"
          >
            <View style={styles.settingInfo}>
              <Text style={styles.settingLabel}>Check-in window</Text>
              <Text style={styles.settingDescription}>
                We'll check in if bathroom sensor shows no exit after this time
              </Text>
              <Text style={styles.editHint}>Tap to edit</Text>
            </View>
            {editingBathroom ? (
              <View style={styles.inputContainer}>
                <TextInput
                  style={styles.input}
                  keyboardType="numeric"
                  defaultValue={(settings.bathroomTimeLimit / 60).toString()}
                  onChangeText={updateBathroomTime}
                  onBlur={() => setEditingBathroom(false)}
                  autoFocus
                  accessibilityLabel="Bathroom check-in window in minutes"
                />
                <Text style={styles.inputUnit}>min</Text>
              </View>
            ) : (
              <Text style={styles.settingValue}>
                {formatTime(settings.bathroomTimeLimit)}
              </Text>
            )}
          </TouchableOpacity>
        </View>

        <View style={styles.section}>
          <View style={styles.sectionHeader}>
            <Text style={styles.sectionTitle} accessibilityRole="header">
              Emergency Contacts
            </Text>
            <TouchableOpacity
              style={styles.iconButton}
              onPress={() => Alert.alert('Add Contact', 'Contact form coming soon')}
              accessibilityRole="button"
              accessibilityLabel="Add emergency contact"
              accessibilityHint="Contact form coming soon"
            >
              <Ionicons name="add-circle" size={28} color={colors.brand} />
            </TouchableOpacity>
          </View>
          <Text style={styles.sectionDescription}>
            Contacts are notified in priority order
          </Text>
          {settings.emergencyContacts.map(renderContact)}
        </View>

        <View style={styles.section}>
          <View style={styles.sectionHeader}>
            <Text style={styles.sectionTitle} accessibilityRole="header">
              Devices
            </Text>
            <TouchableOpacity
              style={styles.iconButton}
              onPress={() =>
                Alert.alert('Connect Device', 'Device pairing coming soon')
              }
              accessibilityRole="button"
              accessibilityLabel="Connect Ring device"
              accessibilityHint="Device pairing coming soon"
            >
              <Ionicons name="link-outline" size={24} color={colors.brand} />
            </TouchableOpacity>
          </View>
          {devices.length === 0 ? (
            <Text style={styles.settingDescription}>No devices connected</Text>
          ) : (
            devices.map((device) => (
              <View
                key={device.id}
                style={styles.deviceRow}
                accessibilityLabel={`${device.name}, ${deviceStatusLabel(device)}`}
              >
                <View style={styles.settingInfo}>
                  <Text style={styles.settingLabel}>{device.name}</Text>
                  <Text
                    style={[
                      styles.deviceStatus,
                      device.status === 'offline' && styles.deviceOffline,
                    ]}
                  >
                    {deviceStatusLabel(device)}
                  </Text>
                </View>
                <View
                  style={[
                    styles.statusDot,
                    {
                      backgroundColor:
                        device.status === 'online'
                          ? colors.brand
                          : device.status === 'offline'
                            ? colors.danger
                            : colors.textMuted,
                    },
                  ]}
                  accessibilityElementsHidden
                  importantForAccessibility="no"
                />
              </View>
            ))
          )}
        </View>

        <TouchableOpacity
          style={[styles.saveButton, saving && styles.saveButtonDisabled]}
          onPress={saveSettings}
          disabled={saving}
          accessibilityRole="button"
          accessibilityLabel="Save settings"
          accessibilityState={{ disabled: saving, busy: saving }}
        >
          {saving ? (
            <ActivityIndicator color={colors.textOnBrand} />
          ) : (
            <>
              <Ionicons
                name="save-outline"
                size={20}
                color={colors.textOnBrand}
                accessibilityElementsHidden
                importantForAccessibility="no"
              />
              <Text style={styles.saveButtonText}>Save Settings</Text>
            </>
          )}
        </TouchableOpacity>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: colors.backgroundMuted,
  },
  container: {
    flex: 1,
    backgroundColor: colors.backgroundMuted,
  },
  content: {
    paddingBottom: 32,
  },
  centerContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  errorText: {
    fontSize: 16,
    color: colors.danger,
  },
  section: {
    backgroundColor: colors.background,
    padding: 16,
    marginTop: 12,
  },
  sectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 8,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: colors.textPrimary,
    marginBottom: 12,
  },
  sectionDescription: {
    fontSize: 14,
    color: colors.textSecondary,
    marginBottom: 12,
  },
  settingRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    minHeight: 56,
    paddingVertical: 12,
  },
  settingInfo: {
    flex: 1,
    marginRight: 16,
  },
  settingLabel: {
    fontSize: 16,
    fontWeight: '600',
    color: colors.textPrimary,
    marginBottom: 4,
  },
  settingDescription: {
    fontSize: 13,
    color: colors.textSecondary,
    lineHeight: 18,
  },
  editHint: {
    fontSize: 12,
    color: colors.textMuted,
    marginTop: 6,
  },
  settingValue: {
    fontSize: 16,
    fontWeight: '700',
    color: colors.brand,
    minWidth: 48,
    minHeight: 48,
    textAlign: 'right',
    textAlignVertical: 'center',
    paddingVertical: 12,
  },
  inputContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    minHeight: 48,
  },
  input: {
    borderWidth: 1,
    borderColor: colors.brand,
    borderRadius: 4,
    padding: 8,
    width: 64,
    minHeight: 48,
    textAlign: 'center',
    fontSize: 16,
    color: colors.textPrimary,
  },
  inputUnit: {
    fontSize: 14,
    color: colors.textSecondary,
    marginLeft: 4,
  },
  iconButton: {
    minWidth: 48,
    minHeight: 48,
    alignItems: 'center',
    justifyContent: 'center',
  },
  deviceRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    minHeight: 56,
    paddingVertical: 10,
    borderTopWidth: StyleSheet.hairlineWidth,
    borderTopColor: colors.border,
  },
  deviceStatus: {
    fontSize: 14,
    color: colors.brand,
    fontWeight: '600',
  },
  deviceOffline: {
    color: colors.danger,
  },
  statusDot: {
    width: 12,
    height: 12,
    borderRadius: 6,
  },
  contactCard: {
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 8,
    padding: 12,
    marginBottom: 12,
  },
  contactHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 8,
  },
  priorityBadge: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: colors.brand,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 12,
  },
  priorityText: {
    color: colors.textOnBrand,
    fontSize: 16,
    fontWeight: 'bold',
  },
  contactInfo: {
    flex: 1,
  },
  contactName: {
    fontSize: 16,
    fontWeight: '600',
    color: colors.textPrimary,
  },
  contactRelationship: {
    fontSize: 14,
    color: colors.textSecondary,
  },
  contactDetails: {
    marginLeft: 44,
  },
  contactDetailRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 4,
  },
  contactDetailText: {
    fontSize: 14,
    color: colors.textSecondary,
    marginLeft: 8,
  },
  saveButton: {
    backgroundColor: colors.brand,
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
  saveButtonDisabled: {
    opacity: 0.6,
  },
  saveButtonText: {
    color: colors.textOnBrand,
    fontSize: 16,
    fontWeight: 'bold',
    marginLeft: 8,
  },
});
