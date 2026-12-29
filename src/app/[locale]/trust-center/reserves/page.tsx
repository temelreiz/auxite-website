import { getTranslations, setRequestLocale } from 'next-intl/server';
import { pageMetadata } from '@/i18n/metadata';
import type { Metadata } from 'next';
import Image from 'next/image';
import { Link } from '@/i18n/routing';
import { Head, Rows } from '@/components/Page';
import s from '@/components/site.module.css';
import { getTokenSupply, SUPPLY_FEED_URL } from '@/lib/reserves';

export const revalidate = 300;

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  const { locale } = await params;
  return pageMetadata('reserveVerification', locale);
}

export default async function ReserveVerificationPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  setRequestLocale(locale);
  const t = await getTranslations('reserveVerification');
  const th = await getTranslations('home');
  const supply = await getTokenSupply();
  const grams = new Intl.NumberFormat(`${locale}-u-nu-latn`, { maximumFractionDigits: 0 });
  const metals = [
    { symbol: 'AUXG', name: t('gold') },
    { symbol: 'AUXS', name: t('silver') },
    { symbol: 'AUXPT', name: t('platinum') },
    { symbol: 'AUXPD', name: t('palladium') },
  ];

  return (
    <>
      <Head
        back={{ href: '/trust-center', label: t('backToTrustCenter') }}
        title={`${t('title')} ${t('titleHighlight')}`}
        lead={t('subtitle')}
        aside={
          <>
            <table>
              <thead><tr><th scope="col">{t('tokenSupply')}</th><th /></tr></thead>
              <tbody>
                {metals.map(({ symbol, name }) => (
                  <tr key={symbol}>
                    <td>
                      <span className={s.metal}>
                        <Image src={`/${symbol.toLowerCase()}_icon.png`} alt="" width={40} height={40} />
                        <span>{name}<small>{symbol}</small></span>
                      </span>
                    </td>
                    <td>{supply[symbol] === undefined ? '–' : `${grams.format(supply[symbol]!)} g`}</td>
                  </tr>
                ))}
              </tbody>
            </table>
            <p className={s.note}>{t('howVerificationWorksDesc')}</p>
          </>
        }
      />
      <div className={s.wrap} style={{ paddingBlock: 'clamp(56px, 7vw, 104px)' }}>
        <Rows items={[
          { title: t('storageTitle'), text: t('storageDesc') },
          { title: t('bankConfirmationTitle'), text: t('bankConfirmationDesc') },
          { title: t('thirdPartyTitle'), text: t('thirdPartyDesc') },
        ]} />
        <div className={s.links} style={{ marginTop: 32 }}>
          <a className={s.link} href="https://www.bullionstar.com/vault/auditprotocols" target="_blank" rel="noopener noreferrer">{t('viewBullionStarAudits')}</a>
          <a className={s.link} href="https://www.silverbullion.com.sg/Report/TshVaultAudit" target="_blank" rel="noopener noreferrer">{t('viewSilverBullionAudits')}</a>
          <a className={s.link} href={SUPPLY_FEED_URL} target="_blank" rel="noopener noreferrer">{t('viewSupply')}</a>
          <a className={s.link} href="https://vault.auxite.io/proof-of-reserves" target="_blank" rel="noopener noreferrer">{t('viewAuxrReserves')}</a>
          <Link className={s.link} href="/contact">{th('hero.ctaSecondary')}</Link>
        </div>
      </div>
    </>
  );
}
