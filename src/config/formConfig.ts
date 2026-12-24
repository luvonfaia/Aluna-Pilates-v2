/**
 * External booking platform URL (Gym Management App)
 */
export const GMA_BOOKING_URL =
    'https://alunareformerstudio.gym-management-app.com/leads/new?locale=ro&mobile_app=true';

export function getGmaBookingUrl(language?: string): string {
    const locale = language && language.startsWith('en') ? 'en' : 'ro';
    return `https://alunareformerstudio.gym-management-app.com/leads/new?locale=${locale}&mobile_app=true`;
}

/**
 * Contact Form Configuration
 */
export const formConfig = {
    successAutoCloseDelay: 3000,
    successMessage: {
        showCheckmark: true,
        playSound: false,
        triggerConfetti: false,
    },
    submission: {
        debounceMs: 1000,
        timeoutMs: 10000,
    },
    validation: {
        nameMinLength: 2,
        phonePattern: /^\+?[0-9\s\-().]{7,18}$/,
        emailPattern: /^[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}$/i,
    },
    animations: {
        modalEntranceDuration: 0.3,
        stateTransitionDuration: 0.35,
        checkmarkRotationDuration: 0.45,
    },
    formspree: {
        baseUrl: 'https://formspree.io/f',
        subject: 'New Class Inquiry - ALUNA',
    },
};

export const getSuccessConfig = () => ({
    autoCloseDelay: formConfig.successAutoCloseDelay,
    showCheckmark: formConfig.successMessage.showCheckmark,
    playSound: formConfig.successMessage.playSound,
    triggerConfetti: formConfig.successMessage.triggerConfetti,
});
