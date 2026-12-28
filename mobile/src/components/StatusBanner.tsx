import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { colors } from '../theme/colors';
import { ConnectionStatus, DeviceStatus } from '../types';

type Props = {
  connection: ConnectionStatus;
  devices?: DeviceStatus[];
  /** Optional person name for caregiver-facing device-offline copy */
  personName?: string;
};

/**
 * Plain-language offline / device-offline messaging.
 * Ring notes that device_offline signals may lag; copy avoids promising instant detection.
 */
export default function StatusBanner({ connection, devices = [], personName }: Props) {
  const offlineDevices = devices.filter((d) => d.status === 'offline');

  if (connection === 'online' && offlineDevices.length === 0) {
    return null;
  }

  const messages: string[] = [];

  if (connection === 'offline') {
    messages.push(
      "You're offline. Your check-in will be sent when you reconnect."
    );
  } else if (connection === 'error') {
    messages.push("We couldn't load this right now. Try again.");
  }

  for (const device of offlineDevices) {
    const whose = personName ? `${personName}'s ` : '';
    if (device.kind === 'camera') {
      messages.push(
        `${whose}${device.name} is offline. Still Here may miss events there until it reconnects.`
      );
    } else if (device.kind === 'bathroom_sensor') {
      messages.push(
        `${whose}${device.name} isn't reporting. The bathroom timer may not work.`
      );
    } else {
      messages.push(
        `${whose}${device.name} is offline, so check-ins may be missed until it reconnects.`
      );
    }
  }

  if (messages.length === 0) {
    return null;
  }

  const summary = messages.join(' ');

  return (
    <View
      style={styles.banner}
      accessibilityRole="alert"
      accessibilityLiveRegion="polite"
      accessibilityLabel={summary}
    >
      <Ionicons
        name="cloud-offline-outline"
        size={22}
        color={colors.offlineBannerBorder}
        accessibilityElementsHidden
        importantForAccessibility="no"
      />
      <View style={styles.textColumn}>
        {messages.map((message) => (
          <Text key={message} style={styles.text}>
            {message}
          </Text>
        ))}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  banner: {
    backgroundColor: colors.offlineBanner,
    borderBottomWidth: 1,
    borderBottomColor: colors.offlineBannerBorder,
    paddingHorizontal: 16,
    paddingVertical: 12,
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 12,
  },
  textColumn: {
    flex: 1,
    gap: 6,
  },
  text: {
    fontSize: 14,
    lineHeight: 20,
    color: colors.offlineBannerText,
    fontWeight: '600',
  },
});
