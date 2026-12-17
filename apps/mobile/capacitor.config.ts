import type { CapacitorConfig } from '@capacitor/cli';

const config: CapacitorConfig = {
  appId: 'app.asapgo.mobile',
  appName: 'ASAP GO',
  webDir: 'dist',
  backgroundColor: '#08090b',
  plugins: {
    // Light status and navigation bar icons, for the dark app.
    SystemBars: { style: 'DARK' },
    SplashScreen: { launchShowDuration: 600, backgroundColor: '#08090b', showSpinner: false },
  },
};
export default config;
