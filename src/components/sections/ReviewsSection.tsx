import { useTranslation } from 'react-i18next';
import { motion } from 'framer-motion';
import { useRef, useState, useEffect, useCallback } from 'react';

const REVIEWS = [
    { name: "Elena Mergiu", text: "Echipa de profesioniști din domeniu și amenajarea conform celor mai înalte standarde sunt motivele pentru care aleg acest studio de pilates. Îl recomand cu căldură!" },
    { name: "Bianca E. V.", text: "O echipă foarte atentă, antrenamentele private și semi-private fac o diferență semnificativă în ceea ce privește execuția corectă a exercițiilor. Bonus, spațiul este curat și frumos decorat, recomand cu căldură!" },
    { name: "Oana Popescu", text: "Un spațiu modern, curat și bine organizat. Instructorii sunt profesioniști, răbdători și corectează postura în timpul exercițiilor, ceea ce face o mare diferență, mai ales pentru începători. Ședințele pot fi adaptate nivelului fiecărei persoane. Cu siguranță mă voi întoarce!" },
    { name: "Andreea M", text: "Recomand din toată inima Aluna Reformer Studio. Atmosfera este caldă și prietenoasă, iar profesionalismul se simte din prima ședință. Modul de lucru este foarte atent și personalizat, iar rezultatele se simt rapid – atât fizic, și ca stare de bine." },
    { name: "Nicoleta Ciurea", text: "Un loc care îți rămâne cu adevărat în suflet! Totul este superlativ: atmosfera, profesionalismul și energia oamenilor. M-am simțit minunat și m-aș întoarce oricând cu mare plăcere. Îl recomand din toată inima!" },
    { name: "Oana-Alexandra Petre", text: "Recomand cu căldură! Atmosferă foarte plăcută, instructori profesioniști și echipamente de calitate. M-am simțit excelent după fiecare ședință, iar faptul că antrenamentele sunt individualizate face o diferență uriașă. Deja văd rezultate!" },
    { name: "Vasilache Anca Maria", text: "Totul a fost minunat... Abia aștept să revin!" },
    { name: "Neicu Manuela", text: "Un loc cu o vibe bună, cu oameni super drăguți. Mi-a plăcut foarte mult, abia aștept să revin!" },
    { name: "Dibu Andreea", text: "Un loc cu o atmosferă prietenoasă, instructori foarte bine pregătiți care te susțin cu dedicare pe tot parcursul procesului! Un loc cald, fresh, o echipă fantastică! Recomand!! Top!" },
    { name: "Liliana Nicolae", text: "Instructori dedicați care lucrează cu tine exact ce ai nevoie. De asemenea, un spațiu foarte relaxant și frumos decorat." },
    { name: "Alexandra Ivan", text: "Ceea ce apreciez cel mai mult la acest studio de Pilates este faptul că antrenamentele sunt personalizate nevoilor mele și adaptate condiției mele. În plus, vibe-ul locului este uimitor! Îl recomand cu căldură!" },
    { name: "Loana Cazanescu", text: "Un spațiu frumos decorat și relaxant! Instructori buni și dedicați." },
    { name: "Ana-Maria Opris", text: "Studio grozav!" },
];

function getInitials(name: string): string {
    return name
        .split(' ')
        .slice(0, 2)
        .map((n) => n[0])
        .join('')
        .toUpperCase();
}

function StarIcon() {
    return (
        <svg className="w-3.5 h-3.5" viewBox="0 0 20 20" fill="currentColor" aria-hidden="true">
            <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
        </svg>
    );
}

const EASE_OUT: [number, number, number, number] = [0.23, 1, 0.32, 1];

export default function ReviewsSection() {
    const { t, i18n } = useTranslation();
    const isRo = (i18n.resolvedLanguage || i18n.language || 'ro').startsWith('ro');
    const scrollRef = useRef<HTMLDivElement>(null);
    const resumeTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
    const [currentIndex, setCurrentIndex] = useState(0);
    const [isPaused, setIsPaused] = useState(false);
    const [expanded, setExpanded] = useState<Record<number, boolean>>({});
    const [maxIndex, setMaxIndex] = useState(REVIEWS.length - 3);

    const getCardsPerView = useCallback((): number => {
        if (typeof window === 'undefined') return 3;
        if (window.innerWidth >= 1024) return 3;
        if (window.innerWidth >= 640) return 2;
        return 1;
    }, []);

    useEffect(() => {
        const syncBounds = () => {
            const nextMax = Math.max(0, REVIEWS.length - getCardsPerView());
            setMaxIndex(nextMax);
            setCurrentIndex((prev) => Math.min(prev, nextMax));
        };
        syncBounds();
        window.addEventListener('resize', syncBounds, { passive: true });
        return () => window.removeEventListener('resize', syncBounds);
    }, [getCardsPerView]);

    const scrollToIndex = useCallback((index: number) => {
        const container = scrollRef.current;
        if (!container) return;
        const targetCard = container.children[index] as HTMLElement | undefined;
        if (targetCard) {
            container.scrollTo({ left: targetCard.offsetLeft, behavior: 'smooth' });
        }
    }, []);

    const pauseTemporarily = useCallback(() => {
        setIsPaused(true);
        if (resumeTimerRef.current) clearTimeout(resumeTimerRef.current);
        resumeTimerRef.current = setTimeout(() => setIsPaused(false), 7000);
    }, []);

    useEffect(() => {
        return () => {
            if (resumeTimerRef.current) clearTimeout(resumeTimerRef.current);
        };
    }, []);

    const goTo = useCallback((index: number) => {
        const clamped = Math.max(0, Math.min(index, maxIndex));
        setCurrentIndex(clamped);
        scrollToIndex(clamped);
        pauseTemporarily();
    }, [maxIndex, scrollToIndex, pauseTemporarily]);

    const goPrev = useCallback(() => {
        goTo(currentIndex <= 0 ? maxIndex : currentIndex - 1);
    }, [currentIndex, maxIndex, goTo]);

    const goNext = useCallback(() => {
        goTo(currentIndex >= maxIndex ? 0 : currentIndex + 1);
    }, [currentIndex, maxIndex, goTo]);

    // Auto-advance every 5.5s (respects hover/focus/touch & prefers-reduced-motion)
    useEffect(() => {
        const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
        if (isPaused || reducedMotion) return;

        const id = setInterval(() => {
            setCurrentIndex((prev) => {
                const next = prev >= maxIndex ? 0 : prev + 1;
                scrollToIndex(next);
                return next;
            });
        }, 5500);
        return () => clearInterval(id);
    }, [isPaused, maxIndex, scrollToIndex]);

    const handleScroll = useCallback(() => {
        const container = scrollRef.current;
        if (!container || container.children.length < 2) return;
        const first = container.children[0] as HTMLElement;
        const second = container.children[1] as HTMLElement;
        const stride = Math.max(1, second.offsetLeft - first.offsetLeft);
        const newIndex = Math.round(container.scrollLeft / stride);
        setCurrentIndex(Math.max(0, Math.min(newIndex, maxIndex)));
    }, [maxIndex]);

    const stepCount = maxIndex + 1;

    return (
        <section
            id="reviews"
            data-surface="light"
            className="relative z-10 bg-aluna-cream/68 py-24 md:py-28"
        >
            <div className="max-w-7xl mx-auto px-6 lg:px-12">
                {/* Header */}
                <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true, amount: 0.3 }}
                    transition={{ duration: 0.65, ease: EASE_OUT }}
                    className="text-center mb-14"
                >
                    <p className="label-eyebrow">
                        {t('reviews.eyebrow')}
                    </p>
                    <h2 className="font-serif text-4xl md:text-5xl text-aluna-charcoal mt-4 mb-4 tracking-[-0.02em] leading-[1.08] text-balance">
                        {t('reviews.headline')}
                    </h2>

                    {/* Google rating row */}
                    <div className="inline-flex items-center justify-center gap-2.5 px-4 py-2 rounded-full bg-white/80 border border-aluna-charcoal/[0.08]">
                        <span className="flex items-center gap-0.5 text-aluna-gold-ink" aria-label={isRo ? '5 din 5 stele' : '5 out of 5 stars'}>
                            <StarIcon /><StarIcon /><StarIcon /><StarIcon /><StarIcon />
                        </span>
                        <span className="text-aluna-charcoal text-sm font-medium tabular-nums">5.0</span>
                        <span className="text-aluna-stone/60 text-sm" aria-hidden="true">·</span>
                        <span className="text-aluna-stone text-sm tabular-nums">13 {t('reviews.count')}</span>
                    </div>
                </motion.div>

                {/* Carousel wrapper */}
                <div
                    className="relative"
                    onMouseEnter={() => setIsPaused(true)}
                    onMouseLeave={() => setIsPaused(false)}
                    onFocusCapture={() => setIsPaused(true)}
                    onBlurCapture={() => setIsPaused(false)}
                >
                    {/* Prev button (desktop) */}
                    <button
                        type="button"
                        onClick={goPrev}
                        aria-label={isRo ? 'Recenzia anterioară' : 'Previous review'}
                        className="absolute -left-5 top-1/2 -translate-y-1/2 z-10 hidden sm:flex w-11 h-11 rounded-full items-center justify-center bg-white/90 backdrop-blur-md border border-aluna-charcoal/10 shadow-md text-aluna-charcoal hover:border-aluna-gold hover:bg-white active:scale-95 transition-[transform,background-color,border-color] duration-200 cursor-pointer"
                    >
                        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.75} d="M15 19l-7-7 7-7" />
                        </svg>
                    </button>

                    {/* Next button (desktop) */}
                    <button
                        type="button"
                        onClick={goNext}
                        aria-label={isRo ? 'Recenzia următoare' : 'Next review'}
                        className="absolute -right-5 top-1/2 -translate-y-1/2 z-10 hidden sm:flex w-11 h-11 rounded-full items-center justify-center bg-white/90 backdrop-blur-md border border-aluna-charcoal/10 shadow-md text-aluna-charcoal hover:border-aluna-gold hover:bg-white active:scale-95 transition-[transform,background-color,border-color] duration-200 cursor-pointer"
                    >
                        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.75} d="M9 5l7 7-7 7" />
                        </svg>
                    </button>

                    {/* Track */}
                    <div
                        ref={scrollRef}
                        onScroll={handleScroll}
                        onTouchStart={pauseTemporarily}
                        className="flex gap-4 overflow-x-auto [&::-webkit-scrollbar]:hidden [-ms-overflow-style:none] [scrollbar-width:none] py-3 snap-x snap-mandatory"
                    >
                        {REVIEWS.map((review, i) => {
                            const isLong = review.text.length > 160;
                            const isExpanded = !!expanded[i];
                            return (
                                <div
                                    key={review.name}
                                    className="snap-start flex-shrink-0 w-full sm:w-[calc(50%-8px)] lg:w-[calc(33.333%-11px)]"
                                >
                                    <article className="aluna-card aluna-card-lift p-7 h-full flex flex-col">
                                        <div className="flex items-center gap-3.5">
                                            <div className="w-10 h-10 rounded-full bg-aluna-cream border border-aluna-charcoal/[0.06] flex items-center justify-center text-aluna-gold-ink font-serif text-sm font-medium flex-shrink-0">
                                                {getInitials(review.name)}
                                            </div>
                                            <div>
                                                <p className="font-sans font-medium text-aluna-charcoal text-sm leading-snug">
                                                    {review.name}
                                                </p>
                                                <div
                                                    className="flex items-center gap-0.5 mt-1 text-aluna-gold-ink"
                                                    aria-label={isRo ? '5 din 5 stele' : '5 out of 5 stars'}
                                                >
                                                    <StarIcon /><StarIcon /><StarIcon /><StarIcon /><StarIcon />
                                                </div>
                                            </div>
                                        </div>

                                        <p
                                            lang="ro"
                                            className={`text-aluna-stone font-normal text-sm leading-relaxed mt-5 flex-1 ${
                                                isExpanded ? '' : 'line-clamp-4'
                                            }`}
                                        >
                                            {review.text}
                                        </p>

                                        {isLong && (
                                            <button
                                                type="button"
                                                onClick={() =>
                                                    setExpanded((prev) => ({ ...prev, [i]: !prev[i] }))
                                                }
                                                className="self-start mt-3 text-xs font-medium text-aluna-gold-ink hover:text-aluna-charcoal transition-colors duration-200 cursor-pointer"
                                            >
                                                {isExpanded
                                                    ? isRo ? 'Restrânge' : 'Show less'
                                                    : isRo ? 'Citește mai mult' : 'Read more'}
                                            </button>
                                        )}
                                    </article>
                                </div>
                            );
                        })}
                    </div>
                </div>

                {/* Mobile prev/next buttons */}
                <div className="flex items-center justify-center gap-3 mt-5 sm:hidden">
                    <button
                        type="button"
                        onClick={goPrev}
                        aria-label={isRo ? 'Recenzia anterioară' : 'Previous review'}
                        className="w-10 h-10 rounded-full flex items-center justify-center bg-white border border-aluna-charcoal/10 shadow-sm text-aluna-charcoal active:scale-95 transition-transform duration-150 cursor-pointer"
                    >
                        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.75} d="M15 19l-7-7 7-7" />
                        </svg>
                    </button>
                    <button
                        type="button"
                        onClick={goNext}
                        aria-label={isRo ? 'Recenzia următoare' : 'Next review'}
                        className="w-10 h-10 rounded-full flex items-center justify-center bg-white border border-aluna-charcoal/10 shadow-sm text-aluna-charcoal active:scale-95 transition-transform duration-150 cursor-pointer"
                    >
                        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.75} d="M9 5l7 7-7 7" />
                        </svg>
                    </button>
                </div>

                {/* Dot indicators with generous tap hit area */}
                <div className="flex items-center justify-center gap-1 mt-5">
                    {Array.from({ length: stepCount }).map((_, i) => (
                        <button
                            key={i}
                            type="button"
                            onClick={() => goTo(i)}
                            aria-label={isRo ? `Mergi la recenzia ${i + 1}` : `Go to review ${i + 1}`}
                            aria-current={i === currentIndex ? 'true' : undefined}
                            className="p-2 flex items-center justify-center cursor-pointer"
                        >
                            <span
                                className={`block rounded-full transition-[width,background-color] duration-200 ${
                                    i === currentIndex
                                        ? 'w-5 h-1.5 bg-aluna-gold-ink'
                                        : 'w-1.5 h-1.5 bg-aluna-stone/35 hover:bg-aluna-stone/70'
                                }`}
                            />
                        </button>
                    ))}
                </div>

                {/* Google link */}
                <div className="text-center mt-8">
                    <a
                        href="https://maps.app.goo.gl/TTGnkHSrDtsadZdV9"
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1.5 text-aluna-gold-ink text-xs uppercase tracking-[0.2em] font-medium hover:text-aluna-charcoal transition-colors duration-200"
                    >
                        {t('reviews.view_all')}
                    </a>
                </div>
            </div>
        </section>
    );
}
