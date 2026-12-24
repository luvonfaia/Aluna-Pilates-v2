import { useRef, useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import { gsap } from '../../lib/scrollTrigger';
import { getGmaBookingUrl } from '../../config/formConfig';
import TiltCard from '../common/TiltCard';

const CheckIcon = () => (
    <svg
        className="w-[18px] h-[18px] text-aluna-gold-ink shrink-0 mt-0.5"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth={1.75}
        strokeLinecap="round"
        strokeLinejoin="round"
        aria-hidden="true"
    >
        <circle cx="12" cy="12" r="9.5" className="stroke-aluna-gold-ink/35" />
        <path d="M8.5 12.25l2.25 2.25 4.75-4.75" />
    </svg>
);

const scheduleRows = [
    { dayKey: 'schedule.days.mon_fri', time: '08:00 – 21:00' },
    { dayKey: 'schedule.days.saturday', time: '09:00 – 18:00' },
    { dayKey: 'schedule.days.sunday', closed: true },
];

export default function ScheduleSection() {
    const { t, i18n } = useTranslation();
    const bookingUrl = getGmaBookingUrl(i18n.resolvedLanguage || i18n.language);
    const benefits = t('schedule.benefits', { returnObjects: true }) as string[];

    const sectionRef   = useRef<HTMLElement>(null);
    const headerRef    = useRef<HTMLDivElement>(null);
    const leftCardRef  = useRef<HTMLDivElement>(null);
    const rightCardRef = useRef<HTMLDivElement>(null);
    const promoRef     = useRef<HTMLDivElement>(null);

    useEffect(() => {
        const mm = gsap.matchMedia();

        mm.add('(prefers-reduced-motion: no-preference)', () => {
            gsap.fromTo(
                headerRef.current,
                { opacity: 0, y: 32 },
                {
                    opacity: 1,
                    y: 0,
                    ease: 'none',
                    scrollTrigger: {
                        trigger: headerRef.current,
                        start: 'top 92%',
                        end: 'top 64%',
                        scrub: 0.7,
                    },
                }
            );

            gsap.fromTo(
                leftCardRef.current,
                { opacity: 0, y: 40, rotateX: 5 },
                {
                    opacity: 1,
                    y: 0,
                    rotateX: 0,
                    ease: 'none',
                    transformOrigin: 'center bottom',
                    scrollTrigger: {
                        trigger: leftCardRef.current,
                        start: 'top 92%',
                        end: 'top 62%',
                        scrub: 0.8,
                    },
                }
            );

            gsap.fromTo(
                rightCardRef.current,
                { opacity: 0, y: 50, rotateX: 5 },
                {
                    opacity: 1,
                    y: 0,
                    rotateX: 0,
                    ease: 'none',
                    transformOrigin: 'center bottom',
                    scrollTrigger: {
                        trigger: rightCardRef.current,
                        start: 'top 94%',
                        end: 'top 60%',
                        scrub: 0.9,
                    },
                }
            );

            gsap.fromTo(
                promoRef.current,
                { opacity: 0, y: 24 },
                {
                    opacity: 1,
                    y: 0,
                    ease: 'none',
                    scrollTrigger: {
                        trigger: promoRef.current,
                        start: 'top 94%',
                        end: 'top 72%',
                        scrub: 0.7,
                    },
                }
            );
        });

        return () => mm.revert();
    }, []);

    return (
        <section
            ref={sectionRef}
            id="schedule"
            data-surface="light"
            className="relative z-10 bg-aluna-alabaster/64 py-24 md:py-28"
        >
            {/* Header */}
            <div className="max-w-7xl mx-auto px-6 lg:px-12 mb-14 text-center">
                <div ref={headerRef}>
                    <p className="label-eyebrow mb-4">{t('schedule.eyebrow')}</p>
                    <h2 className="text-4xl md:text-5xl lg:text-6xl font-serif text-aluna-charcoal leading-[1.06] tracking-[-0.02em] text-balance">
                        {t('schedule.headline').split('|').map((part, i, arr) => (
                            <span key={i}>
                                {part}
                                {i < arr.length - 1 && (
                                    <span className="italic text-aluna-gold-ink font-light"> |</span>
                                )}
                            </span>
                        ))}
                    </h2>
                </div>
            </div>

            {/* Two-column cards — 3D perspective stage */}
            <div className="max-w-7xl mx-auto px-6 lg:px-12 perspective-stage">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6 md:gap-8">
                    {/* LEFT card — Class Schedule */}
                    <div ref={leftCardRef} className="h-full">
                        <TiltCard className="h-full">
                            <div className="aluna-card aluna-card-lift p-6 sm:p-10 lg:p-12 flex flex-col justify-between h-full">
                                <div>
                                    <p className="label-eyebrow mb-6">{t('schedule.schedule_title')}</p>
                                    <div className="divide-y divide-aluna-charcoal/[0.08]">
                                        {scheduleRows.map(({ dayKey, time, closed }) => (
                                            <div key={dayKey} className="flex justify-between items-center gap-4 py-5">
                                                <span className="font-sans text-sm text-aluna-charcoal font-medium">
                                                    {t(dayKey)}
                                                </span>
                                                {closed ? (
                                                    <span className="text-xs text-aluna-stone italic font-normal">
                                                        {t('schedule.closed')}
                                                    </span>
                                                ) : (
                                                    <span className="font-serif text-aluna-charcoal text-lg tabular-nums whitespace-nowrap">
                                                        {time}
                                                    </span>
                                                )}
                                            </div>
                                        ))}
                                    </div>
                                </div>

                                <div className="mt-8 pt-6 border-t border-aluna-charcoal/[0.08] flex items-center justify-between gap-4 text-xs text-aluna-stone">
                                    <span>Șos. Colentina nr. 16</span>
                                    <span className="tabular-nums font-medium text-aluna-charcoal">+40 786 704 688</span>
                                </div>
                            </div>
                        </TiltCard>
                    </div>

                    {/* RIGHT card — Why Aluna? (benefit-list strictly contained & responsive) */}
                    <div ref={rightCardRef} className="h-full">
                        <TiltCard className="h-full">
                            <div className="aluna-card-warm aluna-card-lift p-6 sm:p-10 lg:p-12 flex flex-col overflow-hidden h-full">
                                <p className="label-eyebrow mb-6">{t('schedule.why_title')}</p>
                                <ul className="benefit-list space-y-5 flex-1 w-full min-w-0">
                                    {benefits.map((benefit, i) => (
                                        <li key={i} className="flex items-start gap-3.5 w-full min-w-0">
                                            <CheckIcon />
                                            <span className="text-aluna-charcoal font-normal leading-relaxed text-sm sm:text-base break-words min-w-0">
                                                {benefit}
                                            </span>
                                        </li>
                                    ))}
                                </ul>
                            </div>
                        </TiltCard>
                    </div>
                </div>

                {/* Promo ribbon + CTA */}
                <div ref={promoRef} className="mt-6 md:mt-8">
                    <div className="rounded-2xl bg-aluna-charcoal py-5 px-6 sm:px-10 text-center border border-aluna-gold/20 shadow-lg">
                        <p className="text-aluna-gold font-serif text-base sm:text-lg italic tracking-wide">
                            {t('schedule.promo')}
                        </p>
                    </div>
                    <div className="flex justify-center mt-8">
                        <a
                            href={bookingUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="btn-primary"
                        >
                            {t('schedule.cta')}
                        </a>
                    </div>
                </div>
            </div>
        </section>
    );
}
