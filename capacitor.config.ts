const config = {
  appId: 'com.socialx.app',
  appName: 'SocialX',
  webDir: 'dist',
  server: {
    androidScheme: 'https',
  },
  plugins: {
    PushNotifications: {
      presentationOptions: ['badge', 'sound', 'alert'],
    },
    SplashScreen: {
      launchShowDuration: 1500,
      backgroundColor: '#05060a',
      showSpinner: false,
    },
  },
};

export default config;
