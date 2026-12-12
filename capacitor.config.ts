import type { CapacitorConfig } from '@capacitor/cli'

const config: CapacitorConfig = {
  appId: 'com.fwdckynn.barbercashier',
  appName: 'Barber Cashier',
  webDir: 'dist',
  android: {
    allowMixedContent: false,
  },
}

export default config
