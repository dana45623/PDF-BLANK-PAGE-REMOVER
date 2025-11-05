import React from 'react';
import { Language } from '../lib/translations';

interface LanguageSwitcherProps {
  currentLang: Language;
  setLang: (lang: Language) => void;
}

const LanguageSwitcher: React.FC<LanguageSwitcherProps> = ({ currentLang, setLang }) => {
  const buttonClasses = (isActive: boolean) => 
    `px-3 py-1 text-sm font-medium rounded-md transition-colors focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 ${
      isActive ? 'bg-blue-600 text-white shadow-sm' : 'bg-white text-gray-700 hover:bg-gray-100 border border-gray-300'
    }`;

  return (
    <div className="flex items-center space-x-2 p-1 bg-gray-200/50 rounded-lg">
      <button 
        onClick={() => setLang('zh-TW')} 
        className={buttonClasses(currentLang === 'zh-TW')}
        aria-pressed={currentLang === 'zh-TW'}
      >
        繁中
      </button>
      <button 
        onClick={() => setLang('en-US')} 
        className={buttonClasses(currentLang === 'en-US')}
        aria-pressed={currentLang === 'en-US'}
      >
        EN
      </button>
    </div>
  );
};

export default LanguageSwitcher;
