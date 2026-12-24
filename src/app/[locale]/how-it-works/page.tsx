import { getTranslations, setRequestLocale } from 'next-intl/server';
import { pageMetadata } from '@/i18n/metadata';
import type { Metadata } from 'next';
import { Link } from '@/i18n/routing';
import { Band, Close, Head, Rows } from '@/components/Page';
import s from '@/components/site.module.css';

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  const { locale } = await params;
  return pageMetadata('howItWorks', locale);
}

export default async function HowItWorksPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  setRequestLocale(locale);
  const t = await getTranslations('howItWorks');
  const th = await getTranslations('home');
  const tp = await getTranslations('prices');
  const steps = ([1, 2, 3, 4, 5, 6] as const).map((n) => ({
    title: t(`step${n}Title`),
    text: t(`step${n}Desc`),
  }));
  const yes = '✓', no = '–', partial = t('comparisonPartial');
  const compare = [
    [t('comparisonBacking'), yes, partial, no],
    [t('comparisonRedemption'), yes, no, no],
    [t('comparisonTransparency'), yes, partial, no],
  ];

  return (
    <>
      <Head title={`${t('title')} ${t('titleHighlight')}`} lead={t('heroLine')} />
      <div className={`${s.wrap}`} style={{ paddingBottom: 'clamp(56px, 7vw, 104px)' }}><Rows ordered items={steps} /></div>
      <Band tone title={t('pricingTitle')} action={<Link className={`${s.link} ${s.more}`} href="/fees">{tp('feesLink')}</Link>}>
        <p>{t('pricingDesc')}</p>
      </Band>
      <Band title={t('ownershipTitle')} action={<Link className={`${s.link} ${s.more}`} href="/trust-center/custody">{th('custody.cta')}</Link>}>
        <p>{t('ownershipDesc')}</p>
      </Band>
      <Band tone title={t('comparisonTitle')}>
        <div className={s.tableWrap}>
          <table className={s.table}>
            <thead><tr>{[t('comparisonFeature'), t('comparisonAuxite'), t('comparisonETF'), t('comparisonUnallocated')].map((h) => <th key={h} scope="col">{h}</th>)}</tr></thead>
            <tbody>{compare.map((r) => <tr key={r[0]}>{r.map((c, i) => <td key={i}>{c}</td>)}</tr>)}</tbody>
          </table>
        </div>
      </Band>
      <Close vault title={tp('ctaTitle')} button={t('ctaPrimary')} more={{ href: '/contact', label: th('hero.ctaSecondary') }} />
    </>
  );
}
