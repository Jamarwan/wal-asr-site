'use client';
import { useState } from 'react';
import type { Locale } from '@/i18n/config';
import { PERSPECTIVE_TXT } from '@/i18n/uaq';
import Icon from './Icon';

/** Panneau pédagogique « Perspective & Surface » (même contenu que l'écran Lune de l'application). */
export default function PerspectiveInfo({ locale }: { locale: Locale }) {
  const t = PERSPECTIVE_TXT[locale];
  const [open, setOpen] = useState(false);
  const item = (pair: readonly [string, string]) => <li><b>{pair[0]}</b>{pair[1]}</li>;
  return (
    <>
      <button type="button" className="uaq-toggle" aria-expanded={open} onClick={() => setOpen((v) => !v)}>
        <Icon name="moon" size={15} /><span>{t.toggle}</span><Icon name={open ? 'chevron-up' : 'chevron-down'} size={16} />
      </button>
      {open && (
        <div className="uaq-card uaq-persp">
          <h3 className="uaq-persp-h is-ok"><Icon name="check-circle" size={15} />{t.s1}</h3>
          <ul>{item(t.a1)}{item(t.a2)}</ul>
          <hr className="uaq-persp-sep" />
          <h3 className="uaq-persp-h is-gold"><Icon name="gauge" size={15} />{t.s2}</h3>
          <ul>
            {item(t.b1)}
            <li className="uaq-persp-ex">{t.ex}
              <ul>{item(t.n)}{item(t.sh)}{item(t.eq)}</ul>
            </li>
            {item(t.b2)}
          </ul>
          <hr className="uaq-persp-sep" />
          <h3 className="uaq-persp-h is-ok"><Icon name="eye" size={15} />{t.s3}</h3>
          <ul>{item(t.c1)}{item(t.c2)}{item(t.c3)}{item(t.c4)}</ul>
          <button type="button" className="uaq-toggle" onClick={() => setOpen(false)}>
            <Icon name="chevron-up" size={15} /><span>{t.hide}</span>
          </button>
        </div>
      )}
    </>
  );
}
