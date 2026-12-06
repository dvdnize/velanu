import type { CapacitorConfig } from '@capacitor/cli';

const config: CapacitorConfig = {
  appId: 'com.velanu.learn',
  appName: 'Velanu',
  webDir: 'dist',
  android: {
    backgroundColor: '#f3ecdf',
  },
  server: {
    androidScheme: 'https',
  },
};

export default config;
