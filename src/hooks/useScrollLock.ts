import { useEffect } from 'react';
import { getLenis } from '../lib/lenis';
import { scrollStore } from '../lib/scrollStore';

let lockCount = 0;

/**
 * Ref-counted scroll lock coordinating native overflow, Lenis, and 3D stage pause.
 */
export function useScrollLock(active: boolean) {
    useEffect(() => {
        if (!active) return;

        lockCount += 1;
        if (lockCount === 1) {
            document.body.style.overflow = 'hidden';
            getLenis()?.stop();
            scrollStore.paused = true;
        }

        return () => {
            lockCount = Math.max(0, lockCount - 1);
            if (lockCount === 0) {
                document.body.style.overflow = '';
                getLenis()?.start();
                scrollStore.paused = false;
            }
        };
    }, [active]);
}
