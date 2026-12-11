import type { ConfigContext, ExpoConfig } from 'expo/config';

/**
 * Adds app links on top of app.json, so the cook invite link https://<domain>/c/CODE opens the
 * installed app instead of the browser. The domain is APP_LINK_DOMAIN, or the server in
 * EXPO_PUBLIC_API_URL. It only works in a real (EAS) build, never in Expo Go, and only once the
 * server serves the matching files (see APPLE_TEAM_ID and ANDROID_SHA256 in server/.env.example).
 */
export default ({ config }: ConfigContext): ExpoConfig => {
  const api = process.env.EXPO_PUBLIC_API_URL ?? '';
  const domain = process.env.APP_LINK_DOMAIN || (api ? new URL(api).host : '');
  if (!domain) return config as ExpoConfig;
  return {
    ...config,
    ios: { ...config.ios, associatedDomains: [`applinks:${domain}`] },
    android: {
      ...config.android,
      intentFilters: [{
        action: 'VIEW', autoVerify: true, category: ['BROWSABLE', 'DEFAULT'],
        data: [{ scheme: 'https', host: domain, pathPrefix: '/c/' }],
      }],
    },
  } as ExpoConfig;
};
