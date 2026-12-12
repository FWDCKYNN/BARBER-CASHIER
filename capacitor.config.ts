import type { CapacitorConfig } from '@capacitor/cli';

const config: CapacitorConfig = {
  appId: 'com.fwdckynn.barbercashier',
  appName: 'Barber Cashier',
  webDir: 'dist',
  android: {
    // Keep the app fully local; the app's data remains in the device browser storage.
    allowMixedContent: false,
  },
};

export default config;
