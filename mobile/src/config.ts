// Build-time configuration. EXPO_PUBLIC_* values come from mobile/.env (or EAS build env) and are bundled
// into the app — they are not secret. See .env.example.
import Constants from 'expo-constants';
import type { Settings } from './store/app';

/** Backend the app uses out of the box, e.g. https://api.altynminut.tm or http://192.168.0.10:3001. */
export const BUILD_API_URL = (process.env.EXPO_PUBLIC_API_URL ?? '').trim();

/** Caller account this device uses until someone signs in with another one (Settings → Account). */
export const DEFAULT_PATIENT_ID = (process.env.EXPO_PUBLIC_DEFAULT_PATIENT_ID ?? '').trim() || 'patient-1';
export const DEFAULT_PATIENT_PIN = (process.env.EXPO_PUBLIC_DEFAULT_PATIENT_PIN ?? '').trim() || '2026';

export const APP_VERSION = Constants.expoConfig?.version ?? '1.0.0';

/**
 * Server the app talks to: a manual override from developer settings, else the build default.
 * 'local' forces the on-phone simulation even when the build has a backend.
 */
export function effectiveServerUrl(s: Pick<Settings, 'serverUrl'>): string {
  const manual = s.serverUrl.trim();
  if (manual === 'local') return '';
  return manual || BUILD_API_URL;
}
