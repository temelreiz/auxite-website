import { getTranslations, setRequestLocale } from 'next-intl/server';
import { pageMetadata } from '@/i18n/metadata';
import type { Metadata } from 'next';
import { Head } from '@/components/Page';
import s from '@/components/site.module.css';

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  const { locale } = await params;
  return pageMetadata('roadmap', locale);
}

export default async function RoadmapPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  setRequestLocale(locale);
  const t = await getTranslations('roadmap');
  const when = ['Q1 2025', 'Q2 2025', 'Q3 2025', 'Q4 2025', '2026'];

  return (
    <>
      <Head title={`${t('title')} ${t('titleHighlight')}`} />
      <div className={s.wrap} style={{ paddingBottom: 'clamp(56px, 7vw, 104px)' }}>
        <ol className={s.steps}>
          {([1, 2, 3, 4, 5] as const).map((n) => (
            <li key={n}>
              <strong>{when[n - 1]}, {n === 5 ? t('inProgress') : t('completed')}</strong>
              <span>{[t(`phase${n}Item1`), t(`phase${n}Item2`), t(`phase${n}Item3`)].map((x) => <span key={x} style={{ display: 'block' }}>{x}</span>)}</span>
            </li>
          ))}
        </ol>
      </div>
    </>
  );
}
