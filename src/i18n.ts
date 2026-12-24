import i18n from 'i18next';
import { initReactI18next } from 'react-i18next';
import LanguageDetector from 'i18next-browser-languagedetector';

import ro from './locales/ro.json';
import en from './locales/en.json';

const syncHtmlLang = (lng?: string) => {
    if (typeof document !== 'undefined' && lng) {
        document.documentElement.lang = lng.startsWith('en') ? 'en' : 'ro';
    }
};

i18n
    .use(LanguageDetector)
    .use(initReactI18next)
    .init({
        resources: {
            ro: { translation: ro },
            en: { translation: en },
        },
        fallbackLng: 'ro',
        supportedLngs: ['ro', 'en'],
        nonExplicitSupportedLngs: true,
        interpolation: {
            escapeValue: false,
        },
        detection: {
            order: ['localStorage'],
            caches: ['localStorage'],
            lookupLocalStorage: 'i18nextLng',
        },
    });

// Default first-time visitors (no saved preference) to Romanian while preserving EN across reloads
if (typeof window !== 'undefined' && !window.localStorage.getItem('i18nextLng')) {
    void i18n.changeLanguage('ro');
}

syncHtmlLang(i18n.resolvedLanguage || i18n.language || 'ro');
i18n.on('languageChanged', syncHtmlLang);

export default i18n;
