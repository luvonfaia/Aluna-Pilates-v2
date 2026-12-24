import { useState, useEffect } from 'react';
import { useLocation } from 'react-router-dom';
import { scrollTo } from '../lib/lenis';

const SECTION_IDS = ['home', 'about', 'schedule', 'pricing', 'reviews'] as const;
export type SectionId = (typeof SECTION_IDS)[number];

export function scrollToSection(id: string) {
    if (id === 'home') {
        if (scrollTo) {
            scrollTo(0);
        }
        window.scrollTo({ top: 0, behavior: 'smooth' });
        return;
    }
    const el = document.getElementById(id);
    if (el) {
        const offset = window.innerWidth < 768 ? -104 : -132;
        scrollTo(el, { offset });
        // Native fallback when Lenis is bypassed (prefers-reduced-motion)
        if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
            const top = el.getBoundingClientRect().top + window.scrollY + offset;
            window.scrollTo({ top, behavior: 'auto' });
        }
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
