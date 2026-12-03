'use client';
import {useState} from 'react';
import Link from 'next/link';
import {fmtDate, small} from '../lib/site';
import {E} from '../lib/siteSchema';

// Tab vertikal "Yang Bikin Kamu Lebih Cuan!" — variant lg = desktop, md = tablet/mobile (sama seperti 2 set tab di situs asli)
export default function Tabs({tabs, variant = 'lg', t1, t2, more}) {
  const [i, s] = useState(0);
  const cur = tabs[i];
  return (
    <div className={'vtabs ' + variant}>
      <h2 className="vt-title"><span {...E(['tabs.t1', 'text', 'Judul baris 1'])}>{t1}</span> <b {...E(['tabs.t2', 'text', 'Judul baris 2'])}>{t2}</b></h2>
      <div className="vt-body">
        <div className="vt-nav" role="tablist" aria-orientation={variant === 'lg' ? 'vertical' : 'horizontal'}>
          {tabs.map((t, k) => (
            <button key={t.name} role="tab" aria-selected={k === i} className={k === i ? 'on' : ''} onClick={() => s(k)}>{t.label || t.name}</button>
          ))}
        </div>
        <div className="vt-pane" role="tabpanel">
          <div className="vt-grid" key={i}>
            {cur?.items.map((p, n) => (
              <Link key={p.slug} href={'/' + p.slug} className="vt-card" style={{'--i': n}}>
                <span className="vt-img"><img src={small(p.image)} alt={p.title} loading="lazy" width="320" height="202" /></span>
                <h4>{p.title}</h4>
                <small>{fmtDate(p.date)}</small>
              </Link>
            ))}
            {!cur?.items.length && <p className="vt-empty">Belum ada konten.</p>}
          </div>
          <div className="vt-more"><Link className="fbtn" href={cur?.more || '/promo'}><span {...E(['tabs.more', 'text', 'Teks tombol'])}>{more}</span> <i aria-hidden>→</i></Link></div>
        </div>
      </div>
    </div>
  );
}
