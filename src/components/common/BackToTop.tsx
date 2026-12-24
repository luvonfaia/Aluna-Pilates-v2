import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useTranslation } from 'react-i18next';
import { scrollTo } from '../../lib/lenis';

const EASE_OUT: [number, number, number, number] = [0.23, 1, 0.32, 1];

export default function BackToTop({ cookieBannerVisible = false }: { cookieBannerVisible?: boolean }) {
    const { i18n } = useTranslation();
    const isRo = (i18n.resolvedLanguage || i18n.language || 'ro').startsWith('ro');
    const [isVisible, setIsVisible] = useState(false);

    useEffect(() => {
        const toggleVisibility = () => {
            setIsVisible(window.scrollY > 520);
        };
        toggleVisibility();
        window.addEventListener('scroll', toggleVisibility, { passive: true });
        return () => window.removeEventListener('scroll', toggleVisibility);
    }, []);

    const scrollToTop = () => {
        scrollTo(0);
        if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
            window.scrollTo({ top: 0, behavior: 'auto' });
        }
    };

    return (
        <AnimatePresence>
            {isVisible && (
                <motion.button
                    type="button"
                    initial={{ opacity: 0, scale: 0.92, y: 8 }}
                    animate={{ opacity: 1, scale: 1, y: 0 }}
                    exit={{ opacity: 0, scale: 0.92, y: 8 }}
                    transition={{ duration: 0.22, ease: EASE_OUT }}
                    onClick={scrollToTop}
                    style={{ bottom: cookieBannerVisible ? 104 : 28 }}
                    className="hidden sm:flex fixed right-6 z-[180] w-11 h-11 items-center justify-center bg-aluna-charcoal/92 backdrop-blur-md text-aluna-gold border border-aluna-gold/35 rounded-full shadow-lg hover:bg-aluna-charcoal hover:border-aluna-gold active:scale-95 transition-[background-color,border-color,transform] duration-200 cursor-pointer"
                    aria-label={isRo ? 'Înapoi sus' : 'Back to top'}
                >
                    <svg
                        xmlns="http://www.w3.org/2000/svg"
                        className="h-4 w-4"
                        fill="none"
                        viewBox="0 0 24 24"
                        stroke="currentColor"
                        aria-hidden="true"
                    >
                        <path
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            strokeWidth={1.75}
                            d="M5 10l7-7m0 0l7 7m-7-7v18"
                        />
                    </svg>
                </motion.button>
            )}
        </AnimatePresence>
    );
}
