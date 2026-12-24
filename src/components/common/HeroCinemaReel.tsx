import { useEffect, useRef, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';

interface CinemaShot {
    src: string;
    alt: string;
    from: { scale: number; x: string; y: string };
    to: { scale: number; x: string; y: string };
}

const CINEMA_SHOTS: CinemaShot[] = [
    {
        src: '/assets/hero/studio-1-detail.jpg',
        alt: 'Aluna Reformer Studio — cele două aparate Reformer din lemn și logo-ul ALUNA',
        from: { scale: 1.09, x: '-1.4%', y: '0.4%' },
        to: { scale: 1.02, x: '1.0%', y: '-0.4%' },
    },
    {
        src: '/assets/hero/studio-2-wide.jpg',
        alt: 'Aluna Reformer Studio — perspectivă amplă a sălii boutique cu 2 aparate Reformer',
        from: { scale: 1.02, x: '1.2%', y: '-0.3%' },
        to: { scale: 1.1, x: '-1.4%', y: '0.5%' },
    },
    {
        src: '/assets/hero/studio-3-mirrors.jpg',
        alt: 'Aluna Reformer Studio — oglinzile arcuite iluminate și aparatul Reformer',
        from: { scale: 1.08, x: '-1.0%', y: '0.3%' },
        to: { scale: 1.02, x: '1.2%', y: '-0.3%' },
    },
];

const SHOT_DURATION_MS = 6800;

/**
 * 60fps GPU-composited cinematic Hero reel built from real Aluna studio photography.
 * Replaces the unrealistic 12-machine AI clip with smooth steadycam motion,
 * cross-dissolves, scroll-linked depth parallax, and automatic offscreen pause.
 */
export default function HeroCinemaReel() {
    const wrapperRef = useRef<HTMLDivElement>(null);
    const [activeIdx, setActiveIdx] = useState(0);
    const [isInView, setIsInView] = useState(true);
    const [reducedMotion] = useState(() =>
        typeof window !== 'undefined'
            ? window.matchMedia('(prefers-reduced-motion: reduce)').matches
            : false
    );

    // Preload next shots silently for seamless cross-dissolves
    useEffect(() => {
        CINEMA_SHOTS.slice(1).forEach((shot) => {
            const img = new Image();
            img.src = shot.src;
        });
    }, []);

    // Pause cycling when Hero scrolls out of view
    useEffect(() => {
        const el = wrapperRef.current;
        if (!el) return;
        const obs = new IntersectionObserver(
            ([entry]) => setIsInView(entry.isIntersecting),
            { threshold: 0.05 }
        );
        obs.observe(el);
        return () => obs.disconnect();
    }, []);

    // Advance shots smoothly while visible
    useEffect(() => {
        if (reducedMotion || !isInView) return;
        const timer = setInterval(() => {
            setActiveIdx((prev) => (prev + 1) % CINEMA_SHOTS.length);
        }, SHOT_DURATION_MS);
        return () => clearInterval(timer);
    }, [reducedMotion, isInView]);

    // Subtle scroll-linked depth parallax on the hero backdrop (pure compositor transform)
    useEffect(() => {
        if (reducedMotion) return;
        let rafId = 0;
        const onScroll = () => {
            if (rafId) return;
            rafId = requestAnimationFrame(() => {
                rafId = 0;
                const el = wrapperRef.current;
                if (!el) return;
                const vh = window.innerHeight || 900;
                const p = Math.min(1, Math.max(0, window.scrollY / vh));
                el.style.transform = `translate3d(0, ${p * 36}px, 0) scale(${1 + p * 0.04})`;
            });
        };
        window.addEventListener('scroll', onScroll, { passive: true });
        return () => {
            window.removeEventListener('scroll', onScroll);
            if (rafId) cancelAnimationFrame(rafId);
        };
    }, [reducedMotion]);

    const currentShot = CINEMA_SHOTS[activeIdx];

    return (
        <div
            ref={wrapperRef}
            aria-hidden="true"
            className="absolute inset-0 w-full h-full overflow-hidden will-change-transform"
        >
            {reducedMotion ? (
                <img
                    src={CINEMA_SHOTS[0].src}
                    alt={CINEMA_SHOTS[0].alt}
                    className="absolute inset-0 w-full h-full object-cover object-center"
                />
            ) : (
                <AnimatePresence initial={false} mode="sync">
                    <motion.img
                        key={currentShot.src}
                        src={currentShot.src}
                        alt={currentShot.alt}
                        initial={{
                            opacity: 0,
                            scale: currentShot.from.scale,
                            x: currentShot.from.x,
                            y: currentShot.from.y,
                        }}
                        animate={{
                            opacity: 1,
                            scale: currentShot.to.scale,
                            x: currentShot.to.x,
                            y: currentShot.to.y,
                        }}
                        exit={{
                            opacity: 0,
                            transition: { duration: 1.5, ease: [0.4, 0, 0.2, 1] },
                        }}
                        transition={{
                            opacity: { duration: 1.5, ease: [0.4, 0, 0.2, 1] },
                            scale: { duration: SHOT_DURATION_MS / 1000 + 1.5, ease: 'linear' },
                            x: { duration: SHOT_DURATION_MS / 1000 + 1.5, ease: 'linear' },
                            y: { duration: SHOT_DURATION_MS / 1000 + 1.5, ease: 'linear' },
                        }}
                        className="absolute inset-0 w-full h-full object-cover object-center select-none pointer-events-none"
                        draggable={false}
                    />
                </AnimatePresence>
            )}
        </div>
    );
}
