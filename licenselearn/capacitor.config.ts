import type { CapacitorConfig } from '@capacitor/cli';

const config: CapacitorConfig = {
  appId: 'com.licenselearn.app',
  appName: 'LicenseLearn',
  webDir: 'dist',
  server: {
    androidScheme: 'https',
  },
  android: {
    backgroundColor: '#0B1B3B',
    allowMixedContent: false,
  },
};

export default config;
