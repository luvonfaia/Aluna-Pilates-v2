import { useRef, useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import { gsap } from '../../lib/scrollTrigger';
import { getGmaBookingUrl } from '../../config/formConfig';
import { useContactModal } from '../../context/ContactModalContext';
import TiltCard from '../common/TiltCard';

interface PricingItem {
    name: string;
    detail: string;
    original: string;
    price: string;
}

function PricingCard({
    title,
    subtitle,
    items,
    bookingUrl,
    bookLabel,
    inquireLabel,
    onInquire,
    accent = false,
}: {
    title: string;
    subtitle: string;
    items: PricingItem[];
    bookingUrl: string;
    bookLabel: string;
    inquireLabel: string;
    onInquire: () => void;
    accent?: boolean;
}) {
    return (
        <div
            className={`aluna-card aluna-card-lift p-6 sm:p-10 lg:p-12 h-full flex flex-col ${
                accent ? 'ring-1 ring-aluna-gold/40' : ''
            }`}
        >
            <div className="flex flex-wrap items-baseline justify-between gap-2 mb-6">
                <h3 className="text-2xl md:text-3xl font-serif text-aluna-charcoal tracking-[-0.015em]">
                    {title}
                </h3>
                {subtitle ? (
                    <span className="text-xs font-medium text-aluna-gold-ink tracking-wide">
                        {subtitle}
                    </span>
                ) : null}
            </div>

            <div className="w-full h-px bg-aluna-charcoal/[0.08] mb-2" />

            <div className="divide-y divide-aluna-charcoal/[0.07] flex-1">
                {items.map((item, i) => (
                    <div
                        key={i}
                        className="flex items-center justify-between gap-4 py-4 px-2 -mx-2 rounded-xl hover:bg-aluna-cream/55 transition-colors duration-150"
                    >
                        <div className="min-w-0">
                            <p className="text-aluna-charcoal font-medium text-sm sm:text-[15px]">
                                {item.name}
                            </p>
                            {item.detail ? (
                                <p className="text-aluna-stone text-xs mt-0.5 font-normal">
                                    {item.detail}
                                </p>
                            ) : null}
                        </div>
                        <div className="text-right shrink-0">
                            {item.original ? (
                                <p className="text-aluna-stone/70 text-xs line-through tabular-nums">
                                    {item.original}
                                </p>
                            ) : null}
                            <p className="text-aluna-charcoal font-serif text-xl tabular-nums whitespace-nowrap">
                                {item.price}
                            </p>
                        </div>
                    </div>
                ))}
            </div>

            <div className="mt-7 pt-6 border-t border-aluna-charcoal/[0.08] flex flex-wrap items-center justify-between gap-3">
                <a
                    href={bookingUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="btn-primary px-6 py-2.5 text-[11px]"
                >
                    {bookLabel}
                </a>
                <button
                    type="button"
                    onClick={onInquire}
                    className="text-xs font-medium text-aluna-gold-ink hover:text-aluna-charcoal transition-colors duration-200 cursor-pointer py-1"
                >
                    {inquireLabel} →
                </button>
            </div>
        </div>
    );
}

export default function PricingSection() {
    const { t, i18n } = useTranslation();
    const { openModal } = useContactModal();
    const isRo = (i18n.resolvedLanguage || i18n.language || 'ro').startsWith('ro');
    const bookingUrl = getGmaBookingUrl(i18n.resolvedLanguage || i18n.language);

    const individualItems  = t('pricing.individual.items',   { returnObjects: true }) as PricingItem[];
    const semiPrivateItems = t('pricing.semi_private.items', { returnObjects: true }) as PricingItem[];

    const headerRef     = useRef<HTMLDivElement>(null);
    const individualRef = useRef<HTMLDivElement>(null);
    const semiRef       = useRef<HTMLDivElement>(null);

    useEffect(() => {
        const mm = gsap.matchMedia();

        mm.add('(prefers-reduced-motion: no-preference) and (min-width: 1024px)', () => {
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

            // Subtle 3D perspective swing instead of jarring ±320px sweep (zero shadow clipping)
            gsap.fromTo(
                individualRef.current,
                { opacity: 0, y: 36, rotateY: 5, rotateX: 3 },
                {
                    opacity: 1,
                    y: 0,
                    rotateY: 0,
                    rotateX: 0,
                    ease: 'none',
                    transformOrigin: 'right center',
                    scrollTrigger: {
                        trigger: individualRef.current,
                        start: 'top 92%',
                        end: 'top 60%',
                        scrub: 0.8,
                    },
                }
            );

            gsap.fromTo(
                semiRef.current,
                { opacity: 0, y: 44, rotateY: -5, rotateX: 3 },
                {
                    opacity: 1,
                    y: 0,
                    rotateY: 0,
                    rotateX: 0,
                    ease: 'none',
                    transformOrigin: 'left center',
                    scrollTrigger: {
                        trigger: semiRef.current,
                        start: 'top 94%',
                        end: 'top 60%',
                        scrub: 0.9,
                    },
                }
            );
        });

        mm.add('(prefers-reduced-motion: no-preference) and (max-width: 1023px)', () => {
            gsap.fromTo(
                headerRef.current,
                { opacity: 0, y: 24 },
                {
                    opacity: 1,
                    y: 0,
                    ease: 'none',
                    scrollTrigger: {
                        trigger: headerRef.current,
                        start: 'top 92%',
                        end: 'top 56%',
                        scrub: 0.9,
                    },
                }
            );

            [individualRef.current, semiRef.current].forEach((el) => {
                gsap.fromTo(
                    el,
                    { opacity: 0, y: 36 },
                    {
                        opacity: 1,
                        y: 0,
                        ease: 'none',
                        scrollTrigger: {
                            trigger: el,
                            start: 'top 92%',
                            end: 'top 50%',
                            scrub: 1,
                        },
                    }
                );
            });
        });

        return () => mm.revert();
    }, []);

    return (
        <section
            id="pricing"
            data-surface="light"
            className="relative z-10 bg-aluna-cream/64 py-24 md:py-28"
        >
            {/* Header */}
            <div className="max-w-7xl mx-auto px-6 lg:px-12 mb-12">
                <div ref={headerRef}>
                    <p className="label-eyebrow mb-4">{t('pricing.eyebrow')}</p>
                    <h2 className="text-4xl md:text-5xl lg:text-6xl font-serif text-aluna-charcoal mb-4 leading-[1.06] tracking-[-0.02em]">
                        {t('pricing.headline')}
                    </h2>
                    <p className="text-aluna-stone font-normal max-w-xl leading-relaxed mb-6">
                        {t('pricing.subtitle')}
                    </p>
                    <div className="w-12 h-px bg-aluna-gold-ink/50" />
                </div>
            </div>

            {/* Pricing grid — overflow-x-clip keeps card shadows completely unclipped */}
            <div className="max-w-7xl mx-auto px-6 lg:px-12 overflow-x-clip perspective-stage">
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 lg:gap-8 py-2">
                    <div ref={individualRef} className="h-full">
                        <TiltCard className="h-full">
                            <PricingCard
                                title={t('pricing.individual.title')}
                                subtitle={t('pricing.individual.subtitle')}
                                items={individualItems}
                                bookingUrl={bookingUrl}
                                bookLabel={t('nav.book')}
                                inquireLabel={isRo ? 'Întreabă despre pachet' : 'Ask about this package'}
                                onInquire={() => openModal('individual')}
                                accent
                            />
                        </TiltCard>
                    </div>
                    <div ref={semiRef} className="h-full">
                        <TiltCard className="h-full">
                            <PricingCard
                                title={t('pricing.semi_private.title')}
                                subtitle={t('pricing.semi_private.subtitle')}
                                items={semiPrivateItems}
                                bookingUrl={bookingUrl}
                                bookLabel={t('nav.book')}
                                inquireLabel={isRo ? 'Întreabă despre pachet' : 'Ask about this package'}
                                onInquire={() => openModal('semi_private')}
                            />
                        </TiltCard>
                    </div>
                </div>
            </div>
        </section>
    );
}
