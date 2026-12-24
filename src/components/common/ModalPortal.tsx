import { useState } from 'react';
import { createPortal } from 'react-dom';

interface ModalPortalProps {
    children: React.ReactNode;
}

export default function ModalPortal({ children }: ModalPortalProps) {
    const [portalRoot] = useState<HTMLElement | null>(() => {
        if (typeof document === 'undefined') return null;
        let root = document.getElementById('modal-root');
        if (!root) {
            root = document.createElement('div');
            root.id = 'modal-root';
            document.body.appendChild(root);
        }
        return root;
    });

    if (!portalRoot) return null;

    return createPortal(children, portalRoot);
}
