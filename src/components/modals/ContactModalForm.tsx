import { useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { useTranslation } from 'react-i18next';
import { motion } from 'framer-motion';
import { useContactModal } from '../../context/ContactModalContext';
import { formConfig } from '../../config/formConfig';
import ClassSelectionDropdown from './ClassSelectionDropdown';
import PrivacyCheckbox from './PrivacyCheckbox';
import { trackFormSubmit, trackFormSuccess, trackFormError } from '../../utils/analytics';

interface ContactFormData {
    name: string;
    email: string;
    phone?: string;
    class: string;
    privacy_agreed: boolean;
}

export default function ContactModalForm() {
    const { t } = useTranslation();
    const { setSubmissionState, setErrorMessage, preselectedClass } = useContactModal();

    const {
        register,
        handleSubmit,
        watch,
        setValue,
        control,
        formState: { errors, isSubmitting },
    } = useForm<ContactFormData>({
        defaultValues: {
            name: '',
            email: '',
            phone: '',
            class: preselectedClass || '',
            privacy_agreed: false,
        },
        mode: 'onChange',
    });

    useEffect(() => {
        if (preselectedClass) {
            setValue('class', preselectedClass, { shouldValidate: true });
        }
    }, [preselectedClass, setValue]);

    const agreePrivacy = watch('privacy_agreed');

    const onSubmit = async (data: ContactFormData) => {
        setSubmissionState('loading');
        trackFormSubmit(data.class);

        const classNames: Record<string, string> = {
            individual: t('pricing.individual.title'),
            semi_private: t('pricing.semi_private.title'),
        };

        const className = classNames[data.class] || data.class;
        const formData = {
            name: data.name,
            email: data.email,
            phone: data.phone || 'N/A',
            class: className,
            _subject: formConfig.formspree.subject,
            _reply_to: data.email,
        };

        const controller = new AbortController();
        const timeout = setTimeout(() => controller.abort(), formConfig.submission.timeoutMs);

        try {
            const formspreeId = import.meta.env.VITE_FORMSPREE_ID;
            if (!formspreeId) {
                throw new Error('Formspree ID not configured');
            }

            const response = await fetch(`${formConfig.formspree.baseUrl}/${formspreeId}`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    Accept: 'application/json',
                },
                body: JSON.stringify(formData),
                signal: controller.signal,
            });

            if (response.ok) {
                trackFormSuccess(className);
                setSubmissionState('success');
            } else {
                let errorMsg = t('contact_modal.states.error_message');
                try {
                    const errorData = await response.json();
                    if (errorData?.error) errorMsg = errorData.error;
                } catch {
                    // Non-JSON server error fallback
                }
                trackFormError(errorMsg);
                setErrorMessage(errorMsg);
                setSubmissionState('error');
            }
        } catch (error) {
            const message =
                error instanceof Error ? error.message : t('contact_modal.states.error_message');
            trackFormError(message);
            setErrorMessage(message);
            setSubmissionState('error');
        } finally {
            clearTimeout(timeout);
        }
    };

    const inputClass =
        'w-full px-4 py-3 bg-white border border-aluna-charcoal/12 rounded-xl text-aluna-charcoal placeholder:text-aluna-stone/70 focus:outline-none focus:border-aluna-gold-ink focus:ring-1 focus:ring-aluna-gold-ink transition-[border-color,box-shadow] duration-200';

    return (
        <motion.form
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.24 }}
            onSubmit={handleSubmit(onSubmit)}
            className="space-y-4"
        >
            {/* Name Field */}
            <div>
                <label
                    htmlFor="modal-name"
                    className="block text-[11px] uppercase tracking-[0.2em] text-aluna-stone font-medium mb-2"
                >
                    {t('contact_modal.form.name_label')}
                </label>
                <input
                    id="modal-name"
                    type="text"
                    aria-invalid={!!errors.name}
                    placeholder={t('contact_modal.form.name_placeholder')}
                    {...register('name', {
                        required: t('contact_modal.validation.required'),
                        minLength: {
                            value: formConfig.validation.nameMinLength,
                            message: t('contact_modal.validation.name_min'),
                        },
                    })}
                    className={inputClass}
                    disabled={isSubmitting}
                />
                {errors.name && (
                    <p role="alert" className="text-xs text-red-700 mt-1">
                        {errors.name.message}
                    </p>
                )}
            </div>

            {/* Email Field */}
            <div>
                <label
                    htmlFor="modal-email"
                    className="block text-[11px] uppercase tracking-[0.2em] text-aluna-stone font-medium mb-2"
                >
                    {t('contact_modal.form.email_label')}
                </label>
                <input
                    id="modal-email"
                    type="email"
                    aria-invalid={!!errors.email}
                    placeholder={t('contact_modal.form.email_placeholder')}
                    {...register('email', {
                        required: t('contact_modal.validation.required'),
                        pattern: {
                            value: formConfig.validation.emailPattern,
                            message: t('contact_modal.validation.email_invalid'),
                        },
                    })}
                    className={inputClass}
                    disabled={isSubmitting}
                />
                {errors.email && (
                    <p role="alert" className="text-xs text-red-700 mt-1">
                        {errors.email.message}
                    </p>
                )}
            </div>

            {/* Phone Field */}
            <div>
                <label
                    htmlFor="modal-phone"
                    className="block text-[11px] uppercase tracking-[0.2em] text-aluna-stone font-medium mb-2"
                >
                    {t('contact_modal.form.phone_label')}
                </label>
                <input
                    id="modal-phone"
                    type="tel"
                    aria-invalid={!!errors.phone}
                    placeholder={t('contact_modal.form.phone_placeholder')}
                    {...register('phone', {
                        pattern: {
                            value: formConfig.validation.phonePattern,
                            message: t('contact_modal.validation.phone_invalid'),
                        },
                    })}
                    className={inputClass}
                    disabled={isSubmitting}
                />
                {errors.phone && (
                    <p role="alert" className="text-xs text-red-700 mt-1">
                        {errors.phone.message}
                    </p>
                )}
            </div>

            {/* Class Selection */}
            <ClassSelectionDropdown control={control} isDisabled={isSubmitting} />

            {/* Privacy Checkbox */}
            <PrivacyCheckbox control={control} isDisabled={isSubmitting} />

            {/* Submit Button */}
            <div className="sticky bottom-0 -mx-6 sm:-mx-8 px-6 sm:px-8 pt-3 pb-7 bg-aluna-cream">
                <button
                    type="submit"
                    disabled={isSubmitting || !agreePrivacy}
                    className="btn-primary w-full disabled:opacity-50 disabled:cursor-not-allowed"
                >
                    {isSubmitting ? t('contact_modal.form.submitting') : t('contact_modal.form.submit')}
                </button>
            </div>
        </motion.form>
    );
}
