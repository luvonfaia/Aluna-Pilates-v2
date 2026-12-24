import { useTranslation } from 'react-i18next';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { scrollToSection } from '../../hooks/useActiveSection';

export default function Footer() {
    const { t, i18n } = useTranslation();
    const isRo = (i18n.resolvedLanguage || i18n.language || 'ro').startsWith('ro');
    const location = useLocation();
    const navigate = useNavigate();
    const currentYear = new Date().getFullYear();

    const goToSection = (sectionId: string) => {
        if (location.pathname !== '/') {
            navigate('/');
            setTimeout(() => scrollToSection(sectionId), 140);
        } else {
            scrollToSection(sectionId);
        }
    };

    const navLinks = [
        { label: t('nav.about'), sectionId: 'about' },
        { label: t('nav.schedule'), sectionId: 'schedule' },
        { label: t('nav.pricing'), sectionId: 'pricing' },
    ];

    return (
        <footer
            data-surface="light"
            className="relative z-10 bg-aluna-cream border-t border-aluna-charcoal/[0.08] pt-16 pb-28 sm:pb-24"
        >
            <div className="max-w-7xl mx-auto px-6 lg:px-12">
                {/* Three-column layout */}
                <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-10 md:gap-6 pb-12">
                    {/* LEFT: Logo */}
                    <div className="flex flex-col items-center md:items-start">
                        <button
                            type="button"
                            onClick={() => goToSection('home')}
                            className="cursor-pointer rounded-md"
                            aria-label="ALUNA Reformer Studio"
                        >
                            <img
                                src="/logo.png"
                                alt="ALUNA Reformer Studio"
                                className="h-14 w-auto object-contain"
                            />
                        </button>
                    </div>

                    {/* CENTER: Nav links */}
                    <nav
                        aria-label={isRo ? 'Navigare subsol' : 'Footer navigation'}
                        className="flex flex-wrap justify-center gap-x-8 gap-y-4 md:gap-x-10"
                    >
                        {navLinks.map((link) => (
                            <button
                                type="button"
                                key={link.sectionId}
                                onClick={() => goToSection(link.sectionId)}
                                className="text-aluna-charcoal hover:text-aluna-gold-ink text-xs uppercase tracking-[0.2em] font-medium transition-colors duration-200 cursor-pointer"
                            >
                                {link.label}
                            </button>
                        ))}
                        <Link
                            to="/contact"
                            className="text-aluna-charcoal hover:text-aluna-gold-ink text-xs uppercase tracking-[0.2em] font-medium transition-colors duration-200"
                        >
                            {t('nav.contact')}
                        </Link>
                    </nav>

                    {/* RIGHT: Instagram + Copyright */}
                    <div className="flex flex-col items-center md:items-end gap-2.5">
                        <a
                            href="https://www.instagram.com/alunareformerstudio"
                            target="_blank"
                            rel="noopener noreferrer"
                            className="flex items-center gap-2 text-aluna-stone hover:text-aluna-gold-ink transition-colors duration-200"
                            aria-label="Instagram Aluna Reformer Studio"
                        >
                            <svg className="w-4 h-4 flex-shrink-0" fill="currentColor" viewBox="0 0 24 24" aria-hidden="true">
                                <path d="M12 2.163c3.204 0 3.584.012 4.85.07 3.252.148 4.771 1.691 4.919 4.919.058 1.265.069 1.645.069 4.849 0 3.205-.012 3.584-.069 4.849-.149 3.225-1.664 4.771-4.919 4.919-1.266.058-1.644.07-4.85.07-3.204 0-3.584-.012-4.849-.07-3.26-.149-4.771-1.699-4.919-4.92-.058-1.265-.07-1.644-.07-4.849 0-3.204.013-3.583.07-4.849.149-3.227 1.664-4.771 4.919-4.919 1.266-.057 1.645-.069 4.849-.069zm0-2.163c-3.259 0-3.667.014-4.947.072-4.358.2-6.78 2.618-6.98 6.98-.059 1.281-.073 1.689-.073 4.948 0 3.259.014 3.668.072 4.948.2 4.358 2.618 6.78 6.98 6.98 1.281.058 1.689.072 4.948.072 3.259 0 3.668-.014 4.948-.072 4.354-.2 6.782-2.618 6.979-6.98.059-1.28.073-1.689.073-4.948 0-3.259-.014-3.667-.072-4.947-.196-4.354-2.617-6.78-6.979-6.98-1.281-.059-1.69-.073-4.949-.073zm0 5.838c-3.403 0-6.162 2.759-6.162 6.162s2.759 6.163 6.162 6.163 6.162-2.759 6.162-6.163c0-3.403-2.759-6.162-6.162-6.162zm0 10.162c-2.209 0-4-1.79-4-4 0-2.209 1.791-4 4-4s4 1.791 4 4c0 2.21-1.791 4-4 4zm6.406-11.845c-.796 0-1.441.645-1.441 1.44s.645 1.44 1.441 1.44c.795 0 1.439-.645 1.439-1.44s-.644-1.44-1.439-1.44z" />
                            </svg>
                            <span className="text-xs tracking-[0.12em]">alunareformerstudio</span>
                        </a>
                        <p className="text-aluna-stone text-xs font-normal tracking-wide tabular-nums">
                            &copy; {currentYear} ALUNA Studio
                        </p>
                    </div>
                </div>

                {/* Bottom border — Legal links & rights */}
                <div className="border-t border-aluna-charcoal/10 pt-6 flex flex-col sm:flex-row items-center justify-between gap-4">
                    <p className="text-aluna-stone text-[11px] uppercase tracking-[0.2em] font-normal">
                        {t('footer.rights')}
                    </p>
                    <div className="flex items-center gap-6">
                        <Link
                            to="/privacy"
                            className="text-aluna-stone hover:text-aluna-gold-ink text-[11px] uppercase tracking-[0.2em] font-normal transition-colors duration-200"
                        >
                            {isRo ? 'Confidențialitate' : 'Privacy Policy'}
                        </Link>
                        <Link
                            to="/cookie-policy"
                            className="text-aluna-stone hover:text-aluna-gold-ink text-[11px] uppercase tracking-[0.2em] font-normal transition-colors duration-200"
                        >
                            {t('cookie_policy.title')}
                        </Link>
                    </div>
                </div>
            </div>
        </footer>
    );
}
