// Server-rendered building blocks for the gram-price pages. No client state:
// every number is formatted on the server (see src/lib/prices.ts).

import { Link } from '@/i18n/routing';
import RiskNotice from '@/components/RiskNotice';
import { BASE_URL } from '@/lib/prices';
import type { ReactNode } from 'react';
import s from '../site.module.css';

export function PageShell({ children }: { children: ReactNode }) {
  return <div className={`${s.head} ${s.wrap}`} style={{ paddingInline: 24 }}>{children}</div>;
}

export function PriceHead({ title, lead, note, children }: { title: string; lead?: string; note?: string | null; children?: ReactNode }) {
  return (
    <div style={{ marginBottom: 48 }}>
      <h1>{title}</h1>
      {lead && <p className={s.lead}>{lead}</p>}
      {children}
      {note && <p className={s.meta}>{note}</p>}
    </div>
  );
}

/** Visible breadcrumb plus BreadcrumbList JSON-LD. `href` is locale-less. */
export function Breadcrumbs({ locale, items }: { locale: string; items: Array<{ label: string; href: string }> }) {
  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: items.map((it, i) => ({
      '@type': 'ListItem',
      position: i + 1,
      name: it.label,
      item: `${BASE_URL}/${locale}${it.href}`,
    })),
  };
  return (
    <nav aria-label="breadcrumb" style={{ fontSize: 15, color: 'var(--text-muted)', marginBottom: 24 }}>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
      {items.map((it, i) => (
        <span key={it.href}>
          {i > 0 && <span style={{ margin: '0 8px' }}>/</span>}
          {i < items.length - 1 ? (
            <Link href={it.href} style={{ color: 'var(--text-muted)' }}>{it.label}</Link>
          ) : (
            <span style={{ color: 'var(--text-secondary)' }}>{it.label}</span>
          )}
        </span>
      ))}
    </nav>
  );
}

export function Card({ title, children }: { title?: string; children: ReactNode }) {
  return <div className={s.block}>{title && <h2>{title}</h2>}<div>{children}</div></div>;
}

/** `prose` tables hold sentences, so their cells read from the start edge. */
export function DataTable({ head, rows, prose }: { head: string[]; rows: Array<Array<ReactNode>>; prose?: boolean }) {
  return (
    <div className={s.tableWrap}>
      <table className={`${s.table} ${prose ? s.prose : ''}`}>
        <thead><tr>{head.map((h) => <th key={h} scope="col">{h}</th>)}</tr></thead>
        <tbody>{rows.map((r, i) => <tr key={i}>{r.map((c, j) => <td key={j}>{c}</td>)}</tr>)}</tbody>
      </table>
    </div>
  );
}

export function Stats({ items }: { items: Array<{ label: string; value: string }> }) {
  return <dl className={s.stats}>{items.map((x) => <div key={x.label}><dt>{x.label}</dt><dd>{x.value}</dd></div>)}</dl>;
}

/** Small server-rendered SVG line of daily values (needs at least two points). */
export function Sparkline({ values, label }: { values: number[]; label: string }) {
  if (values.length < 2) return null;
  const w = 600, h = 120, pad = 6;
  const min = Math.min(...values), max = Math.max(...values);
  const span = max - min || 1;
  const pts = values
    .map((v, i) => `${(pad + (i * (w - 2 * pad)) / (values.length - 1)).toFixed(1)},${(h - pad - ((v - min) * (h - 2 * pad)) / span).toFixed(1)}`)
    .join(' ');
  return (
    <svg viewBox={`0 0 ${w} ${h}`} role="img" aria-label={label} style={{ width: '100%', height: 'auto', display: 'block', margin: '8px 0 16px' }}>
      <polyline points={pts} fill="none" stroke="var(--aux-gold, #C6A15B)" strokeWidth="2" strokeLinejoin="round" strokeLinecap="round" />
    </svg>
  );
}

export function Cta({ title, body, button, href }: { title: string; body: string; button: string; href: string }) {
  return (
    <div className={s.panel}>
      <div><h2>{title}</h2><p>{body}</p></div>
      <a href={href} className={s.button}>{button}</a>
      <RiskNotice align="left" />
    </div>
  );
}

export function LinkList({ title, links }: { title: string; links: Array<{ label: string; href: string }> }) {
  return (
    <Card title={title}>
      <div className={s.links}>{links.map((l) => <Link key={l.href} href={l.href} className={s.link}>{l.label}</Link>)}</div>
    </Card>
  );
}
