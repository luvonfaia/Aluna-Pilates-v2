import { track } from '@vercel/analytics';

/**
 * Privacy-friendly analytics utility powered by Vercel Web Analytics
 * with optional GA4 fallback if window.gtag is present.
 */
interface WindowWithGtag extends Window {
    gtag?: (command: string, event: string, params?: Record<string, unknown>) => void;
}

function sendEvent(event: string, params: Record<string, string | number | boolean> = {}) {
    if (typeof window === 'undefined') return;
    try {
        track(event, params);
    } catch {
        // Non-blocking in local dev or ad-blocked contexts
    }
    const win = window as WindowWithGtag;
    if (typeof win.gtag === 'function') {
        win.gtag('event', event, { timestamp: new Date().toISOString(), ...params });
    }
}

export const trackModalOpen = () =>
    sendEvent('contact_modal_opened');

export const trackFormSubmit = (selectedClass?: string) =>
    sendEvent('contact_form_submitted', selectedClass ? { selected_class: selectedClass } : {});

export const trackFormSuccess = (selectedClass?: string) =>
    sendEvent('contact_form_success', selectedClass ? { selected_class: selectedClass } : {});

export const trackFormError = (errorMessage?: string) =>
    sendEvent('contact_form_error', errorMessage ? { error_message: errorMessage.slice(0, 120) } : {});

export const trackModalClose = (submissionState?: 'idle' | 'loading' | 'success' | 'error') =>
    sendEvent('contact_modal_closed', submissionState ? { form_state: submissionState } : {});

export const trackClassSelection = (className: string) =>
    sendEvent('class_selected', { class_name: className });
