import { getTranslations, setRequestLocale } from 'next-intl/server';
import { pageMetadata } from '@/i18n/metadata';
import type { Metadata } from 'next';
import { Link } from '@/i18n/routing';
import { Band, Head } from '@/components/Page';
import s from '@/components/site.module.css';

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  const { locale } = await params;
  return pageMetadata('custodyArchitecture', locale);
}

export default async function CustodyArchitecturePage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  setRequestLocale(locale);
  const t = await getTranslations('custodyArchitecture');
  const th = await getTranslations('home');

  return (
    <>
      <Head
        back={{ href: '/trust-center', label: t('backToTrustCenter') }}
        title={`${t('title')} ${t('titleHighlight')}`}
        lead={t('diagramCaption')}
        aside={
          <ol className={s.rows}>
            {(['diagramClient', 'diagramPlatform', 'diagramCustody', 'diagramVault'] as const).map((k) => (
              <li key={k}><div className={s.row}><h3>{t(k)}</h3></div></li>
            ))}
          </ol>
        }
      />
      <Band title={t('allocatedTitle')}><p>{t('allocatedDesc')}</p></Band>
      <Band tone title={t('bankruptcyTitle')}><p>{t('bankruptcyDesc')}</p></Band>
      <Band title={t('noRehypTitle')}><p>{t('noRehypDesc')}</p></Band>
      <div className={`${s.band} ${s.tone}`}><div className={`${s.wrap} ${s.links}`}>
        <Link className={s.link} href="/trust-center/reserves">{t('ctaSecondary')}</Link>
        <Link className={s.link} href="/contact">{th('hero.ctaSecondary')}</Link>
      </div></div>
    </>
  );
}
