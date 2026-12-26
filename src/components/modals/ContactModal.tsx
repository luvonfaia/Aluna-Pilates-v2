import { useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useTranslation } from 'react-i18next';
import { useContactModal } from '../../context/ContactModalContext';
import { useScrollLock } from '../../hooks/useScrollLock';
import ModalPortal from '../common/ModalPortal';
import ContactModalForm from './ContactModalForm';
import FormLoadingState from './FormStates/FormLoadingState';
import FormSuccessState from './FormStates/FormSuccessState';
import FormErrorState from './FormStates/FormErrorState';
import { trackModalOpen, trackModalClose } from '../../utils/analytics';

const EASE_DRAWER: [number, number, number, number] = [0.32, 0.72, 0, 1];
const EASE_OUT: [number, number, number, number] = [0.23, 1, 0.32, 1];

export default function ContactModal() {
    const { t, i18n } = useTranslation();
    const isRo = (i18n.resolvedLanguage || i18n.language || 'ro').startsWith('ro');
    const { isOpen, closeModal, submissionState, resetForm } = useContactModal();
    const panelRef = useRef<HTMLDivElement>(null);
    const wasOpenRef = useRef(false);

    useScrollLock(isOpen);

    // Track open/close accurately (never fire spurious close on initial mount)
    useEffect(() => {
        if (isOpen && !wasOpenRef.current) {
            trackModalOpen();
        } else if (!isOpen && wasOpenRef.current) {
            trackModalClose(submissionState);
            if (submissionState !== 'idle') {
                resetForm();
            }
        }
        wasOpenRef.current = isOpen;
    }, [isOpen, submissionState, resetForm]);

    // Focus trap + Escape key + focus restore
    useEffect(() => {
        if (!isOpen) return;
        const previousFocus = document.activeElement as HTMLElement | null;

        const focusTimer = requestAnimationFrame(() => {
            const focusables = panelRef.current?.querySelectorAll<HTMLElement>(
                'button:not([disabled]), a[href], input:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])'
            );
            focusables?.[0]?.focus();
        });

        const handleKeyDown = (e: KeyboardEvent) => {
            if (e.key === 'Escape') {
                closeModal();
                return;
            }
            if (e.key === 'Tab' && panelRef.current) {
                const focusables = Array.from(
                    panelRef.current.querySelectorAll<HTMLElement>(
                        'button:not([disabled]), a[href], input:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])'
                    )
                );
                if (focusables.length === 0) return;
                const first = focusables[0];
                const last = focusables[focusables.length - 1];
                if (e.shiftKey && document.activeElement === first) {
                    e.preventDefault();
                    last.focus();
                } else if (!e.shiftKey && document.activeElement === last) {
                    e.preventDefault();
                    first.focus();
                }
            }
        };

        document.addEventListener('keydown', handleKeyDown);
        return () => {
            cancelAnimationFrame(focusTimer);
            document.removeEventListener('keydown', handleKeyDown);
            previousFocus?.focus?.();
        };
    }, [isOpen, closeModal]);

    return (
        <ModalPortal>
            <AnimatePresence>
                {isOpen && (
                    <div className="fixed inset-0 z-[250] flex items-end sm:items-center justify-center p-2.5 sm:p-6">
                        {/* Dimming scrim */}
                        <motion.div
                            initial={{ opacity: 0 }}
                            animate={{ opacity: 1 }}
                            exit={{ opacity: 0 }}
                            transition={{ duration: 0.24, ease: EASE_OUT }}
                            onClick={closeModal}
                            className="fixed inset-0 bg-aluna-charcoal/55 backdrop-blur-sm"
                            aria-hidden="true"
                        />

                        {/* Responsive Flex-Column Sheet — guaranteed within 100dvh on all devices */}
                        <motion.div
                            ref={panelRef}
                            initial={{ y: 28, opacity: 0, scale: 0.98 }}
                            animate={{ y: 0, opacity: 1, scale: 1 }}
                            exit={{ y: 28, opacity: 0, scale: 0.98 }}
                            transition={{ duration: 0.3, ease: EASE_DRAWER }}
                            className="relative z-[260] w-full max-w-[500px] max-h-[calc(100dvh-20px)] sm:max-h-[min(90dvh,740px)] bg-aluna-cream rounded-2xl border border-aluna-charcoal/[0.08] shadow-2xl flex flex-col overflow-hidden pointer-events-auto"
                            role="dialog"
                            aria-modal="true"
                            aria-label={isRo ? 'Formular de contact' : 'Contact form'}
                        >
                            {/* Compact Fixed Header with inline Close button */}
                            <div className="shrink-0 flex items-center justify-between gap-4 px-5 py-3.5 sm:px-7 sm:py-5 border-b border-aluna-charcoal/[0.08]">
                                <h2 className="text-xl sm:text-2xl font-serif text-aluna-charcoal tracking-[-0.015em]">
                                    {submissionState === 'success'
                                        ? t('contact_modal.states.success_title')
                                        : t('nav.contact')}
                                </h2>
                                <button
                                    type="button"
                                    onClick={closeModal}
                                    className="w-9 h-9 rounded-full bg-white/90 border border-aluna-charcoal/10 flex items-center justify-center text-aluna-stone hover:text-aluna-charcoal hover:border-aluna-gold active:scale-95 transition-[color,border-color,transform] duration-150 flex-shrink-0 cursor-pointer"
                                    aria-label={isRo ? 'Închide formularul de contact' : 'Close contact form'}
                                >
                                    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                                    </svg>
                                </button>
                            </div>

                            {/* Dedicated Scrollable Body — isolated from Lenis for smooth wheel & touch scroll */}
                            <div
                                data-lenis-prevent
                                data-lenis-prevent-wheel
                                data-lenis-prevent-touch
                                className="flex-1 min-h-0 overflow-y-auto overscroll-contain px-5 py-4 sm:px-7 sm:py-5"
                                style={{ WebkitOverflowScrolling: 'touch' }}
                            >
                                {/* Quick-contact pills */}
                                {submissionState === 'idle' && (
                                    <div className="mb-4">
                                        <div className="flex gap-2.5">
                                            <a
                                                href="tel:+40786704688"
                                                className="flex-1 flex items-center justify-center gap-2 h-9 sm:h-10 rounded-full border border-aluna-charcoal/12 bg-aluna-alabaster hover:border-aluna-gold active:scale-[0.98] transition-[border-color,transform] duration-150 text-aluna-charcoal"
                                            >
                                                <svg className="w-3.5 h-3.5 text-aluna-gold-ink flex-shrink-0" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
                                                    <path d="M6.62 10.79c1.44 2.83 3.76 5.14 6.59 6.59l2.2-2.2c.27-.27.67-.36 1.02-.24 1.12.37 2.33.57 3.57.57.55 0 1 .45 1 1V20c0 .55-.45 1-1 1-9.39 0-17-7.61-17-17 0-.55.45-1 1-1h3.5c.55 0 1 .45 1 1 0 1.25.2 2.45.57 3.57.11.35.03.74-.25 1.02l-2.2 2.2z" />
                                                </svg>
                                                <span className="text-xs font-medium tracking-wide tabular-nums">0786 704 688</span>
                                            </a>
                                            <a
                                                href="https://wa.me/40786704688"
                                                target="_blank"
                                                rel="noopener noreferrer"
                                                className="flex-1 flex items-center justify-center gap-2 h-9 sm:h-10 rounded-full border border-aluna-charcoal/12 bg-aluna-alabaster hover:border-[#25D366]/60 active:scale-[0.98] transition-[border-color,transform] duration-150 text-aluna-charcoal"
                                            >
                                                <svg className="w-3.5 h-3.5 text-[#25D366] flex-shrink-0" viewBox="0 0 24 24" fill="none" aria-hidden="true">
                                                    <path fill="currentColor" d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413z" />
                                                </svg>
                                                <span className="text-xs font-medium tracking-wide">WhatsApp</span>
                                            </a>
                                        </div>

                                        <div className="flex items-center gap-3 mt-3.5">
                                            <div className="flex-1 h-px bg-aluna-charcoal/10" />
                                            <span className="text-[10px] uppercase tracking-[0.18em] text-aluna-stone">{t('contact_modal.or_send_message')}</span>
                                            <div className="flex-1 h-px bg-aluna-charcoal/10" />
                                        </div>
                                    </div>
                                )}

                                {/* State router */}
                                <AnimatePresence mode="wait">
                                    {submissionState === 'idle' && (
                                        <motion.div
                                            key="form"
                                            initial={{ opacity: 0 }}
                                            animate={{ opacity: 1 }}
                                            exit={{ opacity: 0 }}
                                            transition={{ duration: 0.2, ease: EASE_OUT }}
                                        >
                                            <ContactModalForm />
                                        </motion.div>
                                    )}
                                    {submissionState === 'loading' && (
                                        <motion.div key="loading" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.2 }}>
                                            <FormLoadingState />
                                        </motion.div>
                                    )}
                                    {submissionState === 'success' && (
                                        <motion.div key="success" initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} transition={{ duration: 0.24, ease: EASE_OUT }}>
                                            <FormSuccessState onClose={closeModal} />
                                        </motion.div>
                                    )}
                                    {submissionState === 'error' && (
                                        <motion.div key="error" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.2 }}>
                                            <FormErrorState />
                                        </motion.div>
                                    )}
                                </AnimatePresence>
                            </div>
                        </motion.div>
                    </div>
                )}
            </AnimatePresence>
        </ModalPortal>
    );
}
