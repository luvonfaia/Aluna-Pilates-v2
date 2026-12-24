import { Helmet } from 'react-helmet-async';
import { useTranslation } from 'react-i18next';
import { motion } from 'framer-motion';
import { lazy, Suspense } from 'react';
import { scrollToSection } from '../hooks/useActiveSection';
import { getGmaBookingUrl } from '../config/formConfig';
import HeroCinemaReel from '../components/common/HeroCinemaReel';
import ScheduleSection from '../components/sections/ScheduleSection';
import PricingSection from '../components/sections/PricingSection';
import FaqSection from '../components/sections/FaqSection';
import ReviewsSection from '../components/sections/ReviewsSection';
import LocationSection from '../components/sections/LocationSection';

// Lazy-load unified 3D-on-scroll WebGL stage after first paint
const AlunaScrollStage = lazy(() => import('../components/canvas/AlunaScrollStage'));

const EASE_OUT: [number, number, number, number] = [0.23, 1, 0.32, 1];

export default function Home() {
    const { t, i18n } = useTranslation();
    const isRo = (i18n.resolvedLanguage || i18n.language || 'ro').startsWith('ro');
    const bookingUrl = getGmaBookingUrl(i18n.resolvedLanguage || i18n.language);

    return (
        <>
            <Helmet>
                <title>
                    {isRo
                        ? 'ALUNA Reformer Studio | Pilates Reformer în București'
                        : 'ALUNA Reformer Studio | Reformer Pilates in Bucharest'}
                </title>
                <meta
                    name="description"
                    content={
                        isRo
                            ? 'Studio boutique de Pilates Reformer în București. Ședințe individuale și semi-private personalizate pentru toate nivelurile.'
                            : 'Boutique Reformer Pilates studio in Bucharest. Personalized individual and semi-private sessions for all levels.'
                    }
                />
                <link rel="canonical" href="https://alunareformerstudio.ro/" />
            </Helmet>

            <div id="home" className="relative overflow-x-clip">
                {/* Persistent 3D-on-Scroll WebGL Sculptural Backdrop */}
                <Suspense fallback={null}>
                    <AlunaScrollStage />
                </Suspense>

                {/* 1. Hero Section — Real 2-Reformer Studio Cinema Reel + optical display type */}
                <section
                    data-surface="dark"
                    className="relative z-10 min-h-[100svh] flex items-center justify-center overflow-hidden pt-28 pb-28 sm:pt-32 sm:pb-24"
                >
                    <HeroCinemaReel />

                    {/* Warm charcoal atmospheric scrim — strong white headline contrast over sunlit studio */}
                    <div className="absolute inset-0 bg-gradient-to-b from-aluna-charcoal/58 via-aluna-charcoal/38 to-aluna-charcoal/76 z-[1]" />
                    <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,rgba(30,30,30,0.38)_0%,rgba(30,30,30,0.12)_60%,transparent_100%)] z-[1]" />

                    {/* Soft bottom architectural dissolve into Alabaster 3D stage */}
                    <div
                        className="absolute bottom-0 left-0 right-0 h-28 bg-gradient-to-b from-transparent to-aluna-alabaster z-[2] pointer-events-none"
                        aria-hidden="true"
                    />

                    {/* Content */}
                    <div className="relative z-10 text-center px-6 max-w-5xl mx-auto">
                        <motion.h1
                            initial={{ opacity: 0, y: 20 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ duration: 0.75, delay: 0.15, ease: EASE_OUT }}
                            className="text-[clamp(2.6rem,6.6vw,5.75rem)] font-serif italic text-white mb-5 sm:mb-7 leading-[1.03] tracking-[-0.025em] text-balance"
                        >
                            {(() => {
                                const parts = t('home.hero.title').split('|');
                                if (parts.length === 2) {
                                    const words = parts[0].trimEnd().split(' ');
                                    const lastWord = words.pop();
                                    return (
                                        <>
                                            {words.join(' ')}{' '}
                                            <span className="whitespace-nowrap">
                                                {lastWord}
                                                <span className="text-aluna-gold not-italic font-light"> |</span>
                                                {parts[1]}
                                            </span>
                                        </>
                                    );
                                }
                                return t('home.hero.title');
                            })()}
                        </motion.h1>

                        <motion.p
                            initial={{ opacity: 0, y: 16 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ duration: 0.65, delay: 0.3, ease: EASE_OUT }}
                            className="text-base sm:text-lg md:text-xl text-white/85 font-light mb-9 sm:mb-11 max-w-xl mx-auto leading-relaxed"
                        >
                            {t('home.hero.subtitle')}
                        </motion.p>

                        <motion.div
                            initial={{ opacity: 0, y: 14 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ duration: 0.6, delay: 0.42, ease: EASE_OUT }}
                            className="flex flex-col sm:flex-row gap-3.5 justify-center items-center"
                        >
                            <a
                                href={bookingUrl}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="btn-primary-light min-w-[180px]"
                            >
                                {t('nav.book')}
                            </a>
                            <button
                                type="button"
                                onClick={() => scrollToSection('pricing')}
                                className="btn-ghost min-w-[180px]"
                            >
                                {t('nav.pricing')}
                            </button>
                        </motion.div>
                    </div>
                </section>

                {/* 2. Philosophy — Translucent Alabaster veil framing the 3D Orbital Reformer Astrolabe */}
                <section
                    id="philosophy"
                    data-surface="light"
                    className="relative z-10 py-24 md:py-36 bg-aluna-alabaster/56 text-center"
                >
                    <div className="max-w-3xl mx-auto px-6 relative z-10">
                        <motion.div
                            initial={{ opacity: 0, y: 22 }}
                            whileInView={{ opacity: 1, y: 0 }}
                            viewport={{ once: true, amount: 0.35 }}
                            transition={{ duration: 0.7, ease: EASE_OUT }}
                            className="rounded-3xl bg-aluna-alabaster/70 backdrop-blur-[6px] px-6 py-10 sm:px-10 sm:py-12 border border-aluna-charcoal/[0.06]"
                        >
                            <div className="w-px h-10 bg-gradient-to-b from-transparent to-aluna-gold/70 mx-auto mb-8" />
                            <p className="label-eyebrow mb-6">
                                {t('home.philosophy.title')}
                            </p>
                            <h2 className="text-3xl sm:text-4xl md:text-5xl font-serif mb-8 text-aluna-charcoal italic leading-[1.12] tracking-[-0.02em] text-balance">
                                {t('home.philosophy.quote')}
                            </h2>
                            <p className="text-base text-aluna-stone leading-relaxed max-w-[60ch] mx-auto font-normal">
                                {t('home.philosophy.desc')}
                            </p>
                            <p className="mt-4 text-base text-aluna-stone leading-relaxed max-w-[60ch] mx-auto font-normal">
                                {t('home.philosophy.desc2')}
                            </p>
                            <div className="w-px h-10 bg-gradient-to-b from-aluna-gold/70 to-transparent mx-auto mt-8" />
                        </motion.div>
                    </div>
                </section>

                {/* 3. About — Warm Cream editorial spread with negative space for 3D Reformer rails & carriage */}
                <section
                    id="about"
                    data-surface="light"
                    className="relative z-10 py-24 md:py-32 bg-aluna-cream/64"
                >
                    <div className="max-w-7xl mx-auto px-6 lg:px-12">
                        {/* Header */}
                        <motion.div
                            initial={{ opacity: 0, y: 20 }}
                            whileInView={{ opacity: 1, y: 0 }}
                            viewport={{ once: true, amount: 0.3 }}
                            transition={{ duration: 0.65, ease: EASE_OUT }}
                            className="mb-12 md:mb-16 max-w-2xl"
                        >
                            <p className="label-eyebrow mb-4">{t('about.split.eyebrow')}</p>
                            <h2 className="text-4xl md:text-5xl lg:text-6xl font-serif text-aluna-charcoal leading-[1.06] tracking-[-0.02em] text-balance">
                                {t('about.hero.title')}
                            </h2>
                            <div className="w-12 h-px bg-aluna-gold-ink/50 mt-7" />
                        </motion.div>

                        {/* Editorial Lead + Two-column narrative */}
                        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-start">
                            <motion.div
                                initial={{ opacity: 0, y: 18 }}
                                whileInView={{ opacity: 1, y: 0 }}
                                viewport={{ once: true, amount: 0.25 }}
                                transition={{ duration: 0.65, ease: EASE_OUT }}
                                className="lg:col-span-5 space-y-6"
                            >
                                <p className="text-lg md:text-xl font-serif text-aluna-charcoal leading-relaxed">
                                    {t('about.split.p1')}
                                </p>
                                <p className="text-base leading-relaxed font-normal text-aluna-stone max-w-[60ch]">
                                    {t('about.split.p2')}
                                </p>
                            </motion.div>

                            <motion.div
                                initial={{ opacity: 0, y: 18 }}
                                whileInView={{ opacity: 1, y: 0 }}
                                viewport={{ once: true, amount: 0.25 }}
                                transition={{ duration: 0.65, delay: 0.08, ease: EASE_OUT }}
                                className="lg:col-span-6 lg:col-start-7 space-y-6"
                            >
                                <p className="text-base leading-relaxed font-normal text-aluna-stone max-w-[60ch]">
                                    {t('about.split.p3')}
                                </p>
                                <p className="text-base leading-relaxed font-normal text-aluna-stone max-w-[60ch]">
                                    {t('about.split.p4')}
                                </p>
                            </motion.div>
                        </div>

                        {/* Closing pull-quote — clean top hairline & high-contrast gold-ink */}
                        <motion.div
                            initial={{ opacity: 0, y: 16 }}
                            whileInView={{ opacity: 1, y: 0 }}
                            viewport={{ once: true, amount: 0.3 }}
                            transition={{ duration: 0.65, delay: 0.12, ease: EASE_OUT }}
                            className="mt-14 pt-10 border-t border-aluna-charcoal/10 max-w-3xl"
                        >
                            <p className="text-xl md:text-2xl font-serif text-aluna-charcoal italic leading-snug mb-1.5">
                                {t('about.closing.line1')}
                            </p>
                            <p className="text-xl md:text-2xl font-serif text-aluna-gold-ink italic leading-snug">
                                {t('about.closing.line2')}
                            </p>
                        </motion.div>
                    </div>
                </section>

                <ScheduleSection />
                <PricingSection />
                <FaqSection />
                <ReviewsSection />
                <LocationSection />
            </div>
        </>
    );
}
