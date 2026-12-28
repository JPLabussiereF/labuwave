import type { CapacitorConfig } from '@capacitor/cli';

const config: CapacitorConfig = {
  appId: 'com.labussiere.labuwave',
  appName: 'Labuwave',
  webDir: 'dist/labuwave/browser',
  backgroundColor: '#1d0b36',
  plugins: {
    SystemBars: { style: 'DARK' },
  },
};

export default config;
