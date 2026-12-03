'use client';
// Replika Slider Revolution situs asli: kanvas 1920x800 (desktop) → 1440x650 → 778x450 → 480x450,
// layer PNG ditumpuk di atas gambar latar. Data posisi diambil dari page source (lib/hero.json).
import {useEffect, useRef, useState} from 'react';
import Link from 'next/link';
import {img} from '../lib/site';
import {E} from '../lib/siteSchema';

const U = (p) => (/^(https?:|\/|data:)/.test(p || '') ? p : img(p));
const bpIndex = (w, rl) => (w >= rl[0] ? 0 : w >= rl[1] ? 1 : w >= rl[2] ? 2 : 3);

function layerBox(L, i) {
  const s = {position: 'absolute', zIndex: L.z};
  const w = L.w[i], h = L.h[i];
  if (w) s.width = w;
  if (h) s.height = h;
  const tr = [];
  const xa = L.x[i], ya = L.y[i];
  if (xa === 'c') { s.left = '50%'; tr.push(`translateX(-50%)`); s.marginLeft = L.xo[i]; }
  else if (xa === 'r') s.right = L.xo[i];
  else s.left = L.xo[i];
  if (ya === 'm') { s.top = '50%'; tr.push(`translateY(-50%)`); s.marginTop = L.yo[i]; }
  else if (ya === 'b') s.bottom = L.yo[i];
  else s.top = L.yo[i];
  if (tr.length) s.transform = tr.join(' ');
  return s;
}

function Layer({L, i, active, si, n}) {
  const inner = {
    '--fx': `${L.fx[i]}px`, '--fy': `${L.fy[i]}px`, '--fr': L.fr || '0deg',
    animation: active ? `rsIn ${L.sp}ms cubic-bezier(.25,.8,.25,1) ${L.st}ms both` : 'none',
    opacity: active ? undefined : 0,
  };
  if (L.type === 'image') {
    return (
      <div style={layerBox(L, i)}>
        <img src={U(L.src)} alt="" width={L.iw} height={L.ih} draggable={false} {...E([`hero.${si}.layers.${n}.src`, 'image', 'Gambar layer'], [`hero.${si}.link`, 'link', 'Link slide'])}
          style={{...inner, display: 'block', width: '100%', height: '100%'}} />
      </div>
    );
  }
  return (
    <div style={layerBox(L, i)}>
      <div {...E([`hero.${si}.layers.${n}.text`, 'textarea', 'Teks layer'])} style={{...inner, fontFamily: 'var(--f-head)', color: L.color || '#fff', fontSize: L.s[i], lineHeight: `${L.lh[i]}px`,
        fontWeight: L.fw, textAlign: L.a[i], whiteSpace: L.w[i] ? 'normal' : 'nowrap'}}>{L.text}</div>
    </div>
  );
}

export default function Hero({variant, slides, meta: data}) {
  const box = useRef(null);
  const [w, setW] = useState(0);
  const [cur, setCur] = useState(0);
  const [paused, setPaused] = useState(false);

  useEffect(() => {
    const el = box.current; if (!el) return;
    const set = () => setW(el.getBoundingClientRect().width);
    set();
    const ro = new ResizeObserver(set); ro.observe(el);
    return () => ro.disconnect();
  }, []);
  useEffect(() => {
    if (paused || !w || slides.length < 2) return;
    const t = setTimeout(() => setCur((c) => (c + 1) % slides.length), 9000);
    return () => clearTimeout(t);
  }, [cur, paused, w, slides.length]);

  const i = bpIndex(typeof window === 'undefined' ? 1920 : (w ? (typeof window !== 'undefined' ? window.innerWidth : w) : 1920), data.rl);
  const gw = data.gw[i], gh = data.gh[i];
  const scale = w ? Math.min(1, w / gw) : 1;
  const H = w ? gh * scale : undefined;
  const first = slides[0] || {};

  return (
    <div className={'hero ' + (variant || '')} ref={box} style={{height: H, aspectRatio: w ? undefined : '1920/800'}}
      onMouseEnter={() => setPaused(true)} onMouseLeave={() => setPaused(false)} role="region" aria-roledescription="carousel" aria-label="Banner utama">
      {!w && first.bg && <img className="hero-ssr" src={U(first.bg)} alt="Program Yakin Cuan" fetchPriority="high" />}
      {w > 0 && slides.map((sl, k) => {
        const active = k === cur;
        const layered = sl.mode !== 'image';
        const stage = layered && (
          <div className="hero-stage" style={{width: gw, height: gh, transform: `scale(${scale})`, left: Math.max(0, (w - gw * scale) / 2)}}>
            {sl.layers.map((L, n) => <Layer key={n} L={L} i={i} active={active} si={sl.si} n={n} />)}
          </div>
        );
        const pic = !layered && i >= 2 && sl.bgm ? sl.bgm : sl.bg;
        const bg = {
          backgroundColor: sl.bgc || undefined,
          backgroundImage: pic ? `url(${U(pic)})` : undefined,
          backgroundPosition: sl.bgp === 'center bottom' ? 'center bottom' : 'center',
        };
        const inner = (<><div className="hero-bg" style={bg} />{stage}</>);
        return (
          <div key={k} className={'hero-slide' + (active ? ' on' : '')} aria-hidden={!active}
            {...E([`hero.${sl.si}.bg`, 'image', 'Gambar slide (desktop)'], [`hero.${sl.si}.bgm`, 'image', 'Gambar slide (mobile, opsional)'], [`hero.${sl.si}.link`, 'link', 'Link slide'])}>
            {sl.link ? (sl.link.startsWith('http')
              ? <a href={sl.link} tabIndex={active ? 0 : -1} aria-label="Selengkapnya">{inner}</a>
              : <Link href={sl.link} tabIndex={active ? 0 : -1} aria-label="Selengkapnya">{inner}</Link>) : inner}
          </div>
        );
      })}
      {w > 0 && slides.length > 1 && (<>
        <button type="button" className="hero-arr prev" aria-label="Slide sebelumnya" onClick={() => setCur((c) => (c - 1 + slides.length) % slides.length)}>
          <svg viewBox="0 0 24 24" width="22" height="22" aria-hidden><path d="M15 5l-7 7 7 7" fill="none" stroke="#fff" strokeWidth="3.2" strokeLinecap="round" strokeLinejoin="round" /></svg>
        </button>
        <button type="button" className="hero-arr next" aria-label="Slide berikutnya" onClick={() => setCur((c) => (c + 1) % slides.length)}>
          <svg viewBox="0 0 24 24" width="22" height="22" aria-hidden><path d="M9 5l7 7-7 7" fill="none" stroke="#fff" strokeWidth="3.2" strokeLinecap="round" strokeLinejoin="round" /></svg>
        </button>
      </>)}
    </div>
  );
}
