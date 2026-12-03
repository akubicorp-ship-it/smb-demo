'use client';
import Link from 'next/link';
import {useState} from 'react';
import Search from './Search';
import {E} from '../lib/siteSchema';

const A = ({h, children, ...p}) => (h.startsWith('http') ? <a href={h} target="_blank" rel="noopener" {...p}>{children}</a> : <Link href={h} {...p}>{children}</Link>);
const ed = (path) => E([path + '.t', 'text', 'Teks menu'], [path + '.h', 'link', 'Link menu']);

function Sub({items, close, path}) {
  return (
    <ul className="sub">
      {items.map((it, k) => it.sub?.length
        ? <li key={k} className="has"><span className="lbl" tabIndex={0} {...ed(`${path}.${k}`)}>{it.t}<i aria-hidden>›</i></span><Sub items={it.sub} close={close} path={`${path}.${k}.sub`} /></li>
        : <li key={k}>{it.h ? <A h={it.h} onClick={close} {...ed(`${path}.${k}`)}>{it.t}</A> : <span className="lbl" {...ed(`${path}.${k}`)}>{it.t}</span>}</li>)}
    </ul>
  );
}

export default function Header({marquee, menu, logo}) {
  const [o, s] = useState(false);
  const close = () => s(false);
  return (
    <>
      <div className="promo"><div className="mq"><span {...E(['marquee', 'textarea', 'Teks berjalan (marquee)'])}>{marquee}</span></div></div>
      <header className="hd">
        <div className="hd-in">
          <Link href="/" className="logo-a" onClick={close}><img className="logo" width="130" height="42" alt="Sampoerna Mobile Banking" src={logo} {...E(['logo', 'image', 'Logo header'])} /></Link>
          <Search />
          <button className="burger" aria-label="Menu" aria-expanded={o} onClick={() => s(!o)}><span /><span /><span /></button>
          <nav className={'nav' + (o ? ' open' : '')} aria-label="Menu utama">
            <ul>
              {menu.map((m, i) => (
                <li key={i} className={m.sub?.length ? 'has' : ''}>
                  {m.h ? <A h={m.h} onClick={close} {...ed(`menu.${i}`)}>{m.t}{m.sub?.length > 0 && <i aria-hidden className="dd" />}</A> : <span className="lbl" tabIndex={0} {...ed(`menu.${i}`)}>{m.t}<i aria-hidden className="dd" /></span>}
                  {m.sub?.length > 0 && <Sub items={m.sub} close={close} path={`menu.${i}.sub`} />}
                </li>
              ))}
            </ul>
          </nav>
        </div>
      </header>
    </>
  );
}
