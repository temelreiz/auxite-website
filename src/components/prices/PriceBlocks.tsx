// Server-rendered building blocks for the gram-price pages. No client state:
// every number is formatted on the server (see src/lib/prices.ts).

import { Link } from '@/i18n/routing';
import RiskNotice from '@/components/RiskNotice';
import { BASE_URL } from '@/lib/prices';
import type { ReactNode } from 'react';

export function PageShell({ children }: { children: ReactNode }) {
  return (
    <div style={{ background: 'var(--bg-primary)', minHeight: '100vh' }}>
      <section className="mobile-pt" style={{ paddingTop: '140px', paddingBottom: '80px', position: 'relative', overflow: 'hidden' }}>
        <div className="hero-grid-overlay"></div>
        <div className="vignette"></div>
        <div className="mobile-padding" style={{ maxWidth: '960px', margin: '0 auto', padding: '0 24px', position: 'relative', zIndex: 1 }}>
          {children}
        </div>
      </section>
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
    <nav aria-label="breadcrumb" style={{ fontSize: 13, color: 'var(--text-muted)', marginBottom: 24 }}>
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
  return (
    <div className="card" style={{ padding: '28px', marginBottom: '20px' }}>
      {title && (
        <h2 style={{ fontFamily: "'Inter', sans-serif", fontSize: 18, fontWeight: 600, color: 'var(--text-primary)', margin: '0 0 16px' }}>
          {title}
        </h2>
      )}
      {children}
    </div>
  );
}

export function DataTable({ head, rows }: { head: string[]; rows: Array<Array<ReactNode>> }) {
  return (
    <div style={{ overflowX: 'auto' }}>
      <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: 14 }}>
        <thead>
          <tr>
            {head.map((h) => (
              <th key={h} style={{ textAlign: 'start', padding: '10px 12px', color: 'var(--text-muted)', fontWeight: 500, borderBottom: '1px solid var(--line)' }}>{h}</th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map((r, i) => (
            <tr key={i}>
              {r.map((c, j) => (
                <td key={j} className={j > 0 ? 'font-mono' : undefined} style={{ padding: '10px 12px', color: 'var(--text-primary)', borderBottom: '1px solid var(--line)' }}>{c}</td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

export function Stat({ label, value, note }: { label: string; value: string; note?: string }) {
  return (
    <div className="card" style={{ padding: '20px', textAlign: 'center' }}>
      <p style={{ fontSize: 12, color: 'var(--text-muted)', margin: '0 0 8px' }}>{label}</p>
      <p className="font-mono" style={{ fontSize: 22, fontWeight: 700, color: 'var(--text-primary)', margin: 0 }}>{value}</p>
      {note && <p style={{ fontSize: 12, color: 'var(--text-muted)', margin: '6px 0 0' }}>{note}</p>}
    </div>
  );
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
    <div className="card" style={{ padding: '32px', marginBottom: '20px', textAlign: 'center' }}>
      <h2 style={{ fontFamily: "'Inter', sans-serif", fontSize: 20, fontWeight: 600, color: 'var(--text-primary)', margin: '0 0 10px' }}>{title}</h2>
      <p style={{ color: 'var(--text-secondary)', fontSize: 15, lineHeight: 1.7, margin: '0 0 20px' }}>{body}</p>
      <a href={href} className="btn-primary" style={{ textDecoration: 'none', display: 'inline-flex' }}>{button}</a>
      <RiskNotice />
    </div>
  );
}

export function LinkList({ title, links }: { title: string; links: Array<{ label: string; href: string }> }) {
  return (
    <Card title={title}>
      <div style={{ display: 'flex', flexWrap: 'wrap', gap: 10 }}>
        {links.map((l) => (
          <Link key={l.href} href={l.href} className="btn-tertiary" style={{ display: 'inline-flex' }}>{l.label}</Link>
        ))}
      </div>
    </Card>
  );
}
