import { Language, ReactionType } from '../types/social';

export interface Translations {
  appName: string;
  tagline: string;
  nav: {
    home: string;
    friends: string;
    create: string;
    inbox: string;
    profile: string;
    notifications: string;
    settings: string;
    admin: string;
  };
  auth: {
    welcomeTitle: string;
    welcomeSubtitle: string;
    signIn: string;
    signUp: string;
    resetPassword: string;
    continueWithGoogle: string;
    explorePreview: string;
    emailLabel: string;
    passwordLabel: string;
    fullNameLabel: string;
    usernameLabel: string;
    birthYearLabel: string;
    ageConfirmLabel: string;
    forgotPasswordLink: string;
    sendResetLink: string;
    resetSent: string;
    backToSignIn: string;
    verifyEmailNotice: string;
    resendVerification: string;
    refreshStatus: string;
    previewBanner: string;
    exitPreview: string;
  };
  feed: {
    whatsOnMind: string;
    addPhotos: string;
    publishPost: string;
    publishing: string;
    visibilityPublic: string;
    visibilityFriends: string;
    visibilityPrivate: string;
    filterAll: string;
    filterFollowing: string;
    filterSaved: string;
    loadMore: string;
    noPosts: string;
    editPost: string;
    deletePost: string;
    savePost: string;
    savedPost: string;
    sharePost: string;
    reportPost: string;
    commentsTitle: string;
    writeComment: string;
    reply: string;
    replyingTo: string;
    send: string;
    cancel: string;
    saveChanges: string;
    edited: string;
    sharedLabel: string;
  };
  reactions: Record<ReactionType, string>;
  stories: {
    title: string;
    addStory: string;
    captionPlaceholder: string;
    publishStory: string;
    views: string;
    deleteStory: string;
    expiresIn24h: string;
    noStories: string;
  };
  friends: {
    title: string;
    searchPlaceholder: string;
    tabFriends: string;
    tabRequests: string;
    tabSent: string;
    tabDiscover: string;
    tabFollowing: string;
    addFriend: string;
    requested: string;
    accept: string;
    reject: string;
    cancelRequest: string;
    removeFriend: string;
    follow: string;
    following: string;
    message: string;
    suggestedUsers: string;
    emptyFriends: string;
    emptyRequests: string;
  };
  inbox: {
    title: string;
    searchConversations: string;
    selectConversation: string;
    typeMessage: string;
    online: string;
    offline: string;
    typing: string;
    delivered: string;
    seen: string;
    recordVoice: string;
    stopRecording: string;
    recording: string;
    sendImage: string;
    deleteMessage: string;
    deletedMessageText: string;
    blockUser: string;
    unblockUser: string;
    reportUser: string;
    blockedNotice: string;
  };
  profile: {
    friends: string;
    followers: string;
    following: string;
    editProfile: string;
    postsTab: string;
    savedTab: string;
    bioPlaceholder: string;
    changeAvatar: string;
    changeCover: string;
    privacyLabel: string;
  };
  notifications: {
    title: string;
    markAllRead: string;
    empty: string;
    announcements: string;
  };
  settings: {
    title: string;
    accountSection: string;
    privacySection: string;
    appearanceSection: string;
    notificationsSection: string;
    safetySection: string;
    supportSection: string;
    languageLabel: string;
    themeLabel: string;
    darkMode: string;
    lightMode: string;
    showOnlineLabel: string;
    pushNotifLabel: string;
    emailNotifLabel: string;
    blockedUsersTitle: string;
    noBlockedUsers: string;
    unblock: string;
    helpTitle: string;
    helpBody: string;
    aboutTitle: string;
    aboutBody: string;
    androidTitle: string;
    androidBody: string;
    logout: string;
    deleteAccount: string;
    deleteConfirm: string;
  };
  admin: {
    title: string;
    accessDenied: string;
    totalUsers: string;
    activeUsers: string;
    totalPosts: string;
    totalMessages: string;
    announcementTitle: string;
    announcementBody: string;
    publishAnnouncement: string;
    reportsQueue: string;
    userManagement: string;
    auditLogs: string;
    suspend: string;
    ban: string;
    restore: string;
    removePost: string;
    dismissReport: string;
    resolveReport: string;
  };
  common: {
    loading: string;
    submit: string;
    close: string;
    reportReason: string;
    reportDetails: string;
    reportSubmitted: string;
  };
}

export const TRANSLATIONS: Record<Language, Translations> = {
  en: {
    appName: 'SocialX',
    tagline: 'Connect without noise. Real-time social space for communities in English and Bengali.',
    nav: {
      home: 'Home',
      friends: 'Friends',
      create: 'Create',
      inbox: 'Inbox',
      profile: 'Profile',
      notifications: 'Alerts',
      settings: 'Settings',
      admin: 'Admin',
    },
    auth: {
      welcomeTitle: 'Welcome to SocialX',
      welcomeSubtitle: 'Sign in to share stories, connect with friends, and chat in real time.',
      signIn: 'Sign In',
      signUp: 'Create Account',
      resetPassword: 'Reset Password',
      continueWithGoogle: 'Continue with Google',
      explorePreview: 'Explore Interactive Preview',
      emailLabel: 'Email address',
      passwordLabel: 'Password',
      fullNameLabel: 'Full name',
      usernameLabel: 'Unique username',
      birthYearLabel: 'Birth year (13+ required)',
      ageConfirmLabel: 'I confirm I am at least 13 years old and agree to SocialX community safety rules.',
      forgotPasswordLink: 'Forgot password?',
      sendResetLink: 'Send Reset Email',
      resetSent: 'Password reset link sent. Check your inbox.',
      backToSignIn: 'Back to Sign In',
      verifyEmailNotice: 'Please verify your email address via the link sent to your inbox to unlock posting and messaging.',
      resendVerification: 'Resend Verification',
      refreshStatus: 'I Verified My Email',
      previewBanner: 'Interactive Preview Mode (Local Sandbox). Sign in with Firebase for live cloud sync.',
      exitPreview: 'Sign In Screen',
    },
    feed: {
      whatsOnMind: 'Share an update, thought, or photo...',
      addPhotos: 'Add Photos',
      publishPost: 'Publish Post',
      publishing: 'Publishing...',
      visibilityPublic: 'Public',
      visibilityFriends: 'Friends',
      visibilityPrivate: 'Only Me',
      filterAll: 'All Posts',
      filterFollowing: 'Friends & Following',
      filterSaved: 'Saved',
      loadMore: 'Load More Posts',
      noPosts: 'No posts match this view yet. Publish the first update above.',
      editPost: 'Edit Post',
      deletePost: 'Delete Post',
      savePost: 'Save Post',
      savedPost: 'Saved',
      sharePost: 'Share',
      reportPost: 'Report Post',
      commentsTitle: 'Comments',
      writeComment: 'Write a comment or @mention...',
      reply: 'Reply',
      replyingTo: 'Replying to',
      send: 'Send',
      cancel: 'Cancel',
      saveChanges: 'Save Changes',
      edited: 'Edited',
      sharedLabel: 'Shared a post',
    },
    reactions: {
      like: 'Like',
      love: 'Love',
      haha: 'Haha',
      wow: 'Wow',
      sad: 'Sad',
      angry: 'Angry',
    },
    stories: {
      title: 'Stories',
      addStory: 'Add Story',
      captionPlaceholder: 'Add a short caption...',
      publishStory: 'Publish 24h Story',
      views: 'views',
      deleteStory: 'Delete Story',
      expiresIn24h: 'Expires in 24h',
      noStories: 'No active stories right now.',
    },
    friends: {
      title: 'Connections',
      searchPlaceholder: 'Search people by name or @username...',
      tabFriends: 'Friends',
      tabRequests: 'Requests',
      tabSent: 'Pending',
      tabDiscover: 'Discover',
      tabFollowing: 'Following',
      addFriend: 'Add Friend',
      requested: 'Requested',
      accept: 'Accept',
      reject: 'Decline',
      cancelRequest: 'Cancel Request',
      removeFriend: 'Remove Friend',
      follow: 'Follow',
      following: 'Following',
      message: 'Message',
      suggestedUsers: 'Suggested People',
      emptyFriends: 'You have not added any friends yet. Discover people to connect with.',
      emptyRequests: 'No incoming friend requests right now.',
    },
    inbox: {
      title: 'Messenger',
      searchConversations: 'Search conversations...',
      selectConversation: 'Select a conversation or start chatting from Friends.',
      typeMessage: 'Write a message...',
      online: 'Online',
      offline: 'Offline',
      typing: 'typing...',
      delivered: 'Delivered',
      seen: 'Seen',
      recordVoice: 'Record voice message',
      stopRecording: 'Stop & attach voice',
      recording: 'Recording audio',
      sendImage: 'Send image',
      deleteMessage: 'Delete message',
      deletedMessageText: 'This message was deleted.',
      blockUser: 'Block User',
      unblockUser: 'Unblock User',
      reportUser: 'Report User',
      blockedNotice: 'You have blocked this user. Unblock from Settings or here to resume messaging.',
    },
    profile: {
      friends: 'Friends',
      followers: 'Followers',
      following: 'Following',
      editProfile: 'Edit Profile',
      postsTab: 'Posts',
      savedTab: 'Saved',
      bioPlaceholder: 'Write a short bio about yourself...',
      changeAvatar: 'Change Profile Photo',
      changeCover: 'Change Cover Photo',
      privacyLabel: 'Default Profile Privacy',
    },
    notifications: {
      title: 'Notifications',
      markAllRead: 'Mark All Read',
      empty: 'You are all caught up. New activity will appear here.',
      announcements: 'Platform Announcements',
    },
    settings: {
      title: 'Settings & Safety',
      accountSection: 'Account & Profile',
      privacySection: 'Privacy Controls',
      appearanceSection: 'Theme & Language',
      notificationsSection: 'Notification Preferences',
      safetySection: 'Blocked Users',
      supportSection: 'Help, Android & Legal',
      languageLabel: 'Display Language',
      themeLabel: 'Interface Theme',
      darkMode: 'Dark Mode',
      lightMode: 'Light Mode',
      showOnlineLabel: 'Show online activity status',
      pushNotifLabel: 'Firebase Push Notifications (FCM)',
      emailNotifLabel: 'Email activity digest',
      blockedUsersTitle: 'Blocked Accounts',
      noBlockedUsers: 'No blocked accounts.',
      unblock: 'Unblock',
      helpTitle: 'Help & Community Safety',
      helpBody: 'Report abusive posts or messages directly from any card. Users must be 13+ to create an account.',
      aboutTitle: 'About SocialX',
      aboutBody: 'SocialX is built on React, TypeScript, Firebase Authentication, Cloud Firestore, Storage, FCM, and Capacitor.',
      androidTitle: 'Android Packaging (Capacitor)',
      androidBody: 'Run `npm run build` then `npx cap add android && npx cap sync android && npx cap open android` to build the Android APK/AAB.',
      logout: 'Log Out',
      deleteAccount: 'Delete Account',
      deleteConfirm: 'Permanently delete your SocialX account and profile data? This cannot be undone.',
    },
    admin: {
      title: 'Admin Moderation Console',
      accessDenied: 'Access restricted to verified SocialX administrators.',
      totalUsers: 'Total Users',
      activeUsers: 'Active Users',
      totalPosts: 'Total Posts',
      totalMessages: 'Total Messages',
      announcementTitle: 'Announcement title',
      announcementBody: 'Write a platform-wide announcement...',
      publishAnnouncement: 'Send Announcement',
      reportsQueue: 'Reported Content & Accounts',
      userManagement: 'User Management',
      auditLogs: 'Moderation Audit Logs',
      suspend: 'Suspend',
      ban: 'Ban',
      restore: 'Restore',
      removePost: 'Remove Post',
      dismissReport: 'Dismiss',
      resolveReport: 'Mark Actioned',
    },
    common: {
      loading: 'Loading...',
      submit: 'Submit',
      close: 'Close',
      reportReason: 'Reason for report',
      reportDetails: 'Additional details (optional)',
      reportSubmitted: 'Report submitted for moderation review.',
    },
  },
  bn: {
    appName: 'SocialX',
    tagline: 'বাংলা ও ইংরেজিতে নিরাপদ, রিয়েল-টাইম সোশ্যাল নেটওয়ার্কিং প্ল্যাটফর্ম।',
    nav: {
      home: 'হোম',
      friends: 'বন্ধু',
      create: 'পোস্ট',
      inbox: 'ইনবক্স',
      profile: 'প্রোফাইল',
      notifications: 'নোটিফিকেশন',
      settings: 'সেটিংস',
      admin: 'অ্যাডমিন',
    },
    auth: {
      welcomeTitle: 'SocialX-এ স্বাগতম',
      welcomeSubtitle: 'স্টোরি শেয়ার করতে, বন্ধুদের সাথে যুক্ত হতে এবং রিয়েল-টাইম চ্যাট করতে সাইন ইন করুন।',
      signIn: 'সাইন ইন',
      signUp: 'নতুন অ্যাকাউন্ট',
      resetPassword: 'পাসওয়ার্ড রিসেট',
      continueWithGoogle: 'Google দিয়ে চালিয়ে যান',
      explorePreview: 'ইন্টারঅ্যাক্টিভ প্রিভিউ দেখুন',
      emailLabel: 'ইমেইল ঠিকানা',
      passwordLabel: 'পাসওয়ার্ড',
      fullNameLabel: 'পুরো নাম',
      usernameLabel: 'ইউনিক ইউজারনেম',
      birthYearLabel: 'জন্ম সাল (ন্যূনতম ১৩ বছর)',
      ageConfirmLabel: 'আমি নিশ্চিত করছি যে আমার বয়স কমপক্ষে ১৩ বছর এবং আমি SocialX-এর নীতিমালা মেনে চলব।',
      forgotPasswordLink: 'পাসওয়ার্ড ভুলে গেছেন?',
      sendResetLink: 'রিসেট লিংক পাঠান',
      resetSent: 'পাসওয়ার্ড রিসেট লিংক পাঠানো হয়েছে। আপনার ইনবক্স দেখুন।',
      backToSignIn: 'সাইন ইনে ফিরে যান',
      verifyEmailNotice: 'পোস্ট ও মেসেজিং চালু করতে আপনার ইমেইলে পাঠানো ভেরিফিকেশন লিংকে ক্লিক করুন।',
      resendVerification: 'পুনরায় ভেরিফিকেশন পাঠান',
      refreshStatus: 'ইমেইল ভেরিফাই সম্পন্ন হয়েছে',
      previewBanner: 'ইন্টারঅ্যাক্টিভ প্রিভিউ মোড (লোকাল স্যান্ডবক্স)। লাইভ ক্লাউড সিঙ্কের জন্য সাইন ইন করুন।',
      exitPreview: 'সাইন ইন স্ক্রিন',
    },
    feed: {
      whatsOnMind: 'আপনার অনুভূতি, ভাবনা বা ছবি শেয়ার করুন...',
      addPhotos: 'ছবি যোগ করুন',
      publishPost: 'পোস্ট প্রকাশ করুন',
      publishing: 'প্রকাশ হচ্ছে...',
      visibilityPublic: 'পাবলিক',
      visibilityFriends: 'শুধু বন্ধু',
      visibilityPrivate: 'শুধু আমি',
      filterAll: 'সকল পোস্ট',
      filterFollowing: 'বন্ধু ও ফলোয়িং',
      filterSaved: 'সেভ করা',
      loadMore: 'আরও পোস্ট দেখুন',
      noPosts: 'এখনও কোনো পোস্ট নেই। প্রথম পোস্টটি প্রকাশ করুন।',
      editPost: 'এডিট করুন',
      deletePost: 'মুছে ফেলুন',
      savePost: 'সেভ করুন',
      savedPost: 'সেভ করা হয়েছে',
      sharePost: 'শেয়ার',
      reportPost: 'রিপোর্ট করুন',
      commentsTitle: 'মন্তব্য',
      writeComment: 'মন্তব্য লিখুন বা @মেনশন করুন...',
      reply: 'উত্তর দিন',
      replyingTo: 'উত্তর দিচ্ছেন:',
      send: 'পাঠান',
      cancel: 'বাতিল',
      saveChanges: 'পরিবর্তন সংরক্ষণ',
      edited: 'সম্পাদিত',
      sharedLabel: 'একটি পোস্ট শেয়ার করেছেন',
    },
    reactions: {
      like: 'লাইক',
      love: 'লাভ',
      haha: 'হাহা',
      wow: 'ওয়াও',
      sad: 'দুঃখিত',
      angry: 'রাগ',
    },
    stories: {
      title: 'স্টোরিজ',
      addStory: 'স্টোরি যোগ করুন',
      captionPlaceholder: 'ছোট ক্যাপশন লিখুন...',
      publishStory: '২৪ ঘণ্টার স্টোরি দিন',
      views: 'ভিউ',
      deleteStory: 'স্টোরি মুছুন',
      expiresIn24h: '২৪ ঘণ্টায় মেয়াদ শেষ',
      noStories: 'এই মুহূর্তে কোনো সক্রিয় স্টোরি নেই।',
    },
    friends: {
      title: 'বন্ধু ও সংযোগ',
      searchPlaceholder: 'নাম বা @ইউজারনেম দিয়ে খুঁজুন...',
      tabFriends: 'বন্ধু',
      tabRequests: 'অনুরোধ',
      tabSent: 'পাঠানো হয়েছে',
      tabDiscover: 'খুঁজুন',
      tabFollowing: 'ফলোয়িং',
      addFriend: 'বন্ধু করুন',
      requested: 'পাঠানো হয়েছে',
      accept: 'গ্রহণ করুন',
      reject: 'প্রত্যাখ্যান',
      cancelRequest: 'অনুরোধ বাতিল',
      removeFriend: 'আনফ্রেন্ড',
      follow: 'ফলো করুন',
      following: 'ফলোয়িং',
      message: 'মেসেজ',
      suggestedUsers: 'প্রস্তাবিত ব্যবহারকারী',
      emptyFriends: 'এখনও কোনো বন্ধু নেই। নতুন মানুষের সাথে যুক্ত হোন।',
      emptyRequests: 'কোনো নতুন ফ্রেন্ড রিকোয়েস্ট নেই।',
    },
    inbox: {
      title: 'মেসেঞ্জার',
      searchConversations: 'কথোপকথন খুঁজুন...',
      selectConversation: 'চ্যাট শুরু করতে একটি কথোপকথন নির্বাচন করুন।',
      typeMessage: 'বার্তা লিখুন...',
      online: 'অনলাইন',
      offline: 'অফলাইন',
      typing: 'টাইপ করছেন...',
      delivered: 'ডেলিভার্ড',
      seen: 'সিন',
      recordVoice: 'ভয়েস মেসেজ রেকর্ড করুন',
      stopRecording: 'রেকর্ডিং বন্ধ ও পাঠান',
      recording: 'ভয়েস রেকর্ড হচ্ছে',
      sendImage: 'ছবি পাঠান',
      deleteMessage: 'বার্তা মুছুন',
      deletedMessageText: 'এই বার্তাটি মুছে ফেলা হয়েছে।',
      blockUser: 'ব্লক করুন',
      unblockUser: 'আনব্লক করুন',
      reportUser: 'রিপোর্ট করুন',
      blockedNotice: 'আপনি এই ব্যবহারকারীকে ব্লক করেছেন।',
    },
    profile: {
      friends: 'বন্ধু',
      followers: 'ফলোয়ার',
      following: 'ফলোয়িং',
      editProfile: 'প্রোফাইল এডিট',
      postsTab: 'পোস্ট',
      savedTab: 'সেভ করা',
      bioPlaceholder: 'নিজের সম্পর্কে কিছু লিখুন...',
      changeAvatar: 'প্রোফাইল ছবি বদলান',
      changeCover: 'কভার ছবি বদলান',
      privacyLabel: 'প্রোফাইল প্রাইভেসি',
    },
    notifications: {
      title: 'নোটিফিকেশন',
      markAllRead: 'সব পড়া হয়েছে',
      empty: 'কোনো নতুন নোটিফিকেশন নেই।',
      announcements: 'প্ল্যাটফর্ম ঘোষণা',
    },
    settings: {
      title: 'সেটিংস ও নিরাপত্তা',
      accountSection: 'অ্যাকাউন্ট ও প্রোফাইল',
      privacySection: 'প্রাইভেসি নিয়ন্ত্রণ',
      appearanceSection: 'থিম ও ভাষা',
      notificationsSection: 'নোটিফিকেশন সেটিংস',
      safetySection: 'ব্লক করা ব্যবহারকারী',
      supportSection: 'সহায়তা, অ্যান্ড্রয়েড ও তথ্য',
      languageLabel: 'ভাষা নির্বাচন',
      themeLabel: 'অ্যাপ থিম',
      darkMode: 'ডার্ক মোড',
      lightMode: 'লাইট মোড',
      showOnlineLabel: 'অনলাইন স্ট্যাটাস দেখান',
      pushNotifLabel: 'পুশ নোটিফিকেশন (FCM)',
      emailNotifLabel: 'ইমেইল আপডেট',
      blockedUsersTitle: 'ব্লক করা অ্যাকাউন্ট',
      noBlockedUsers: 'কেউ ব্লক করা নেই।',
      unblock: 'আনব্লক',
      helpTitle: 'সহায়তা ও নিরাপত্তা',
      helpBody: 'যেকোনো পোস্ট বা বার্তা রিপোর্ট করতে কার্ড মেনু ব্যবহার করুন। অ্যাকাউন্ট খুলতে বয়স ন্যূনতম ১৩ বছর হতে হবে।',
      aboutTitle: 'SocialX সম্পর্কে',
      aboutBody: 'React, TypeScript, Firebase, FCM এবং Capacitor দ্বারা নির্মিত আধুনিক সোশ্যাল প্ল্যাটফর্ম।',
      androidTitle: 'অ্যান্ড্রয়েড বিল্ড (Capacitor)',
      androidBody: 'অ্যান্ড্রয়েড অ্যাপ তৈরি করতে `npm run build` এবং `npx cap sync android` চালান।',
      logout: 'লগ আউট',
      deleteAccount: 'অ্যাকাউন্ট মুছে ফেলুন',
      deleteConfirm: 'আপনি কি স্থায়ীভাবে আপনার SocialX অ্যাকাউন্ট মুছে ফেলতে চান?',
    },
    admin: {
      title: 'অ্যাডমিন মডারেশন ড্যাশবোর্ড',
      accessDenied: 'শুধুমাত্র অনুমোদিত অ্যাডমিনদের জন্য সংরক্ষিত।',
      totalUsers: 'মোট ব্যবহারকারী',
      activeUsers: 'সক্রিয় ব্যবহারকারী',
      totalPosts: 'মোট পোস্ট',
      totalMessages: 'মোট বার্তা',
      announcementTitle: 'ঘোষণার শিরোনাম',
      announcementBody: 'সকল ব্যবহারকারীর জন্য ঘোষণা লিখুন...',
      publishAnnouncement: 'ঘোষণা প্রকাশ করুন',
      reportsQueue: 'রিপোর্ট পর্যালোচনা',
      userManagement: 'ব্যবহারকারী পরিচালনা',
      auditLogs: 'অ্যাডমিন অডিট লগ',
      suspend: 'সাসপেন্ড',
      ban: 'ব্যান',
      restore: 'সক্রিয় করুন',
      removePost: 'পোস্ট সরান',
      dismissReport: 'বাতিল করুন',
      resolveReport: 'ব্যবস্থা নেওয়া হয়েছে',
    },
    common: {
      loading: 'লোড হচ্ছে...',
      submit: 'জমা দিন',
      close: 'বন্ধ করুন',
      reportReason: 'রিপোর্টের কারণ',
      reportDetails: 'বিস্তারিত বিবরণ (ঐচ্ছিক)',
      reportSubmitted: 'রিপোর্ট পর্যালোচনার জন্য পাঠানো হয়েছে।',
    },
  },
};
