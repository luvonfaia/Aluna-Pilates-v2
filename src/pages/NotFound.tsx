import { Helmet } from 'react-helmet-async';
import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';

export default function NotFound() {
    const { t } = useTranslation();

    return (
        <>
            <Helmet>
                <title>404 | ALUNA Reformer Studio</title>
                <meta name="robots" content="noindex, nofollow" />
            </Helmet>
            <div className="min-h-[100svh] flex flex-col items-center justify-center bg-aluna-alabaster text-center px-6 pt-32 pb-20">
                <div className="w-px h-10 bg-gradient-to-b from-transparent to-aluna-gold/70 mb-6" />
                <p className="label-eyebrow mb-3">404</p>
                <h1 className="text-4xl md:text-5xl font-serif text-aluna-charcoal mb-5 tracking-[-0.02em]">
                    {t('not_found.title')}
                </h1>
                <p className="text-base md:text-lg text-aluna-stone font-normal mb-10 max-w-md leading-relaxed">
                    {t('not_found.desc')}
                </p>
                <Link to="/" className="btn-primary">
                    {t('not_found.back')}
                </Link>
            </div>
        </>
    );
}
