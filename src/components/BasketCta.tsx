'use client';

// "Open an account" for the precious-metals basket page. Carries the ad's
// utm_* tags (or a site default) to sign-up, so an account opened from a
// Google or Bing ad is recorded with its source — and the click ids, without
// which the sign-up and deposit conversions on vault.auxite.io (another
// domain) cannot be tied back to the ad.

import { useEffect, useState } from 'react';
import s from './site.module.css';

const REGISTER = 'https://vault.auxite.io/auth/register';
const KEEP = ['utm_source', 'utm_medium', 'utm_campaign', 'utm_term', 'utm_content', 'gclid', 'gbraid', 'wbraid', 'msclkid'];

export default function BasketCta({ label }: { label: string }) {
  const [href, setHref] = useState(`${REGISTER}?utm_source=auxite.io&utm_medium=web&utm_campaign=basket`);

  useEffect(() => {
    const from = new URLSearchParams(window.location.search);
    const keep = new URLSearchParams();
    for (const k of KEEP) {
      const v = from.get(k);
      if (v) keep.set(k, v);
    }
    if (keep.toString()) setHref(`${REGISTER}?${keep.toString()}`);
  }, []);

  return (
    <a href={href} className={s.button}>{label}</a>
  );
}
