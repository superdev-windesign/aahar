import * as Application from 'expo-application';
import * as Clipboard from 'expo-clipboard';
import { Platform } from 'react-native';

const CODE = /^[A-Z0-9]{6}$/;

/**
 * Android: the invite code a cook carried into the Play Store (the invite page adds
 * referrer=code%3DXXXXXX to the store link). Read once, on first launch; no prompt.
 */
export async function codeFromInstall(): Promise<string> {
  if (Platform.OS !== 'android') return '';
  try {
    const ref = await Application.getInstallReferrerAsync();
    const code = new URLSearchParams(ref).get('code')?.toUpperCase() ?? '';
    return CODE.test(code) ? code : '';
  } catch { return ''; }
}

/**
 * iPhone: the invite page copies "AAHAR-XXXXXX" before sending her to the App Store. Read only
 * on the cook's join screen, so families never see iPhone's "Allow paste" prompt.
 */
export async function codeFromClipboard(): Promise<string> {
  if (Platform.OS !== 'ios') return '';
  try {
    if (!(await Clipboard.hasStringAsync())) return '';
    const m = (await Clipboard.getStringAsync()).trim().match(/^AAHAR-([A-Z0-9]{6})$/i);
    return m ? m[1].toUpperCase() : '';
  } catch { return ''; }
}
