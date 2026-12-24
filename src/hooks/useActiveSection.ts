import { useState, useEffect } from 'react';
import { useLocation } from 'react-router-dom';
import { getLenis } from '../lib/lenis';
import { scrollStore } from '../lib/scrollStore';

const SECTION_IDS = ['home', 'about', 'schedule', 'pricing', 'faq', 'reviews'] as const;
export type SectionId = (typeof SECTION_IDS)[number];

export function scrollToSection(id: string) {
    // Ensure scroll isn't still locked from a just-closed mobile menu or modal
    document.body.style.overflow = '';
    scrollStore.paused = false;

    const lenis = getLenis();
    if (lenis) {
        lenis.resize();
        lenis.start();
    }

    if (id === 'home') {
        if (lenis) {
            lenis.scrollTo(0, { force: true });
        } else {
            window.scrollTo({ top: 0, behavior: 'smooth' });
        }
        return;
    }

    const el = document.getElementById(id);
    if (!el) return;

    const offset = window.innerWidth < 768 ? -104 : -132;
    if (lenis) {
        lenis.scrollTo(el, { offset, force: true });
    } else {
        const top = el.getBoundingClientRect().top + window.scrollY + offset;
        window.scrollTo({
            top,
            behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth',
        });
    }
}

export function useActiveSection(): SectionId {
    const [active, setActive] = useState<SectionId>('home');
    const { pathname } = useLocation();

    useEffect(() => {
        if (pathname !== '/') return;

        const observers: IntersectionObserver[] = [];

        SECTION_IDS.forEach((id) => {
            const el = document.getElementById(id);
            if (!el) return;

            const obs = new IntersectionObserver(
                ([entry]) => {
                    if (entry.isIntersecting) setActive(id);
                },
                { rootMargin: '-32% 0px -55% 0px', threshold: 0 }
            );

            obs.observe(el);
            observers.push(obs);
        });

        return () => observers.forEach((o) => o.disconnect());
    }, [pathname]);

    return active;
}
