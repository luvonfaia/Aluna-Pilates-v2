/**
 * Zero-re-render mutable store for Lenis scroll progress & velocity,
 * consumed by the persistent 3D WebGL stage at 60fps.
 */
export const scrollStore = {
    scrollY: 0,
    progress: 0, // normalized 0..1 across document
    velocity: 0,
    paused: false,
};

export function updateScrollStore(scrollY: number, velocity = 0): void {
    const maxScroll = Math.max(
        1,
        document.documentElement.scrollHeight - window.innerHeight
    );
    scrollStore.scrollY = scrollY;
    scrollStore.progress = Math.min(1, Math.max(0, scrollY / maxScroll));
    scrollStore.velocity = velocity;
}
