import { useState, useEffect, useRef } from 'react';
import { motion } from 'framer-motion';
import { useLocation } from 'react-router-dom';
import { gsap } from '../../lib/scrollTrigger';
import { useTranslation } from 'react-i18next';
import { useContactModal } from '../../context/ContactModalContext';
import { getGmaBookingUrl } from '../../config/formConfig';

const EASE_OUT = 'cubic-bezier(0.23, 1, 0.32, 1)';
const MOTION_EASE: [number, number, number, number] = [0.23, 1, 0.32, 1];

// ─── Character-split text component ────────────────────────────────────────
function SplitLabel({
    text,
    charsOutRef,
    charsInRef,
    color,
}: {
    text: string;
    charsOutRef: React.MutableRefObject<(HTMLSpanElement | null)[]>;
    charsInRef: React.MutableRefObject<(HTMLSpanElement | null)[]>;
    color: string;
}) {
    const chars = text.split('');
    const sizeClass = 'text-[11px] lg:text-[12px]';
    return (
        <div className="relative flex items-center justify-center">
            <span className={`invisible ${sizeClass} font-medium tracking-[0.06em] select-none ${color}`}>
                {text}
            </span>

            <div className="absolute inset-0 flex items-center justify-center">
                {chars.map((char, i) => (
                    <div key={`out-${i}-${char}`} className="overflow-hidden h-[1.3em] flex items-center">
                        <span
                            ref={(el) => {
                                charsOutRef.current[i] = el;
                            }}
                            className={`inline-block ${sizeClass} font-medium tracking-[0.06em] ${color}`}
                        >
                            {char === ' ' ? '\u00A0' : char}
                        </span>
                    </div>
                ))}
            </div>

            <div className="absolute inset-0 flex items-center justify-center">
                {chars.map((char, i) => (
                    <div key={`in-${i}-${char}`} className="overflow-hidden h-[1.3em] flex items-center">
                        <span
                            ref={(el) => {
                                charsInRef.current[i] = el;
                            }}
                            className={`inline-block ${sizeClass} font-medium tracking-[0.06em] ${color}`}
                        >
                            {char === ' ' ? '\u00A0' : char}
                        </span>
                    </div>
                ))}
            </div>
        </div>
    );
}

function PhoneSVG({ className }: { className?: string }) {
    return (
        <svg className={`w-[18px] h-[18px] ${className ?? ''}`} viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
            <path d="M6.62 10.79c1.44 2.83 3.76 5.14 6.59 6.59l2.2-2.2c.27-.27.67-.36 1.02-.24 1.12.37 2.33.57 3.57.57.55 0 1 .45 1 1V20c0 .55-.45 1-1 1-9.39 0-17-7.61-17-17 0-.55.45-1 1-1h3.5c.55 0 1 .45 1 1 0 1.25.2 2.45.57 3.57.11.35.03.74-.25 1.02l-2.2 2.2z" />
        </svg>
    );
}

function CalendarSVG({ className }: { className?: string }) {
    return (
        <svg className={`w-[18px] h-[18px] ${className ?? ''}`} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.85" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
            <rect x="3" y="4" width="18" height="18" rx="2" />
            <path d="M16 2v4M8 2v4M3 10h18" />
        </svg>
    );
}

function WhatsAppSVG({ className }: { className?: string }) {
    return (
        <svg className={`w-[18px] h-[18px] ${className ?? ''}`} viewBox="0 0 24 24" fill="none" aria-hidden="true">
            <path
                fill="currentColor"
                d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413z"
            />
        </svg>
    );
}

export default function FloatingCTA({
    cookieBannerVisible = false,
    menuOpen = false,
}: {
    cookieBannerVisible?: boolean;
    menuOpen?: boolean;
}) {
    const { t, i18n } = useTranslation();
    const isRo = (i18n.resolvedLanguage || i18n.language || 'ro').startsWith('ro');
    const bookingUrl = getGmaBookingUrl(i18n.resolvedLanguage || i18n.language);
    const bookText = t('floating_cta.book');
    const { pathname } = useLocation();
    const { isOpen: modalOpen } = useContactModal();

    const [heroDarkInView, setHeroDarkInView] = useState(true);
    const onDark = pathname === '/' && heroDarkInView;
    const [bottomPx, setBottomPx] = useState(16);

    const phoneCharsOut = useRef<(HTMLSpanElement | null)[]>([]);
    const phoneCharsIn = useRef<(HTMLSpanElement | null)[]>([]);
    const contactCharsOut = useRef<(HTMLSpanElement | null)[]>([]);
    const contactCharsIn = useRef<(HTMLSpanElement | null)[]>([]);
    const waCharsOut = useRef<(HTMLSpanElement | null)[]>([]);
    const waCharsIn = useRef<(HTMLSpanElement | null)[]>([]);

    useEffect(() => {
        function update() {
            const sm = window.innerWidth >= 640;
            const base = sm ? 24 : 16;
            const extra = cookieBannerVisible ? (sm ? 72 : 134) : 0;
            setBottomPx(base + extra);
        }
        update();
        window.addEventListener('resize', update, { passive: true });
        return () => window.removeEventListener('resize', update);
    }, [cookieBannerVisible]);

    // Zero-reflow dark/light surface detection via IntersectionObserver (replaces elementsFromPoint thrash)
    useEffect(() => {
        if (pathname !== '/') return;

        const darkSections = Array.from(
            document.querySelectorAll<HTMLElement>('[data-surface="dark"]')
        );
        if (darkSections.length === 0) return;

        const observer = new IntersectionObserver(
            (entries) => {
                const anyDarkInBottomBand = entries.some((entry) => entry.isIntersecting);
                setHeroDarkInView(anyDarkInBottomBand);
            },
            {
                rootMargin: '-92% 0px -6% 0px',
                threshold: 0,
            }
        );

        darkSections.forEach((el) => observer.observe(el));
        return () => observer.disconnect();
    }, [pathname]);

    // Reset split-label char positions on mount AND whenever language/bookText changes (fixes RO->EN overlap glitch)
    useEffect(() => {
        phoneCharsOut.current.length = '0786 704 688'.length;
        phoneCharsIn.current.length = '0786 704 688'.length;
        contactCharsOut.current.length = bookText.length;
        contactCharsIn.current.length = bookText.length;
        waCharsOut.current.length = 'WhatsApp'.length;
        waCharsIn.current.length = 'WhatsApp'.length;

        const outNodes = [
            ...phoneCharsOut.current,
            ...contactCharsOut.current,
            ...waCharsOut.current,
        ].filter(Boolean) as HTMLSpanElement[];
        const inNodes = [
            ...phoneCharsIn.current,
            ...contactCharsIn.current,
            ...waCharsIn.current,
        ].filter(Boolean) as HTMLSpanElement[];

        gsap.set(outNodes, { yPercent: 0, opacity: 1 });
        gsap.set(inNodes, { yPercent: 140, opacity: 0 });
    }, [bookText]);

    const animateSplit = (
        outRef: React.MutableRefObject<(HTMLSpanElement | null)[]>,
        inRef: React.MutableRefObject<(HTMLSpanElement | null)[]>
    ) => {
        if (
            window.matchMedia('(prefers-reduced-motion: reduce)').matches ||
            !window.matchMedia('(hover: hover) and (pointer: fine)').matches
        ) {
            return;
        }

        const outChars = outRef.current.filter(Boolean) as HTMLSpanElement[];
        const inChars = inRef.current.filter(Boolean) as HTMLSpanElement[];
        gsap.killTweensOf([...outChars, ...inChars]);
        gsap.set(outChars, { yPercent: 0, opacity: 1 });
        gsap.set(inChars, { yPercent: 140, opacity: 0 });

        const tl = gsap.timeline();
        tl.to(outChars, { yPercent: -140, opacity: 0, duration: 0.28, ease: EASE_OUT, stagger: 0.012 }, 0);
        tl.to(inChars, { yPercent: 0, opacity: 1, duration: 0.28, ease: EASE_OUT, stagger: 0.012 }, 0);
    };

    const hidden = modalOpen || menuOpen;

    const dockClass = onDark
        ? 'bg-aluna-charcoal/55 border border-white/20 shadow-[0_12px_36px_rgba(0,0,0,0.32)]'
        : 'bg-aluna-alabaster/85 border border-aluna-charcoal/12 shadow-[0_12px_32px_-8px_rgba(30,30,30,0.16)]';

    const secondaryPillClass = onDark
        ? 'bg-white/14 text-white border border-white/18 hover:bg-white/22'
        : 'bg-white text-aluna-charcoal border border-aluna-charcoal/[0.08] hover:border-aluna-gold/50';

    const primaryPillClass = onDark
        ? 'bg-aluna-alabaster text-aluna-charcoal border border-white/50 hover:bg-aluna-gold'
        : 'bg-aluna-charcoal text-aluna-alabaster border border-aluna-charcoal hover:bg-aluna-gold-ink';

    return (
        <motion.div
            data-floating-cta
            initial={{ opacity: 0, y: 16 }}
            animate={{
                opacity: hidden ? 0 : 1,
                y: hidden ? 24 : 0,
                bottom: bottomPx,
            }}
            transition={{
                opacity: { duration: 0.28, ease: MOTION_EASE },
                y: { duration: 0.32, ease: MOTION_EASE },
                bottom: { duration: 0.32, ease: MOTION_EASE },
            }}
            style={{ pointerEvents: hidden ? 'none' : 'auto' }}
            className="fixed left-1/2 -translate-x-1/2 z-[201] flex flex-col items-center"
        >
            <div
                className={`flex items-center gap-1.5 p-1.5 rounded-full backdrop-blur-xl saturate-150 transition-[background-color,border-color,box-shadow] duration-300 ${dockClass}`}
            >
                {/* Phone pill */}
                <a
                    href="tel:+40786704688"
                    onMouseEnter={() => animateSplit(phoneCharsOut, phoneCharsIn)}
                    aria-label={isRo ? 'Sună la 0786 704 688' : 'Call 0786 704 688'}
                    className={`relative h-10 px-4 sm:px-4 rounded-full overflow-hidden flex items-center justify-center gap-0 sm:gap-2 cursor-pointer active:scale-[0.97] transition-[background-color,border-color,transform] duration-200 ${secondaryPillClass}`}
                >
                    <PhoneSVG className={onDark ? 'text-aluna-gold' : 'text-aluna-gold-ink'} />
                    <div className="hidden sm:block tabular-nums">
                        <SplitLabel
                            text="0786 704 688"
                            charsOutRef={phoneCharsOut}
                            charsInRef={phoneCharsIn}
                            color={onDark ? 'text-white' : 'text-aluna-charcoal'}
                        />
                    </div>
                </a>

                {/* Center Primary Booking pill */}
                <a
                    href={bookingUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    onMouseEnter={() => animateSplit(contactCharsOut, contactCharsIn)}
                    aria-label={isRo ? 'Rezervă o ședință' : 'Book a session'}
                    className={`relative h-10 px-5 sm:px-6 rounded-full overflow-hidden flex items-center justify-center gap-2 cursor-pointer active:scale-[0.97] transition-[background-color,color,border-color,transform] duration-200 shadow-sm ${primaryPillClass}`}
                >
                    <CalendarSVG className="sm:hidden flex-shrink-0" />
                    <div className="hidden sm:block">
                        <SplitLabel
                            text={bookText}
                            charsOutRef={contactCharsOut}
                            charsInRef={contactCharsIn}
                            color={onDark ? 'text-aluna-charcoal' : 'text-aluna-alabaster'}
                        />
                    </div>
                </a>

                {/* WhatsApp pill */}
                <a
                    href="https://wa.me/40786704688"
                    target="_blank"
                    rel="noopener noreferrer"
                    onMouseEnter={() => animateSplit(waCharsOut, waCharsIn)}
                    aria-label={isRo ? 'Contactează-ne pe WhatsApp' : 'Contact us on WhatsApp'}
                    className={`relative h-10 px-4 sm:px-4 rounded-full overflow-hidden flex items-center justify-center gap-0 sm:gap-2 cursor-pointer active:scale-[0.97] transition-[background-color,border-color,transform] duration-200 ${secondaryPillClass}`}
                >
                    <WhatsAppSVG className="text-[#25D366]" />
                    <div className="hidden sm:block">
                        <SplitLabel
                            text="WhatsApp"
                            charsOutRef={waCharsOut}
                            charsInRef={waCharsIn}
                            color={onDark ? 'text-white' : 'text-aluna-charcoal'}
                        />
                    </div>
                </a>
            </div>
        </motion.div>
    );
}
