import { getTranslations, setRequestLocale } from 'next-intl/server';
import { pageMetadata } from '@/i18n/metadata';
import type { Metadata } from 'next';
import ContactForm from '@/components/ContactForm';
import { Head } from '@/components/Page';
import s from '@/components/site.module.css';

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  const { locale } = await params;
  return pageMetadata('contact', locale);
}

export default async function ContactPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  setRequestLocale(locale);
  const t = await getTranslations('contact');

  return (
    <Head
      title={`${t('title')} ${t('titleHighlight')}`}
      lead={t('subtitle')}
      aside={
        <ContactForm
          labels={{ name: t('nameLabel'), subject: t('subjectLabel'), message: t('messageLabel'), submit: t('submit') }}
          subjects={[t('subjectGeneral'), t('subjectSupport'), t('subjectPartnership'), t('subjectPress')]}
        />
      }
    >
      <p className={s.meta}>{t('alternativeText')}</p>
      <p style={{ margin: '6px 0 0', fontSize: 20 }}><a className={s.link} style={{ fontSize: 20 }} href="mailto:support@auxite.io">support@auxite.io</a></p>
    </Head>
  );
}
