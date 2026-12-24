import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { motion, AnimatePresence } from 'framer-motion';

interface FaqItem {
    question: string;
    answer: string;
}

const EASE_OUT: [number, number, number, number] = [0.23, 1, 0.32, 1];

export default function FaqSection() {
    const { t } = useTranslation();
    const items = t('faq.items', { returnObjects: true }) as FaqItem[];
    const [openIdx, setOpenIdx] = useState<number | null>(0);

    const toggle = (idx: number) => {
        setOpenIdx((prev) => (prev === idx ? null : idx));
    };

    return (
        <section
            id="faq"
            data-surface="light"
            className="relative z-10 bg-aluna-alabaster/68 py-24 md:py-28"
        >
            <div className="max-w-3xl mx-auto px-6 lg:px-8">
                {/* Header */}
                <motion.div
                    initial={{ opacity: 0, y: 18 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true, amount: 0.3 }}
                    transition={{ duration: 0.6, ease: EASE_OUT }}
                    className="text-center mb-12 md:mb-14"
                >
                    <p className="label-eyebrow mb-4">{t('faq.eyebrow')}</p>
                    <h2 className="text-3xl sm:text-4xl md:text-5xl font-serif text-aluna-charcoal leading-[1.08] tracking-[-0.02em] text-balance">
                        {t('faq.headline')}
                    </h2>
                </motion.div>

                {/* Accordion list */}
                <div className="space-y-3">
                    {items.map((item, idx) => {
                        const isOpen = openIdx === idx;
                        const panelId = `faq-panel-${idx}`;
                        const triggerId = `faq-trigger-${idx}`;

                        return (
                            <div
                                key={idx}
                                className="aluna-card overflow-hidden"
                            >
                                <button
                                    id={triggerId}
                                    type="button"
                                    aria-expanded={isOpen}
                                    aria-controls={panelId}
                                    onClick={() => toggle(idx)}
                                    className="w-full px-6 sm:px-7 py-5 text-left flex items-center justify-between gap-4 cursor-pointer hover:bg-aluna-cream/40 transition-colors duration-200"
                                >
                                    <span className="font-serif text-base sm:text-lg text-aluna-charcoal leading-snug">
                                        {item.question}
                                    </span>
                                    <motion.span
                                        animate={{ rotate: isOpen ? 45 : 0 }}
                                        transition={{ duration: 0.22, ease: EASE_OUT }}
                                        className="w-7 h-7 rounded-full border border-aluna-charcoal/12 flex items-center justify-center flex-shrink-0 text-aluna-gold-ink"
                                        aria-hidden="true"
                                    >
                                        <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" strokeWidth={1.85} viewBox="0 0 24 24">
                                            <path strokeLinecap="round" strokeLinejoin="round" d="M12 5v14M5 12h14" />
                                        </svg>
                                    </motion.span>
                                </button>

                                <AnimatePresence initial={false}>
                                    {isOpen && (
                                        <motion.div
                                            id={panelId}
                                            role="region"
                                            aria-labelledby={triggerId}
                                            initial={{ height: 0, opacity: 0 }}
                                            animate={{ height: 'auto', opacity: 1 }}
                                            exit={{ height: 0, opacity: 0 }}
                                            transition={{ duration: 0.26, ease: EASE_OUT }}
                                            className="overflow-hidden"
                                        >
                                            <div className="px-6 sm:px-7 pb-6 pt-4 text-sm sm:text-[15px] text-aluna-stone font-normal leading-relaxed border-t border-aluna-charcoal/[0.06]">
                                                {item.answer}
                                            </div>
                                        </motion.div>
                                    )}
                                </AnimatePresence>
                            </div>
                        );
                    })}
                </div>
            </div>
        </section>
    );
}
