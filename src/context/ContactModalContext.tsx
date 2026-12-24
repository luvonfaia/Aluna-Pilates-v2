import React, { createContext, useContext, useState, useCallback } from 'react';

export type SubmissionState = 'idle' | 'loading' | 'success' | 'error';
export type SessionClassType = '' | 'individual' | 'semi_private';

interface ContactModalContextType {
    isOpen: boolean;
    submissionState: SubmissionState;
    errorMessage: string | null;
    preselectedClass: SessionClassType;
    openModal: (defaultClass?: SessionClassType) => void;
    closeModal: () => void;
    setSubmissionState: (state: SubmissionState) => void;
    setErrorMessage: (message: string | null) => void;
    resetForm: () => void;
}

const ContactModalContext = createContext<ContactModalContextType | undefined>(undefined);

export const ContactModalProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
    const [isOpen, setIsOpen] = useState(false);
    const [submissionState, setSubmissionState] = useState<SubmissionState>('idle');
    const [errorMessage, setErrorMessage] = useState<string | null>(null);
    const [preselectedClass, setPreselectedClass] = useState<SessionClassType>('');

    const openModal = useCallback((defaultClass: SessionClassType = '') => {
        setPreselectedClass(defaultClass);
        setIsOpen(true);
    }, []);

    const closeModal = useCallback(() => setIsOpen(false), []);

    const resetForm = useCallback(() => {
        setSubmissionState('idle');
        setErrorMessage(null);
        setPreselectedClass('');
    }, []);

    const value: ContactModalContextType = {
        isOpen,
        submissionState,
        errorMessage,
        preselectedClass,
        openModal,
        closeModal,
        setSubmissionState,
        setErrorMessage,
        resetForm,
    };

    return (
        <ContactModalContext.Provider value={value}>
            {children}
        </ContactModalContext.Provider>
    );
};

// eslint-disable-next-line react-refresh/only-export-components
export const useContactModal = (): ContactModalContextType => {
    const context = useContext(ContactModalContext);
    if (!context) {
        throw new Error('useContactModal must be used within ContactModalProvider');
    }
    return context;
};
