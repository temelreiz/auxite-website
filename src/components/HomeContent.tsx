// Home page. Rendered on the server: the opening shows today's buy and sell
// price per gram (refreshed every five minutes, see src/lib/prices.ts).

import Image from 'next/image';
import type { getTranslations } from 'next-intl/server';
import { Link } from '@/i18n/routing';
import RiskNotice from '@/components/RiskNotice';
import { METALS, METAL_KEYS, VAULT_URL, formatMoney, formatUtc, type PublicPrices } from '@/lib/prices';
import s from './site.module.css';

type T = Awaited<ReturnType<typeof getTranslations>>;

const PLAY_STORE = 'https://play.google.com/store/apps/details?id=io.auxite.vault';
const APP_STORE = 'https://apps.apple.com/app/id6779338404';
const METAL_NAME = { gold: 'goldName', silver: 'silverName', platinum: 'platinumName', palladium: 'palladiumName' } as const;
const STEPS = ['fund', 'allocate', 'store', 'redeem'] as const;

export default function HomeContent({ locale, t, tPrices, prices }: { locale: string; t: T; tPrices: T; prices: PublicPrices | null }) {
  const usd = (value: number | null | undefined) => formatMoney(value ?? null, 'usd', locale) ?? '–';

  return (
    <>
      <div className={s.hero}>
        <div className={s.intro}>
          <h1>{t('hero.headline')}</h1>
          <p className={s.lead}>{t('hero.line1')} {t('hero.line3')}</p>
          <div className={s.actions}>
            <a className={s.button} href={VAULT_URL}>{t('hero.ctaPrimary')}</a>
            <Link className={s.link} href="/contact">{t('hero.ctaSecondary')}</Link>
          </div>
          <div className={s.stores}>
            <span>{t('appStores.getApp')}</span>
            <a href={APP_STORE}>App Store</a>
            <a href={PLAY_STORE}>Google Play</a>
          </div>
          <RiskNotice align="left" />
        </div>

        <div className={s.board}>
          <table>
            <thead>
              <tr>
                <th scope="col">{tPrices('perGramIn')}</th>
                <th scope="col">{tPrices('auxiteBuy')}</th>
                <th scope="col">{tPrices('auxiteSell')}</th>
              </tr>
            </thead>
            <tbody>
              {METAL_KEYS.map((key) => (
                <tr key={key}>
                  <td>
                    <Link className={s.metal} href={`/metals/${METALS[key].token}`}>
                      <Image src={METALS[key].icon} alt="" width={40} height={40} />
                      <span>{t(METAL_NAME[key])}<small>{METALS[key].symbol}</small></span>
                    </Link>
                  </td>
                  <td>{usd(prices?.metals[key]?.buyUsdPerGram)}</td>
                  <td>{usd(prices?.metals[key]?.sellUsdPerGram)}</td>
                </tr>
              ))}
            </tbody>
          </table>
          <p className={s.note}>
            {prices ? tPrices('updated', { time: formatUtc(prices.updatedAt, locale) }) : tPrices('unavailable')}. {tPrices('spreadNote')}
          </p>
        </div>
      </div>

      <div className={s.band}>
        <div className={`${s.wrap} ${s.split}`}>
          <h2>{t('execution.headline')}</h2>
          <div>
            <p>{t('execution.text')}</p>
            <Link className={`${s.link} ${s.more}`} href="/fees">{tPrices('feesLink')}</Link>
          </div>
        </div>
      </div>

      <div className={`${s.band} ${s.tone}`}>
        <div className={`${s.wrap} ${s.split}`}>
          <div>
            <h2>{t('custody.headline')}</h2>
            <Link className={`${s.link} ${s.more}`} href="/trust-center/custody">{t('custody.cta')}</Link>
          </div>
          <ul className={s.facts}>
            {(['bullet2', 'bullet1', 'bullet3', 'bullet4'] as const).map((k) => <li key={k}>{t(`custody.${k}`)}</li>)}
          </ul>
        </div>
      </div>

      <div className={s.band}>
        <div className={`${s.wrap} ${s.split}`}>
          <h2>{t('howItWorks.headline')}</h2>
          <ol className={s.steps}>
            {STEPS.map((k) => (
              <li key={k}><strong>{t(`howItWorks.${k}`)}</strong><span>{t(`howItWorks.${k}Desc`)}</span></li>
            ))}
          </ol>
        </div>
      </div>

      <div className={`${s.band} ${s.close}`}>
        <div className={s.wrap}>
          <h2>{tPrices('ctaTitle')}</h2>
          <a className={s.button} href={VAULT_URL}>{t('hero.ctaPrimary')}</a>
          <RiskNotice align="left" />
        </div>
      </div>
    </>
  );
}
