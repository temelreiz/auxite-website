'use client';

// Opens the visitor's own mail app with the message filled in. There is no
// form backend on this site; the address is shown beside the form as well.

import type { FormEvent } from 'react';
import s from './site.module.css';

const TO = 'support@auxite.io';

export default function ContactForm({ labels, subjects }: {
  labels: { name: string; subject: string; message: string; submit: string };
  subjects: string[];
}) {
  const send = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const f = new FormData(e.currentTarget);
    const body = `${f.get('message')}\n\n${f.get('name')}`;
    window.location.href = `mailto:${TO}?subject=${encodeURIComponent(String(f.get('subject')))}&body=${encodeURIComponent(body)}`;
  };
  return (
    <form className={s.form} onSubmit={send}>
      <label>{labels.name}<input name="name" autoComplete="name" required /></label>
      <label>{labels.subject}<select name="subject">{subjects.map((x) => <option key={x}>{x}</option>)}</select></label>
      <label>{labels.message}<textarea name="message" required /></label>
      <button type="submit" className={s.button}>{labels.submit}</button>
    </form>
  );
}
