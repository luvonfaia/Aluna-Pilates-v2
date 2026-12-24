import { useEffect } from 'react';
import { useLocation } from 'react-router-dom';
import { getLenis } from '../../lib/lenis';
import { ScrollTrigger } from '../../lib/scrollTrigger';
import { updateScrollStore } from '../../lib/scrollStore';

export default function ScrollToTop() {
    const { pathname } = useLocation();

    useEffect(() => {
        const lenis = getLenis();
        if (lenis) {
            lenis.scrollTo(0, { immediate: true });
        } else {
            window.scrollTo(0, 0);
        }
        updateScrollStore(0, 0);
        requestAnimationFrame(() => {
            getLenis()?.resize();
            ScrollTrigger.refresh();
        });
    }, [pathname]);

    return null;
}
