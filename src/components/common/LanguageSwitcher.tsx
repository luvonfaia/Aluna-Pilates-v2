import { useTranslation } from 'react-i18next';

export default function LanguageSwitcher({ onDark = false }: { onDark?: boolean }) {
    const { i18n } = useTranslation();
    const currentLang = (i18n.resolvedLanguage || i18n.language || 'ro').startsWith('en') ? 'en' : 'ro';

    const changeLanguage = (lng: 'ro' | 'en') => {
        void i18n.changeLanguage(lng);
    };

    const activeClass = onDark ? 'text-aluna-gold font-semibold' : 'text-aluna-gold-ink font-semibold';
    const inactiveClass = onDark
        ? 'text-white/70 hover:text-white'
        : 'text-aluna-stone hover:text-aluna-charcoal';
    const dividerClass = onDark ? 'text-white/30' : 'text-aluna-stone/40';

    return (
        <div
            role="group"
            aria-label="Language switcher"
            className="flex items-center space-x-2 text-xs sm:text-[13px] uppercase tracking-[0.16em] font-medium"
        >
            <button
                type="button"
                onClick={() => changeLanguage('ro')}
                aria-pressed={currentLang === 'ro'}
                className={`cursor-pointer transition-colors duration-200 px-1 rounded ${
                    currentLang === 'ro' ? activeClass : inactiveClass
                }`}
            >
                RO
            </button>
            <span className={dividerClass} aria-hidden="true">|</span>
            <button
                type="button"
                onClick={() => changeLanguage('en')}
                aria-pressed={currentLang === 'en'}
                className={`cursor-pointer transition-colors duration-200 px-1 rounded ${
                    currentLang === 'en' ? activeClass : inactiveClass
                }`}
            >
                EN
            </button>
        </div>
    );
}
