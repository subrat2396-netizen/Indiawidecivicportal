import React from 'react';
import { useLanguage, SupportedLanguage } from '@/context/LanguageContext';
import { Globe } from 'lucide-react';

export const LanguageToggle: React.FC = () => {
  const { language, setLanguage } = useLanguage();

  return (
    <div className="flex items-center gap-1 bg-slate-100 dark:bg-slate-800 rounded-lg p-0.5 text-xs font-medium">
      <span className="p-1 text-slate-400">
        <Globe className="w-3.5 h-3.5" />
      </span>
      <button
        onClick={() => setLanguage('en')}
        className={`px-2 py-1 rounded-md transition-colors ${
          language === 'en'
            ? 'bg-white dark:bg-slate-700 text-civic-700 dark:text-civic-300 shadow-xs font-semibold'
            : 'text-slate-600 dark:text-slate-400 hover:text-slate-900'
        }`}
      >
        English
      </button>
      <button
        onClick={() => setLanguage('hi')}
        className={`px-2 py-1 rounded-md transition-colors ${
          language === 'hi'
            ? 'bg-white dark:bg-slate-700 text-civic-700 dark:text-civic-300 shadow-xs font-semibold'
            : 'text-slate-600 dark:text-slate-400 hover:text-slate-900'
        }`}
      >
        हिन्दी
      </button>
    </div>
  );
};
