/**
 * Accessible color tokens for Still Here mobile UI.
 * Targets WCAG 2.2 AA contrast (4.5:1 normal text, 3:1 large text / UI).
 * Brand green is darkened so white-on-green and green-on-white both pass.
 */
export const colors = {
  brand: '#2E7D32',
  brandLight: '#E8F5E9',
  brandMuted: '#1B5E20',

  danger: '#C62828',
  dangerLight: '#FFEBEE',
  warning: '#E65100',
  warningLight: '#FFF3E0',
  info: '#1565C0',
  infoLight: '#E3F2FD',

  textPrimary: '#333333',
  textSecondary: '#595959',
  textMuted: '#767676',
  textOnBrand: '#FFFFFF',
  textOnDanger: '#FFFFFF',

  background: '#FFFFFF',
  backgroundMuted: '#F5F5F5',
  border: '#E0E0E0',

  badgeOkBg: '#E8F5E9',
  badgeOkText: '#1B5E20',
  badgeWarnBg: '#FFF3E0',
  badgeWarnText: '#E65100',
  badgeDangerBg: '#FFEBEE',
  badgeDangerText: '#C62828',
  badgeInfoBg: '#E3F2FD',
  badgeInfoText: '#1565C0',

  unread: '#1565C0',
  offlineBanner: '#FFF3E0',
  offlineBannerBorder: '#E65100',
  offlineBannerText: '#BF360C',
} as const;
