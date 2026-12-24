import { Helmet } from 'react-helmet-async';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { useForm } from 'react-hook-form';
import { motion } from 'framer-motion';
import { Link } from 'react-router-dom';
import PageTransition from '../components/common/PageTransition';
import { formConfig } from '../config/formConfig';

interface StandaloneContactFormData {
    name: string;
    email: string;
    message: string;
    privacy_agreed: boolean;
}

const EASE_OUT: [number, number, number, number] = [0.23, 1, 0.32, 1];

export default function Contact() {
    const { t, i18n } = useTranslation();
    const isRo = (i18n.resolvedLanguage || i18n.language || 'ro').startsWith('ro');
    const [status, setStatus] = useState<'idle' | 'submitting' | 'success' | 'error'>('idle');
    const [errorMsg, setErrorMsg] = useState('');

    const {
        register,
        handleSubmit,
        reset,
        formState: { errors },
    } = useForm<StandaloneContactFormData>({
        defaultValues: { name: '', email: '', message: '', privacy_agreed: false },
    });

    const onSubmit = async (data: StandaloneContactFormData) => {
        setStatus('submitting');
        setErrorMsg('');

        const controller = new AbortController();
        const timeout = setTimeout(() => controller.abort(), formConfig.submission.timeoutMs);

        try {
            const formspreeId = import.meta.env.VITE_FORMSPREE_ID;
            if (!formspreeId) throw new Error('Formspree ID not configured');

            const response = await fetch(`${formConfig.formspree.baseUrl}/${formspreeId}`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    Accept: 'application/json',
                },
                body: JSON.stringify({
                    name: data.name,
                    email: data.email,
                    message: data.message,
                    _subject: formConfig.formspree.subject,
                    _reply_to: data.email,
                }),
                signal: controller.signal,
            });

            if (response.ok) {
                setStatus('success');
                reset();
            } else {
                setStatus('error');
                setErrorMsg(t('contact_modal.states.error_message'));
            }
        } catch {
            setStatus('error');
            setErrorMsg(t('contact_modal.states.error_message'));
        } finally {
            clearTimeout(timeout);
        }
    };

    const inputClass =
        'w-full bg-white border border-aluna-charcoal/12 rounded-xl px-4 py-3.5 text-aluna-charcoal placeholder:text-aluna-stone/70 focus:outline-none focus:border-aluna-gold-ink focus:ring-1 focus:ring-aluna-gold-ink transition-[border-color,box-shadow] duration-200';

    return (
        <PageTransition>
            <Helmet>
                <title>{isRo ? 'Contact | Aluna Reformer Studio București' : 'Contact | Aluna Reformer Studio Bucharest'}</title>
                <meta
                    name="description"
                    content={
                        isRo
                            ? 'Contactează Aluna Reformer Studio din București (Șos. Colentina nr. 16). Programează o ședință de Pilates Reformer sau solicită informații despre pachete.'
                            : 'Contact Aluna Reformer Studio in Bucharest (Șos. Colentina nr. 16). Book a Reformer Pilates session or inquire about packages.'
                    }
                />
                <link rel="canonical" href="https://alunareformerstudio.ro/contact" />
            </Helmet>

            <div className="bg-aluna-alabaster min-h-screen">
                <section className="pt-36 md:pt-44 pb-14 px-6 text-center">
                    <motion.div
                        initial={{ opacity: 0, y: 18 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ duration: 0.6, ease: EASE_OUT }}
                    >
                        <p className="label-eyebrow mb-4">{t('nav.contact')}</p>
                        <h1 className="text-4xl sm:text-5xl md:text-6xl font-serif text-aluna-charcoal mb-4 tracking-[-0.02em] leading-[1.06]">
                            {t('contact.title')}
                        </h1>
                        <p className="text-aluna-stone font-normal max-w-md mx-auto leading-relaxed">
                            {t('contact.subtitle')}
                        </p>
                    </motion.div>
                </section>

                <section className="pb-24">
                    <div className="max-w-7xl mx-auto px-6 lg:px-12">
                        <div className="grid grid-cols-1 lg:grid-cols-2 gap-10 lg:gap-14 items-start">
                            {/* Real Studio Info + Real Map */}
                            <motion.div
                                initial={{ opacity: 0, y: 18 }}
                                whileInView={{ opacity: 1, y: 0 }}
                                viewport={{ once: true }}
                                transition={{ duration: 0.6, ease: EASE_OUT }}
                                className="space-y-8"
                            >
                                <h2 className="text-3xl font-serif text-aluna-charcoal tracking-[-0.015em]">
                                    {t('contact.visit.title')}
                                </h2>

                                <div className="space-y-6 text-aluna-stone font-normal">
                                    <div>
                                        <h3 className="text-xs uppercase tracking-[0.2em] text-aluna-gold-ink font-medium mb-1.5">
                                            {t('contact.visit.address')}
                                        </h3>
                                        <p className="text-aluna-charcoal">
                                            Șos. Colentina nr. 16, bl. B3, parter ap. 07
                                            <br />
                                            {isRo ? 'București, România' : 'Bucharest, Romania'}
                                        </p>
                                    </div>

                                    <div>
                                        <h3 className="text-xs uppercase tracking-[0.2em] text-aluna-gold-ink font-medium mb-1.5">
                                            {t('contact.visit.hours')}
                                        </h3>
                                        <div className="space-y-1 tabular-nums text-sm">
                                            <p>{t('schedule.days.mon_fri')}: <span className="text-aluna-charcoal font-medium">08:00 – 21:00</span></p>
                                            <p>{t('schedule.days.saturday')}: <span className="text-aluna-charcoal font-medium">09:00 – 18:00</span></p>
                                            <p>{t('schedule.days.sunday')}: <span className="italic">{t('schedule.closed')}</span></p>
                                        </div>
                                    </div>

                                    <div>
                                        <h3 className="text-xs uppercase tracking-[0.2em] text-aluna-gold-ink font-medium mb-1.5">
                                            {t('contact.visit.contact')}
                                        </h3>
                                        <div className="flex flex-col gap-1 text-sm">
                                            <a href="mailto:hello@alunareformerstudio.ro" className="text-aluna-charcoal hover:text-aluna-gold-ink transition-colors duration-200">
                                                hello@alunareformerstudio.ro
                                            </a>
                                            <a href="tel:+40786704688" className="text-aluna-charcoal hover:text-aluna-gold-ink transition-colors duration-200 tabular-nums">
                                                +40 786 704 688
                                            </a>
                                        </div>
                                    </div>
                                </div>

                                <div className="w-full h-72 rounded-2xl overflow-hidden border border-aluna-charcoal/[0.08] shadow-sm">
                                    <iframe
                                        src="https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d4868.661311187034!2d26.1336531!3d44.458233!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x40b1f9ee8a7f20c9%3A0x254c833071b20301!2sAluna%20Reformer%20Studio!5e1!3m2!1sen!2sro!4v1775045486068!5m2!1sen!2sro"
                                        width="100%"
                                        height="100%"
                                        style={{ border: 0 }}
                                        allowFullScreen
                                        loading="lazy"
                                        referrerPolicy="no-referrer-when-downgrade"
                                        sandbox="allow-scripts allow-same-origin allow-popups allow-presentation"
                                        title="ALUNA Reformer Studio Location"
                                    />
                                </div>
                            </motion.div>

                            {/* Formspree Form */}
                            <motion.div
                                initial={{ opacity: 0, y: 18 }}
                                whileInView={{ opacity: 1, y: 0 }}
                                viewport={{ once: true }}
                                transition={{ duration: 0.6, delay: 0.08, ease: EASE_OUT }}
                                className="aluna-card p-6 sm:p-10 md:p-12"
                            >
                                <h2 className="text-2xl font-serif text-aluna-charcoal mb-7">
                                    {t('contact.form.title')}
                                </h2>

                                {status === 'success' ? (
                                    <div className="py-10 text-center space-y-4">
                                        <p className="text-xl font-serif text-aluna-charcoal">
                                            {t('contact_modal.states.success_title')}
                                        </p>
                                        <p className="text-sm text-aluna-stone leading-relaxed">
                                            {t('contact.form.success')}
                                        </p>
                                        <button
                                            type="button"
                                            onClick={() => setStatus('idle')}
                                            className="btn-secondary mt-2"
                                        >
                                            {isRo ? 'Trimite un alt mesaj' : 'Send another message'}
                                        </button>
                                    </div>
                                ) : (
                                    <form onSubmit={handleSubmit(onSubmit)} className="space-y-5">
                                        <div>
                                            <label htmlFor="contact-name" className="block text-[11px] uppercase tracking-[0.2em] text-aluna-stone font-medium mb-2">
                                                {t('contact.form.name')}
                                            </label>
                                            <input
                                                id="contact-name"
                                                aria-invalid={!!errors.name}
                                                {...register('name', { required: true, minLength: 2 })}
                                                className={inputClass}
                                                placeholder={t('contact.form.placeholder_name')}
                                                disabled={status === 'submitting'}
                                            />
                                            {errors.name && (
                                                <span role="alert" className="block text-red-700 text-xs mt-1.5">
                                                    {t('contact.form.required')}
                                                </span>
                                            )}
                                        </div>

                                        <div>
                                            <label htmlFor="contact-email" className="block text-[11px] uppercase tracking-[0.2em] text-aluna-stone font-medium mb-2">
                                                {t('contact.form.email')}
                                            </label>
                                            <input
                                                id="contact-email"
                                                type="email"
                                                aria-invalid={!!errors.email}
                                                {...register('email', {
                                                    required: true,
                                                    pattern: formConfig.validation.emailPattern,
                                                })}
                                                className={inputClass}
                                                placeholder={t('contact.form.placeholder_email')}
                                                disabled={status === 'submitting'}
                                            />
                                            {errors.email && (
                                                <span role="alert" className="block text-red-700 text-xs mt-1.5">
                                                    {t('contact.form.email_required')}
                                                </span>
                                            )}
                                        </div>

                                        <div>
                                            <label htmlFor="contact-message" className="block text-[11px] uppercase tracking-[0.2em] text-aluna-stone font-medium mb-2">
                                                {t('contact.form.message')}
                                            </label>
                                            <textarea
                                                id="contact-message"
                                                aria-invalid={!!errors.message}
                                                {...register('message', { required: true })}
                                                rows={4}
                                                className={inputClass}
                                                placeholder={t('contact.form.placeholder_message')}
                                                disabled={status === 'submitting'}
                                            />
                                            {errors.message && (
                                                <span role="alert" className="block text-red-700 text-xs mt-1.5">
                                                    {t('contact.form.required')}
                                                </span>
                                            )}
                                        </div>

                                        <div>
                                            <label className="flex items-start gap-3 cursor-pointer">
                                                <input
                                                    type="checkbox"
                                                    {...register('privacy_agreed', { required: true })}
                                                    disabled={status === 'submitting'}
                                                    className="mt-0.5 w-4 h-4 rounded border border-aluna-charcoal/30 accent-aluna-gold-ink cursor-pointer"
                                                />
                                                <span className="text-xs text-aluna-stone leading-relaxed">
                                                    {t('contact_modal.form.privacy_label')}{' '}
                                                    <Link to="/privacy" className="text-aluna-gold-ink hover:underline font-medium">
                                                        {t('contact_modal.form.privacy_link')}
                                                    </Link>
                                                </span>
                                            </label>
                                            {errors.privacy_agreed && (
                                                <span role="alert" className="block text-red-700 text-xs mt-1.5">
                                                    {t('contact_modal.validation.required')}
                                                </span>
                                            )}
                                        </div>

                                        {status === 'error' && (
                                            <p role="alert" className="text-xs text-red-700 bg-red-50 border border-red-200 rounded-xl px-4 py-3">
                                                {errorMsg}
                                            </p>
                                        )}

                                        <button
                                            type="submit"
                                            disabled={status === 'submitting'}
                                            className="btn-primary w-full disabled:opacity-50"
                                        >
                                            {status === 'submitting'
                                                ? t('contact_modal.form.submitting')
                                                : t('contact.form.submit')}
                                        </button>
                                    </form>
                                )}
                            </motion.div>
                        </div>
                    </div>
                </section>
            </div>
        </PageTransition>
    );
}
