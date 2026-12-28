import { Event } from '../types';

/**
 * User-facing labels that avoid diagnosis-like wording.
 * Internal event type values (e.g. "seizure") stay in data; only display copy changes.
 */
export function formatEventTypeLabel(type: Event['type']): string {
  switch (type) {
    case 'fall':
      return 'Possible fall';
    case 'seizure':
      return 'Unusual movement';
    case 'inactivity':
      return 'Inactivity check-in';
    case 'bathroom_timeout':
      return 'Bathroom check-in';
    default:
      return 'Check-in';
  }
}

export function formatEventStatusLabel(status: Event['status']): string {
  switch (status) {
    case 'user_ok':
      return 'You confirmed okay';
    case 'escalated':
      return 'Contacts notified';
    case 'checking_in':
      return 'Checking in';
    case 'detected':
      return 'Detected';
    case 'resolved':
      return 'Resolved';
    default:
      return status;
  }
}

export function formatCheckInReason(type?: Event['type']): string {
  switch (type) {
    case 'fall':
      return 'Something that might have been a fall';
    case 'seizure':
      return 'Unusual movement detected';
    case 'inactivity':
      return "Haven't heard from you";
    case 'bathroom_timeout':
      return 'Checking on you';
    default:
      return 'Checking on you';
  }
}
