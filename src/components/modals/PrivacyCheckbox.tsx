import { Controller, type Control, type FieldValues, type Path } from 'react-hook-form';
import { useTranslation } from 'react-i18next';
import { Link } from 'react-router-dom';

interface PrivacyCheckboxProps<T extends FieldValues> {
    control: Control<T>;
    isDisabled?: boolean;
}

export default function PrivacyCheckbox<T extends FieldValues>({
    control,
    isDisabled,
}: PrivacyCheckboxProps<T>) {
    const { t } = useTranslation();

    return (
        <Controller
            name={'privacy_agreed' as Path<T>}
            control={control}
            rules={{ required: t('contact_modal.validation.required') }}
            render={({ field: { value, onChange, onBlur, name, ref }, fieldState: { error } }) => (
                <div>
                    <label className="flex items-start gap-3 cursor-pointer group">
                        <input
                            ref={ref}
                            type="checkbox"
                            name={name}
                            checked={Boolean(value)}
                            onChange={(e) => onChange(e.target.checked)}
                            onBlur={onBlur}
                            disabled={isDisabled}
                            className="mt-0.5 w-4 h-4 rounded border border-aluna-charcoal/30 accent-aluna-gold-ink cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
                        />
                        <span className="text-xs text-aluna-stone leading-relaxed group-hover:text-aluna-charcoal transition-colors duration-150">
                            {t('contact_modal.form.privacy_label')}{' '}
                            <Link
                                to="/privacy"
                                target="_blank"
                                rel="noopener noreferrer"
                                className="text-aluna-gold-ink hover:underline font-medium"
                            >
                                {t('contact_modal.form.privacy_link')}
                            </Link>
                        </span>
                    </label>
                    {error && (
                        <p role="alert" className="text-xs text-red-700 mt-1.5">
                            {error.message}
                        </p>
                    )}
                </div>
            )}
        />
    );
}
