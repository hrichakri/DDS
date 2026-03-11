const translations = {
  en: {
    dashboard: 'Dashboard',
    protectedApps: 'Protected Apps',
    activity: 'Activity',
    sessions: 'Sessions',
    settings: 'Settings',
    logout: 'Logout',
    securityScore: 'Security Score',
    fraudAlerts: 'Fraud Alerts',
    activeDevices: 'Active Devices',
    emergencyLogout: 'Emergency Logout',
    recentActivity: 'Recent Activity',
    selectApps: 'Select Apps to Protect',
    saveChanges: 'Save Changes',
    accountFrozen: 'Account Frozen',
    unfreezeAccount: 'Unfreeze Account'
  },
  hi: {
    dashboard: 'डैशबोर्ड',
    protectedApps: 'सुरक्षित ऐप्स',
    activity: 'गतिविधि',
    sessions: 'सत्र',
    settings: 'सेटिंग्स',
    logout: 'लॉगआउट',
    securityScore: 'सुरक्षा स्कोर',
    fraudAlerts: 'धोखाधड़ी अलर्ट',
    activeDevices: 'सक्रिय डिवाइस',
    emergencyLogout: 'आपातकालीन लॉगआउट',
    recentActivity: 'हाल की गतिविधि',
    selectApps: 'सुरक्षित करने के लिए ऐप्स चुनें',
    saveChanges: 'परिवर्तन सहेजें',
    accountFrozen: 'खाता फ्रीज',
    unfreezeAccount: 'खाता अनफ्रीज करें'
  },
  bn: {
    dashboard: 'ড্যাশবোর্ড',
    protectedApps: 'সুরক্ষিত অ্যাপস',
    activity: 'কার্যকলাপ',
    sessions: 'সেশন',
    settings: 'সেটিংস',
    logout: 'লগআউট',
    securityScore: 'নিরাপত্তা স্কোর',
    fraudAlerts: 'জালিয়াতি সতর্কতা',
    activeDevices: 'সক্রিয় ডিভাইস',
    emergencyLogout: 'জরুরি লগআউট',
    recentActivity: 'সাম্প্রতিক কার্যকলাপ',
    selectApps: 'সুরক্ষার জন্য অ্যাপস নির্বাচন করুন',
    saveChanges: 'পরিবর্তন সংরক্ষণ করুন',
    accountFrozen: 'অ্যাকাউন্ট হিমায়িত',
    unfreezeAccount: 'অ্যাকাউন্ট আনফ্রিজ করুন'
  }
};

function translate(key, lang = 'en') {
  return translations[lang]?.[key] || translations.en[key] || key;
}

function applyTranslations(lang = 'en') {
  document.querySelectorAll('[data-translate]').forEach(el => {
    const key = el.getAttribute('data-translate');
    el.textContent = translate(key, lang);
  });
}
