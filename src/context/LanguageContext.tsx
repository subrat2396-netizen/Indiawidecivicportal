import React, { createContext, useContext, useState } from 'react';

export type SupportedLanguage = 'en' | 'hi';

interface LanguageContextType {
  language: SupportedLanguage;
  setLanguage: (lang: SupportedLanguage) => void;
  t: (key: string) => string;
}

const TRANSLATIONS: Record<SupportedLanguage, Record<string, string>> = {
  en: {
    'brand.name': 'Fix My City',
    'brand.tagline': 'India-Wide Civic Problem Resolution Platform',
    'nav.home': 'Home',
    'nav.explore': 'Explore Issues',
    'nav.report': 'Report Problem',
    'nav.dashboard': 'Dashboard',
    'nav.news': 'City News',
    'nav.analytics': 'Public Analytics',
    'nav.notifications': 'Notifications',
    'nav.login': 'Sign In',
    'nav.register': 'Register',
    'cta.report_problem': 'Report a Problem',
    'cta.explore_issues': 'Explore City Issues',
    'cta.view_news': 'View City News',
    'cta.upvote': 'Upvote Issue',
    'filter.all': 'All',
    'filter.city': 'City',
    'filter.category': 'Category',
    'filter.status': 'Status',
    'filter.severity': 'Severity',
    'category.roads': 'Roads & Potholes',
    'category.streetlights': 'Street Lights',
    'category.garbage': 'Garbage & Waste',
    'category.drainage': 'Drainage & Sewage',
    'category.water_supply': 'Water Supply',
    'category.sanitation': 'Sanitation',
    'category.public_infrastructure': 'Public Infrastructure',
    'category.other': 'Other Issues',
    'status.submitted': 'Submitted',
    'status.under_review': 'Under Review',
    'status.verified': 'Verified',
    'status.assigned': 'Assigned',
    'status.in_progress': 'In Progress',
    'status.resolved': 'Resolved',
    'status.reopened': 'Reopened',
    'status.rejected': 'Rejected',
    'status.closed': 'Closed',
    'city.change': 'Change City',
    'city.detect': 'Use My Current Location',
    'demo.notice': 'Demo Mode Active — Mock Services Only',
  },
  hi: {
    'brand.name': 'फिक्स माय सिटी',
    'brand.tagline': 'अखिल भारतीय नागरिक समस्या समाधान मंच',
    'nav.home': 'मुखपृष्ठ',
    'nav.explore': 'समस्याएं देखें',
    'nav.report': 'समस्या दर्ज करें',
    'nav.dashboard': 'डैशबोर्ड',
    'nav.news': 'नगर समाचार',
    'nav.analytics': 'सार्वजनिक आंकड़े',
    'nav.notifications': 'सूचनाएं',
    'nav.login': 'लॉग इन',
    'nav.register': 'पंजीकरण',
    'cta.report_problem': 'समस्या दर्ज करें',
    'cta.explore_issues': 'शहर की समस्याएं देखें',
    'cta.view_news': 'नगर समाचार देखें',
    'cta.upvote': 'समर्थन दें',
    'filter.all': 'सभी',
    'filter.city': 'शहर',
    'filter.category': 'श्रेणी',
    'filter.status': 'स्थिति',
    'filter.severity': 'गंभीरता',
    'category.roads': 'सड़कें और गड्ढे',
    'category.streetlights': 'स्ट्रीट लाइट',
    'category.garbage': 'कचरा और सफाई',
    'category.drainage': 'नाली और सीवरेज',
    'category.water_supply': 'जल आपूर्ति',
    'category.sanitation': 'स्वच्छता',
    'category.public_infrastructure': 'सार्वजनिक बुनियादी ढांचा',
    'category.other': 'अन्य मुद्दे',
    'status.submitted': 'दर्ज की गई',
    'status.under_review': 'समीक्षाधीन',
    'status.verified': 'सत्यापित',
    'status.assigned': 'कार्य सौंपा गया',
    'status.in_progress': 'प्रगति पर',
    'status.resolved': 'समाधान हो गया',
    'status.reopened': 'पुनः खोली गई',
    'status.rejected': 'अस्वीकृत',
    'status.closed': 'बंद',
    'city.change': 'शहर बदलें',
    'city.detect': 'मेरा वर्तमान स्थान उपयोग करें',
    'demo.notice': 'डेमो मोड सक्रिय — केवल सिमुलेशन डेटा',
  },
};

const LanguageContext = createContext<LanguageContextType | undefined>(undefined);

export const LanguageProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [language, setLanguageState] = useState<SupportedLanguage>(() => {
    const saved = localStorage.getItem('fmc_lang');
    return (saved as SupportedLanguage) || 'en';
  });

  const setLanguage = (lang: SupportedLanguage) => {
    setLanguageState(lang);
    localStorage.setItem('fmc_lang', lang);
  };

  const t = (key: string): string => {
    return TRANSLATIONS[language]?.[key] || TRANSLATIONS.en[key] || key;
  };

  return (
    <LanguageContext.Provider value={{ language, setLanguage, t }}>
      {children}
    </LanguageContext.Provider>
  );
};

export function useLanguage() {
  const context = useContext(LanguageContext);
  if (!context) throw new Error('useLanguage must be used within LanguageProvider');
  return context;
}
