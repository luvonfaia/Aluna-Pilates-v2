import { useTranslation } from 'react-i18next';
import { motion } from 'framer-motion';

const EASE_OUT: [number, number, number, number] = [0.23, 1, 0.32, 1];

export default function LocationSection() {
    const { t, i18n } = useTranslation();
    const isRo = (i18n.resolvedLanguage || i18n.language || 'ro').startsWith('ro');

    return (
        <section data-surface="light" className="relative z-10 bg-aluna-cream py-0">
            <div className="relative w-full">
                {/* Map container */}
                <div className="relative w-full h-[380px] md:h-[520px]">
                    <iframe
                        src="https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d4868.661311187034!2d26.1336531!3d44.458233!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x40b1f9ee8a7f20c9%3A0x254c833071b20301!2sAluna%20Reformer%20Studio!5e1!3m2!1sen!2sro!4v1775045486068!5m2!1sen!2sro"
                        className="w-full h-full border-0 grayscale-[12%]"
                        loading="lazy"
                        title="Aluna Reformer Studio"
                        allowFullScreen
                        referrerPolicy="no-referrer-when-downgrade"
                        sandbox="allow-scripts allow-same-origin allow-popups allow-presentation"
                    />
                </div>

                {/* Single responsive info card — floating architectural panel on desktop, full-bleed below map on mobile */}
                <motion.div
                    initial={{ opacity: 0, y: 18 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true, amount: 0.3 }}
                    transition={{ duration: 0.65, ease: EASE_OUT }}
                    className="md:absolute md:left-8 lg:left-12 md:top-10 bg-aluna-charcoal/95 md:backdrop-blur-md p-7 md:p-8 md:max-w-sm md:rounded-2xl md:border md:border-white/12 shadow-2xl"
                >
                    <p className="label-eyebrow-dark">
                        {t('location.eyebrow')}
                    </p>
                    <h2 className="font-serif text-2xl text-white mt-3 mb-2 tracking-[-0.015em]">
                        Aluna Reformer Studio
                    </h2>
                    <p className="text-aluna-alabaster/80 text-sm font-light leading-relaxed">
                        Șos. Colentina nr. 16, bl. B3, parter ap. 07
                    </p>
                    <p className="text-aluna-alabaster/80 text-sm font-light">
                        {isRo ? 'București, România' : 'Bucharest, Romania'}
                    </p>

                    <div className="w-10 h-px bg-aluna-gold/45 my-5" />

                    <div className="space-y-1.5 tabular-nums">
                        <p className="text-aluna-alabaster/75 text-xs font-light flex justify-between gap-4">
                            <span>{t('schedule.days.mon_fri')}</span>
                            <span className="text-aluna-alabaster">08:00 – 21:00</span>
                        </p>
                        <p className="text-aluna-alabaster/75 text-xs font-light flex justify-between gap-4">
                            <span>{t('schedule.days.saturday')}</span>
                            <span className="text-aluna-alabaster">09:00 – 18:00</span>
                        </p>
                        <p className="text-aluna-alabaster/75 text-xs font-light flex justify-between gap-4">
                            <span>{t('schedule.days.sunday')}</span>
                            <span className="text-aluna-gold">{t('schedule.closed')}</span>
                        </p>
                    </div>

                    <div className="flex flex-wrap items-center gap-2.5 mt-6">
                        <a
                            href="https://maps.app.goo.gl/TTGnkHSrDtsadZdV9"
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center justify-center rounded-full bg-aluna-gold text-aluna-charcoal text-[11px] uppercase tracking-[0.16em] font-medium px-5 py-2.5 hover:bg-aluna-gold-light active:scale-[0.97] transition-[background-color,transform] duration-200"
                        >
                            {t('location.directions')}
                        </a>
                        <a
                            href="https://waze.com/ul?ll=44.458233,26.1336531&navigate=yes"
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center justify-center rounded-full border border-white/30 text-white text-[11px] uppercase tracking-[0.16em] font-medium px-5 py-2.5 hover:border-aluna-gold hover:text-aluna-gold active:scale-[0.97] transition-[border-color,color,transform] duration-200"
                        >
                            {t('location.waze')}
                        </a>
                    </div>
                </motion.div>
            </div>
        </section>
    );
}
