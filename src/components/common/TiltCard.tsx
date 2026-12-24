import { useRef, type ReactNode } from 'react';

interface TiltCardProps {
    children: ReactNode;
    className?: string;
    maxTiltDeg?: number;
}

/**
 * Restrained desktop-only 3D perspective micro-tilt wrapper (<= 2.2 deg)
 * with subtle warm champagne sheen. No-op on touch or prefers-reduced-motion.
 */
export default function TiltCard({
    children,
    className = '',
    maxTiltDeg = 2.2,
}: TiltCardProps) {
    const cardRef = useRef<HTMLDivElement>(null);

    const canTilt = () =>
        typeof window !== 'undefined' &&
        window.matchMedia('(hover: hover) and (pointer: fine)').matches &&
        !window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
        if (!canTilt()) return;
        const el = cardRef.current;
        if (!el) return;
        const rect = el.getBoundingClientRect();
        const nx = (e.clientX - rect.left) / rect.width - 0.5;
        const ny = (e.clientY - rect.top) / rect.height - 0.5;
        const rx = (-ny * maxTiltDeg * 2).toFixed(2);
        const ry = (nx * maxTiltDeg * 2).toFixed(2);
        el.style.transform = `perspective(1200px) rotateX(${rx}deg) rotateY(${ry}deg) translateZ(0)`;
    };

    const handlePointerLeave = () => {
        const el = cardRef.current;
        if (!el) return;
        el.style.transform = 'perspective(1200px) rotateX(0deg) rotateY(0deg) translateZ(0)';
    };

    return (
        <div
            ref={cardRef}
            onPointerMove={handlePointerMove}
            onPointerLeave={handlePointerLeave}
            style={{
                transition: 'transform 260ms cubic-bezier(0.23, 1, 0.32, 1)',
                transformStyle: 'preserve-3d',
            }}
            className={className}
        >
            {children}
        </div>
    );
}
