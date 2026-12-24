import { useState, useEffect, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useTranslation } from 'react-i18next';
import { useNavigate, useLocation } from 'react-router-dom';
import LanguageSwitcher from '../common/LanguageSwitcher';
import { useActiveSection, scrollToSection } from '../../hooks/useActiveSection';
import { useScrollLock } from '../../hooks/useScrollLock';
import { getGmaBookingUrl } from '../../config/formConfig';

const EASE_OUT: [number, number, number, number] = [0.23, 1, 0.32, 1];
const EASE_DRAWER: [number, number, number, number] = [0.32, 0.72, 0, 1];

function MailIcon({ className }: { className?: string }) {
    return (
        <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
            <rect x="2" y="4" width="20" height="16" rx="2" />
            <path d="M2 7l10 7 10-7" />
        </svg>
    );
}

function PhoneIcon({ className }: { className?: string }) {
    return (
        <svg className={className} viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
            <path d="M6.62 10.79c1.44 2.83 3.76 5.14 6.59 6.59l2.2-2.2c.27-.27.67-.36 1.02-.24 1.12.37 2.33.57 3.57.57.55 0 1 .45 1 1V20c0 .55-.45 1-1 1-9.39 0-17-7.61-17-17 0-.55.45-1 1-1h3.5c.55 0 1 .45 1 1 0 1.25.2 2.45.57 3.57.11.35.03.74-.25 1.02l-2.2 2.2z" />
        </svg>
    );
}

function WhatsAppIcon({ className }: { className?: string }) {
    return (
        <svg className={className} viewBox="0 0 24 24" fill="none" aria-hidden="true">
            <path fill="currentColor" d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413z" />
        </svg>
    );
}

export default function Navbar({ onMenuToggle }: { onMenuToggle?: (open: boolean) => void }) {
    const { t, i18n } = useTranslation();
    const isRo = (i18n.resolvedLanguage || i18n.language || 'ro').startsWith('ro');
    const bookingUrl = getGmaBookingUrl(i18n.resolvedLanguage || i18n.language);
    const navigate = useNavigate();
    const location = useLocation();
    const [isOpen, setIsOpen] = useState(false);
    const [scrolled, setScrolled] = useState(false);
    const activeSection = useActiveSection();

    const isHome = location.pathname === '/';
    // Force light translucent surface whenever scrolled OR on any light subpage
    const isLightSurface = scrolled || !isHome;

    const toggleMenu = useCallback(
        (val: boolean) => {
            setIsOpen(val);
            onMenuToggle?.(val);
        },
        [onMenuToggle]
    );

    useScrollLock(isOpen);

    useEffect(() => {
        const handleScroll = () => setScrolled(window.scrollY > 48);
        handleScroll();
        window.addEventListener('scroll', handleScroll, { passive: true });
        return () => window.removeEventListener('scroll', handleScroll);
    }, []);

    // Close mobile menu on Escape
    useEffect(() => {
        if (!isOpen) return;
        const onKeyDown = (e: KeyboardEvent) => {
            if (e.key === 'Escape') toggleMenu(false);
        };
        document.addEventListener('keydown', onKeyDown);
        return () => document.removeEventListener('keydown', onKeyDown);
    }, [isOpen, toggleMenu]);

    const navLinks = [
        { name: t('nav.about'), sectionId: 'about' },
        { name: t('nav.schedule'), sectionId: 'schedule' },
        { name: t('nav.pricing'), sectionId: 'pricing' },
    ];

    const handleLogoClick = () => {
        toggleMenu(false);
        if (!isHome) {
            navigate('/');
        } else {
            scrollToSection('home');
        }
    };

    const handleNavClick = (sectionId: string) => {
        toggleMenu(false);
        if (!isHome) {
            navigate('/');
            setTimeout(() => scrollToSection(sectionId), 180);
        } else {
            // Defer one frame so React finishes releasing mobile drawer scroll-lock before scrolling
            requestAnimationFrame(() => {
                requestAnimationFrame(() => scrollToSection(sectionId));
            });
        }
    };

    const isActive = (sectionId: string) => isHome && activeSection === sectionId;

    return (
        <header className="fixed top-0 left-0 w-full z-[100]">
            {/* ── Top info strip ── */}
            <div
                className={`border-b py-2 px-4 sm:px-6 transition-[background-color,border-color] duration-300 ${
                    isLightSurface
                        ? 'bg-aluna-alabaster/90 backdrop-blur-xl border-aluna-charcoal/[0.07]'
                        : 'bg-aluna-charcoal/25 backdrop-blur-md border-white/12'
                }`}
            >
                <div className="max-w-7xl mx-auto flex justify-center items-center gap-6 sm:gap-10 text-xs sm:text-[13px] tracking-[0.14em] font-medium">
                    <a
                        href="https://www.instagram.com/alunareformerstudio"
                        target="_blank"
                        rel="noopener noreferrer"
                        className={`flex items-center gap-2 transition-colors duration-200 ${
                            isLightSurface
                                ? 'text-aluna-stone hover:text-aluna-gold-ink'
                                : 'text-white/90 hover:text-aluna-gold'
                        }`}
                        aria-label="Instagram Aluna Reformer Studio"
                    >
                        <svg className="w-[18px] h-[18px] flex-shrink-0" fill="currentColor" viewBox="0 0 24 24" aria-hidden="true">
                            <path d="M12 2.163c3.204 0 3.584.012 4.85.07 3.252.148 4.771 1.691 4.919 4.919.058 1.265.069 1.645.069 4.849 0 3.205-.012 3.584-.069 4.849-.149 3.225-1.664 4.771-4.919 4.919-1.266.058-1.644.07-4.85.07-3.204 0-3.584-.012-4.849-.07-3.26-.149-4.771-1.699-4.919-4.92-.058-1.265-.07-1.644-.07-4.849 0-3.204.013-3.583.07-4.849.149-3.227 1.664-4.771 4.919-4.919 1.266-.057 1.645-.069 4.849-.069zm0-2.163c-3.259 0-3.667.014-4.947.072-4.358.2-6.78 2.618-6.98 6.98-.059 1.281-.073 1.689-.073 4.948 0 3.259.014 3.668.072 4.948.2 4.358 2.618 6.78 6.98 6.98 1.281.058 1.689.072 4.948.072 3.259 0 3.668-.014 4.948-.072 4.354-.2 6.782-2.618 6.979-6.98.059-1.28.073-1.689.073-4.948 0-3.259-.014-3.667-.072-4.947-.196-4.354-2.617-6.78-6.979-6.98-1.281-.059-1.69-.073-4.949-.073zm0 5.838c-3.403 0-6.162 2.759-6.162 6.162s2.759 6.163 6.162 6.163 6.162-2.759 6.162-6.163c0-3.403-2.759-6.162-6.162-6.162zm0 10.162c-2.209 0-4-1.79-4-4 0-2.209 1.791-4 4-4s4 1.791 4 4c0 2.21-1.791 4-4 4zm6.406-11.845c-.796 0-1.441.645-1.441 1.44s.645 1.44 1.441 1.44c.795 0 1.439-.645 1.439-1.44s-.644-1.44-1.439-1.44z" />
                        </svg>
                        <span>alunareformerstudio</span>
                    </a>

                    <LanguageSwitcher onDark={!isLightSurface} />
                </div>
            </div>

            {/* ── Main nav bar ── */}
            <div
                className={`relative z-[160] transition-[background-color,border-color,padding,box-shadow] duration-300 ${
                    isOpen ? 'pointer-events-none' : ''
                } ${
                    isLightSurface && !isOpen
                        ? 'bg-aluna-alabaster/88 backdrop-blur-xl shadow-[0_6px_24px_-12px_rgba(30,30,30,0.12)] border-b border-aluna-charcoal/[0.07] py-2'
                        : 'bg-transparent py-2.5'
                }`}
            >
                <div className="max-w-7xl mx-auto px-6 lg:px-12">
                    <div className="flex justify-between items-center">
                        {/* Logo */}
                        <div className={`relative z-10 transition-opacity duration-200 ${isOpen ? 'opacity-0 pointer-events-none' : 'opacity-100'}`}>
                            <button
                                type="button"
                                onClick={handleLogoClick}
                                className="block cursor-pointer rounded-md"
                                aria-label="ALUNA Reformer Studio — Acasă"
                            >
                                <img
                                    src="/logo.png"
                                    alt="ALUNA Reformer Studio"
                                    className={`w-auto object-contain transition-[height,filter] duration-300 ${
                                        isLightSurface && !isOpen
                                            ? 'h-10 md:h-14'
                                            : 'h-12 md:h-20 brightness-0 invert opacity-95'
                                    }`}
                                />
                            </button>
                        </div>

                        {/* Desktop Navigation */}
                        <nav
                            aria-label={isRo ? 'Navigare principală' : 'Main navigation'}
                            className={`hidden md:flex items-center gap-8 relative z-10 transition-opacity duration-200 ${isOpen ? 'opacity-0' : 'opacity-100'}`}
                        >
                            {navLinks.map((item) => (
                                <button
                                    type="button"
                                    key={item.sectionId}
                                    onClick={() => handleNavClick(item.sectionId)}
                                    className={`relative text-xs tracking-[0.16em] uppercase font-medium transition-colors duration-200 py-1.5 cursor-pointer ${
                                        isActive(item.sectionId)
                                            ? isLightSurface
                                                ? 'text-aluna-gold-ink'
                                                : 'text-aluna-gold'
                                            : isLightSurface
                                                ? 'text-aluna-stone hover:text-aluna-charcoal'
                                                : 'text-white/85 hover:text-white'
                                    }`}
                                >
                                    {item.name}
                                    {isActive(item.sectionId) && (
                                        <motion.div
                                            layoutId="nav-underline"
                                            transition={{ type: 'spring', bounce: 0, duration: 0.35 }}
                                            className={`absolute -bottom-0.5 left-0 right-0 h-[1.5px] ${
                                                isLightSurface ? 'bg-aluna-gold-ink' : 'bg-aluna-gold'
                                            }`}
                                        />
                                    )}
                                </button>
                            ))}

                            <a
                                href={bookingUrl}
                                target="_blank"
                                rel="noopener noreferrer"
                                className={`text-xs tracking-[0.16em] uppercase font-medium px-5 py-2.5 rounded-full active:scale-[0.97] transition-[background-color,color,border-color,transform] duration-200 ${
                                    isLightSurface
                                        ? 'bg-aluna-charcoal text-aluna-alabaster hover:bg-aluna-gold-ink'
                                        : 'bg-aluna-alabaster/95 text-aluna-charcoal hover:bg-aluna-gold'
                                }`}
                            >
                                {t('nav.book')}
                            </a>
                        </nav>

                        {/* Mobile Hamburger */}
                        <button
                            type="button"
                            onClick={() => toggleMenu(!isOpen)}
                            aria-label={
                                isOpen
                                    ? isRo ? 'Închide meniul' : 'Close menu'
                                    : isRo ? 'Deschide meniul' : 'Open menu'
                            }
                            aria-expanded={isOpen}
                            aria-controls="mobile-menu-drawer"
                            className={`md:hidden z-[160] relative w-10 h-10 flex items-center justify-center rounded-full active:scale-95 transition-[background-color,border-color,transform] duration-200 cursor-pointer pointer-events-auto ${
                                isOpen
                                    ? 'bg-white/15 backdrop-blur-md border border-white/25'
                                    : isLightSurface
                                        ? 'bg-aluna-charcoal/[0.05] border border-aluna-charcoal/10'
                                        : 'bg-white/12 backdrop-blur-md border border-white/20'
                            }`}
                        >
                            <div className="w-5 flex flex-col items-end gap-[5px]">
                                <motion.span
                                    animate={isOpen ? { rotate: 45, y: 6.5 } : { rotate: 0, y: 0 }}
                                    transition={{ duration: 0.24, ease: EASE_OUT }}
                                    className={`block w-full h-[1.5px] transition-colors duration-200 ${
                                        isOpen || !isLightSurface ? 'bg-white' : 'bg-aluna-charcoal'
                                    }`}
                                />
                                <motion.span
                                    animate={isOpen ? { opacity: 0, scaleX: 0 } : { opacity: 1, scaleX: 1 }}
                                    transition={{ duration: 0.16 }}
                                    className={`block w-3.5 h-[1.5px] transition-colors duration-200 ${
                                        isOpen || !isLightSurface ? 'bg-white' : 'bg-aluna-charcoal'
                                    }`}
                                />
                                <motion.span
                                    animate={isOpen ? { rotate: -45, y: -6.5 } : { rotate: 0, y: 0 }}
                                    transition={{ duration: 0.24, ease: EASE_OUT }}
                                    className={`block w-full h-[1.5px] transition-colors duration-200 ${
                                        isOpen || !isLightSurface ? 'bg-white' : 'bg-aluna-charcoal'
                                    }`}
                                />
                            </div>
                        </button>
                    </div>
                </div>
            </div>

            {/* ── Mobile Menu Overlay ── */}
            <AnimatePresence>
                {isOpen && (
                    <motion.div
                        id="mobile-menu-drawer"
                        role="dialog"
                        aria-modal="true"
                        aria-label={isRo ? 'Meniu mobil' : 'Mobile menu'}
                        className="fixed inset-0 z-[150]"
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        transition={{ duration: 0.28, ease: EASE_OUT }}
                    >
                        {/* Dimmed blurred backdrop — clicking closes the menu */}
                        <div
                            onClick={() => toggleMenu(false)}
                            className="absolute inset-0 bg-aluna-charcoal/80 backdrop-blur-md"
                            aria-hidden="true"
                        />

                        {/* Drawer content */}
                        <div className="relative flex flex-col h-full px-6 sm:px-10 pointer-events-none">
                            {/* Nav pills — right-aligned */}
                            <nav
                                className="flex flex-col items-end gap-3 mt-32 pointer-events-auto"
                                aria-label={isRo ? 'Navigare mobilă' : 'Mobile navigation'}
                            >
                                {navLinks.map((item, i) => (
                                    <motion.div
                                        key={item.sectionId}
                                        initial={{ opacity: 0, x: 32 }}
                                        animate={{ opacity: 1, x: 0 }}
                                        exit={{ opacity: 0, x: 32 }}
                                        transition={{
                                            duration: 0.34,
                                            ease: EASE_DRAWER,
                                            delay: 0.04 + i * 0.05,
                                        }}
                                    >
                                        <button
                                            type="button"
                                            onClick={() => handleNavClick(item.sectionId)}
                                            className="group flex items-center gap-3 pl-5 pr-2 py-2 rounded-full bg-white/14 backdrop-blur-xl border border-white/20 text-white cursor-pointer hover:bg-white/22 active:scale-[0.97] transition-[background-color,transform] duration-150"
                                        >
                                            <span className="text-[15px] font-medium tracking-wide">
                                                {item.name}
                                            </span>
                                            <span className="w-8 h-8 rounded-full bg-aluna-gold/25 border border-aluna-gold/45 text-aluna-gold flex items-center justify-center flex-shrink-0">
                                                <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" strokeWidth={2.25} viewBox="0 0 24 24" aria-hidden="true">
                                                    <path strokeLinecap="round" strokeLinejoin="round" d="M9 5l7 7-7 7" />
                                                </svg>
                                            </span>
                                        </button>
                                    </motion.div>
                                ))}

                                {/* Primary GMA Booking CTA inside mobile menu */}
                                <motion.div
                                    initial={{ opacity: 0, x: 32 }}
                                    animate={{ opacity: 1, x: 0 }}
                                    exit={{ opacity: 0, x: 32 }}
                                    transition={{
                                        duration: 0.34,
                                        ease: EASE_DRAWER,
                                        delay: 0.04 + navLinks.length * 0.05,
                                    }}
                                    className="pt-2"
                                >
                                    <a
                                        href={bookingUrl}
                                        target="_blank"
                                        rel="noopener noreferrer"
                                        onClick={() => toggleMenu(false)}
                                        className="btn-primary-light"
                                    >
                                        {t('nav.book')}
                                    </a>
                                </motion.div>
                            </nav>

                            {/* Contact info pills — pinned to bottom */}
                            <motion.div
                                className="flex flex-col items-end gap-2 mt-auto mb-10 pointer-events-auto"
                                initial={{ opacity: 0, y: 12 }}
                                animate={{ opacity: 1, y: 0 }}
                                exit={{ opacity: 0, y: 12 }}
                                transition={{ duration: 0.28, delay: 0.16, ease: EASE_OUT }}
                            >
                                <a
                                    href="mailto:hello@alunareformerstudio.ro"
                                    className="flex items-center gap-2.5 px-4 py-2 rounded-full bg-white/[0.08] border border-white/14 text-white/85 text-sm tracking-wide hover:text-white hover:bg-white/14 transition-colors duration-200"
                                >
                                    <MailIcon className="w-4 h-4 flex-shrink-0" />
                                    hello@alunareformerstudio.ro
                                </a>
                                <a
                                    href="tel:+40786704688"
                                    className="flex items-center gap-2.5 px-4 py-2 rounded-full bg-white/[0.08] border border-white/14 text-white/85 text-sm tracking-wide hover:text-aluna-gold hover:bg-white/14 transition-colors duration-200 tabular-nums"
                                >
                                    <PhoneIcon className="w-4 h-4 flex-shrink-0" />
                                    +40 (786) 704 688
                                </a>
                                <a
                                    href="https://wa.me/40786704688"
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    className="flex items-center gap-2.5 px-4 py-2 rounded-full bg-white/[0.08] border border-white/14 text-white/85 text-sm tracking-wide hover:text-[#25D366] hover:bg-white/14 transition-colors duration-200"
                                >
                                    <WhatsAppIcon className="w-4 h-4 flex-shrink-0" />
                                    WhatsApp
                                </a>
                            </motion.div>
                        </div>
                    </motion.div>
                )}
            </AnimatePresence>
        </header>
    );
}
