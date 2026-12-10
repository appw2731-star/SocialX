import { initializeApp } from 'firebase/app';
import { getMessaging, onBackgroundMessage } from 'firebase/messaging/sw';

// Replace with your web app's Firebase configuration or inject via build pipeline
const firebaseConfig = {
  projectId: 'gen-lang-client-0439543092',
  appId: '1:1053029385271:web:8a4302b39badeb57d96bb2',
  messagingSenderId: '1053029385271',
};

const app = initializeApp(firebaseConfig);
const messaging = getMessaging(app);

onBackgroundMessage(messaging, (payload) => {
  const title = payload.notification?.title || 'SocialX';
  const options = {
    body: payload.notification?.body || 'You have a new notification',
    icon: '/src/assets/images/socialx_logo_1796882591705.jpg',
  };
  self.registration.showNotification(title, options);
});
