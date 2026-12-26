import { Controller, type Control, type FieldValues, type Path } from 'react-hook-form';
import { useTranslation } from 'react-i18next';
import { useState, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { trackClassSelection } from '../../utils/analytics';

interface ClassSelectionDropdownProps<T extends FieldValues> {
    control: Control<T>;
    isDisabled?: boolean;
}

interface ClassOption {
    value: string;
    label: string;
}

const EASE_OUT: [number, number, number, number] = [0.23, 1, 0.32, 1];

export default function ClassSelectionDropdown<T extends FieldValues>({
    control,
    isDisabled,
}: ClassSelectionDropdownProps<T>) {
    const { t } = useTranslation();
    const [isOpen, setIsOpen] = useState(false);
    const [openDirection, setOpenDirection] = useState<'up' | 'down'>('up');
    const [focusedIdx, setFocusedIdx] = useState(0);
    const containerRef = useRef<HTMLDivElement>(null);
    const triggerRef = useRef<HTMLButtonElement>(null);

    const computeDirection = () => {
        const trigger = triggerRef.current;
        if (!trigger) return 'up' as const;
        const tRect = trigger.getBoundingClientRect();
        const scrollParent = trigger.closest('[data-lenis-prevent]') as HTMLElement | null;
        const bounds = scrollParent
            ? scrollParent.getBoundingClientRect()
            : { top: 0, bottom: window.innerHeight };
        const spaceAbove = tRect.top - bounds.top;
        const spaceBelow = bounds.bottom - tRect.bottom;
        return spaceAbove >= 112 || spaceAbove >= spaceBelow ? 'up' : 'down';
    };

    const classOptions: ClassOption[] = [
        { value: 'individual', label: t('pricing.individual.title') },
        { value: 'semi_private', label: t('pricing.semi_private.title') },
    ];

    useEffect(() => {
        if (!isOpen) return;
        const handleClick = (e: MouseEvent) => {
            if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
                setIsOpen(false);
            }
        };
        document.addEventListener('mousedown', handleClick);
        return () => document.removeEventListener('mousedown', handleClick);
    }, [isOpen]);

    return (
        <Controller
            name={'class' as Path<T>}
            control={control}
            rules={{ required: t('contact_modal.validation.required') }}
            render={({ field, fieldState: { error } }) => {
                const selectedIndex = classOptions.findIndex((opt) => opt.value === field.value);

                const selectOption = (opt: ClassOption) => {
                    field.onChange(opt.value);
                    trackClassSelection(opt.label);
                    setIsOpen(false);
                    triggerRef.current?.focus();
                };

                const handleKeyDown = (e: React.KeyboardEvent) => {
                    if (isDisabled) return;
                    if (e.key === 'Escape' && isOpen) {
                        e.stopPropagation();
                        e.preventDefault();
                        setIsOpen(false);
                        triggerRef.current?.focus();
                        return;
                    }
                    if (e.key === 'ArrowDown') {
                        e.preventDefault();
                        if (!isOpen) {
                            setOpenDirection(computeDirection());
                            setIsOpen(true);
                            setFocusedIdx(selectedIndex >= 0 ? selectedIndex : 0);
                        } else {
                            setFocusedIdx((prev) => (prev + 1) % classOptions.length);
                        }
                    } else if (e.key === 'ArrowUp') {
                        e.preventDefault();
                        if (!isOpen) {
                            setOpenDirection(computeDirection());
                            setIsOpen(true);
                            setFocusedIdx(selectedIndex >= 0 ? selectedIndex : classOptions.length - 1);
                        } else {
                            setFocusedIdx((prev) => (prev - 1 + classOptions.length) % classOptions.length);
                        }
                    } else if ((e.key === 'Enter' || e.key === ' ') && isOpen) {
                        e.preventDefault();
                        selectOption(classOptions[focusedIdx]);
                    }
                };

                return (
                    <div className="relative" ref={containerRef} onKeyDown={handleKeyDown}>
                        <label
                            id="modal-class-label"
                            htmlFor="modal-class-trigger"
                            className="block text-[10px] sm:text-[11px] uppercase tracking-[0.18em] text-aluna-stone font-medium mb-1.5"
                        >
                            {t('contact_modal.form.class_label')}
                        </label>

                        {/* Trigger */}
                        <button
                            ref={triggerRef}
                            id="modal-class-trigger"
                            type="button"
                            aria-haspopup="listbox"
                            aria-expanded={isOpen}
                            aria-labelledby="modal-class-label modal-class-trigger"
                            aria-invalid={!!error}
                            onClick={() => {
                                if (!isOpen) {
                                    setOpenDirection(computeDirection());
                                }
                                setIsOpen((prev) => !prev);
                                setFocusedIdx(selectedIndex >= 0 ? selectedIndex : 0);
                            }}
                            disabled={isDisabled}
                            className={`w-full px-3.5 py-2.5 sm:px-4 sm:py-3 bg-white rounded-xl text-sm text-left flex justify-between items-center disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer active:scale-[0.99] transition-[border-color,box-shadow,transform] duration-200 ${
                                isOpen
                                    ? 'border border-aluna-gold-ink ring-1 ring-aluna-gold-ink/30 shadow-sm'
                                    : error
                                      ? 'border border-red-500'
                                      : 'border border-aluna-charcoal/12 hover:border-aluna-charcoal/25'
                            }`}
                        >
                            <span className={field.value ? 'text-aluna-charcoal font-medium' : 'text-aluna-stone/70'}>
                                {field.value
                                    ? classOptions.find((opt) => opt.value === field.value)?.label
                                    : t('contact_modal.form.class_placeholder')}
                            </span>

                            <motion.svg
                                animate={{ rotate: isOpen ? 180 : 0 }}
                                transition={{ duration: 0.22, ease: EASE_OUT }}
                                className="w-4 h-4 text-aluna-stone flex-shrink-0 ml-2"
                                fill="none"
                                stroke="currentColor"
                                viewBox="0 0 24 24"
                                aria-hidden="true"
                            >
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                            </motion.svg>
                        </button>

                        {/* Dropdown listbox — flips up or down automatically based on available scroll-container room */}
                        <AnimatePresence>
                            {isOpen && (
                                <motion.div
                                    role="listbox"
                                    aria-labelledby="modal-class-label"
                                    initial={{ opacity: 0, y: openDirection === 'up' ? 4 : -4, scale: 0.97 }}
                                    animate={{ opacity: 1, y: 0, scale: 1 }}
                                    exit={{ opacity: 0, y: openDirection === 'up' ? 4 : -4, scale: 0.97 }}
                                    transition={{ duration: 0.18, ease: EASE_OUT }}
                                    style={{ transformOrigin: openDirection === 'up' ? 'bottom center' : 'top center' }}
                                    className={`absolute left-0 right-0 bg-white rounded-xl border border-aluna-charcoal/12 shadow-xl overflow-hidden z-50 ${
                                        openDirection === 'up' ? 'bottom-full mb-1.5' : 'top-full mt-1.5'
                                    }`}
                                >
                                    <div className="p-1.5">
                                        {classOptions.map((option, index) => {
                                            const isSelected = field.value === option.value;
                                            const isFocused = focusedIdx === index;
                                            return (
                                                <button
                                                    key={option.value}
                                                    type="button"
                                                    role="option"
                                                    aria-selected={isSelected}
                                                    onClick={() => selectOption(option)}
                                                    onMouseEnter={() => setFocusedIdx(index)}
                                                    className={`w-full text-left px-3.5 py-2.5 rounded-lg flex items-center justify-between transition-colors duration-150 cursor-pointer ${
                                                        isSelected
                                                            ? 'bg-aluna-cream text-aluna-charcoal font-medium'
                                                            : isFocused
                                                              ? 'bg-aluna-alabaster text-aluna-charcoal'
                                                              : 'text-aluna-stone hover:bg-aluna-alabaster'
                                                    }`}
                                                >
                                                    <span>{option.label}</span>
                                                    {isSelected && (
                                                        <svg
                                                            className="w-4 h-4 text-aluna-gold-ink flex-shrink-0"
                                                            fill="none"
                                                            stroke="currentColor"
                                                            viewBox="0 0 24 24"
                                                            aria-hidden="true"
                                                        >
                                                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.25} d="M5 13l4 4L19 7" />
                                                        </svg>
                                                    )}
                                                </button>
                                            );
                                        })}
                                    </div>
                                </motion.div>
                            )}
                        </AnimatePresence>

                        {error && (
                            <p role="alert" className="text-xs text-red-700 mt-1.5">
                                {error.message}
                            </p>
                        )}
                    </div>
                );
            }}
        />
    );
}
