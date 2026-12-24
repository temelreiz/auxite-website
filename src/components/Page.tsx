// Layout pieces shared by every inner page: a left-aligned head, sections with
// the title beside the content, ruled lists, and the closing band.

import type { ReactNode } from 'react';
import { Link } from '@/i18n/routing';
import RiskNotice from '@/components/RiskNotice';
import { VAULT_URL } from '@/lib/prices';
import s from './site.module.css';

type Back = { href: string; label: string };

/** Page title. With `aside` the head splits in two, like the home page. */
export function Head({ title, lead, back, meta, aside, children }: {
  title: ReactNode; lead?: ReactNode; back?: Back; meta?: ReactNode; aside?: ReactNode; children?: ReactNode;
}) {
  const inner = (
    <>
      {back && <Link className={s.back} href={back.href}>{back.label}</Link>}
      <h1>{title}</h1>
      {lead && <p className={s.lead}>{lead}</p>}
      {meta && <p className={s.meta}>{meta}</p>}
      {children}
    </>
  );
  if (aside) {
    return <div className={s.hero}><div className={s.intro}>{inner}</div><div className={s.board}>{aside}</div></div>;
  }
  return <div className={s.head}><div className={s.wrap}>{inner}</div></div>;
}

export function Band({ title, tone, action, children }: { title: ReactNode; tone?: boolean; action?: ReactNode; children: ReactNode }) {
  return (
    <div className={`${s.band} ${tone ? s.tone : ''}`}>
      <div className={`${s.wrap} ${s.split}`}>
        <div><h2>{title}</h2>{action}</div>
        <div>{children}</div>
      </div>
    </div>
  );
}

export type RowItem = { title: string; text?: string; small?: string; href?: string };

export function Rows({ items, ordered }: { items: RowItem[]; ordered?: boolean }) {
  const List = ordered ? 'ol' : 'ul';
  return (
    <List className={s.rows}>
      {items.map(({ title, text, small, href }) => {
        const body = <><h3>{title}</h3>{text && <p>{text}</p>}{small && <small>{small}</small>}</>;
        return <li key={title}>{href ? <Link className={s.row} href={href}>{body}</Link> : <div className={s.row}>{body}</div>}</li>;
      })}
    </List>
  );
}

export function Faq({ items }: { items: Array<{ q: string; a: string }> }) {
  return (
    <div className={s.faq}>
      {items.map(({ q, a }) => <details key={q}><summary>{q}</summary><p>{a}</p></details>)}
    </div>
  );
}

/** Closing band. `vault` opens the app and therefore carries the risk notice. */
export function Close({ title, text, button, href, vault, more }: {
  title: string; text?: string; button: string; href?: string; vault?: boolean; more?: { href: string; label: string };
}) {
  return (
    <div className={`${s.band} ${s.close}`}>
      <div className={s.wrap}>
        <div><h2>{title}</h2>{text && <p>{text}</p>}</div>
        <div className={s.actions} style={{ marginTop: 0 }}>
          {vault ? <a className={s.button} href={VAULT_URL}>{button}</a> : <Link className={s.button} href={href!}>{button}</Link>}
          {more && <Link className={s.link} href={more.href}>{more.label}</Link>}
        </div>
        {vault && <RiskNotice align="left" />}
      </div>
    </div>
  );
}
