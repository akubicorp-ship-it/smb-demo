// Renderer Landing Page berbasis section (skema di lib/sections.js). Memakai warna & font situs yang sama.
import Link from 'next/link';
import {Download} from './Sections';
import {ytId} from '../lib/sections';
import {safeUrl} from '../lib/sanitize';

const A = ({h: raw, className, children}) => { const h = safeUrl(raw); return !h ? null : (h.startsWith('http')
  ? <a className={className} href={h} target="_blank" rel="noopener">{children}</a>
  : <Link className={className} href={h}>{children}</Link>); };
const Btn = ({d, red}) => d.cta_text && d.cta_link ? <A h={d.cta_link} className={'fbtn' + (red ? ' red' : '')}>{d.cta_text} <i aria-hidden>→</i></A> : null;

function One({s, first, hosts}) {
  const d = s.data || {};
  switch (s.type) {
    case 'hero':
      return (
        <section className={'lp-hero ' + (d.align === 'center' ? 'c' : '')} style={safeUrl(d.image) ? {backgroundImage: `url("${safeUrl(d.image).replace(/["()\\]/g, '')}")`} : undefined}>
          <div className="wrap"><div className="lp-hero-in">
            {first ? <h1>{d.title}</h1> : <h2>{d.title}</h2>}
            {d.subtitle && <p>{d.subtitle}</p>}
            <Btn d={d} red />
          </div></div>
        </section>
      );
    case 'text':
      return <section className="wrap sec"><div className="art">{d.heading && <h2 className="lp-h">{d.heading}</h2>}<div dangerouslySetInnerHTML={{__html: d.body || ''}} /></div></section>;
    case 'media':
      return (
        <section className="wrap sec"><div className={'lp-media ' + (d.pos === 'left' ? 'l' : '')}>
          <div className="lp-mt">{d.heading && <h2 className="lp-h">{d.heading}</h2>}<p>{d.body}</p><Btn d={d} /></div>
          {d.image && <div className="lp-mi"><img src={safeUrl(d.image)} alt={d.heading || ''} loading="lazy" /></div>}
        </div></section>
      );
    case 'cards':
      return (
        <section className="wrap sec">{d.heading && <h2 className="lp-h c">{d.heading}</h2>}
          <div className="lp-cards">{(d.items || []).map((it, i) => {
            const body = <>{it.image && <span className="lp-ci"><img src={safeUrl(it.image)} alt={it.title || ''} loading="lazy" /></span>}<h3>{it.title}</h3>{it.text && <p>{it.text}</p>}</>;
            return it.link ? <A key={i} h={it.link} className="lp-card">{body}</A> : <div key={i} className="lp-card">{body}</div>;
          })}</div>
        </section>
      );
    case 'banner':
      return (
        <section className="wrap sec"><div className={'lp-banner ' + (d.bg === 'maroon' ? 'm' : '')}>
          {d.heading && <h2>{d.heading}</h2>}{d.highlight && <div className="lp-big">{d.highlight}</div>}{d.text && <p>{d.text}</p>}<Btn d={d} />
        </div></section>
      );
    case 'faq':
      return (
        <section className="wrap sec"><div className="art">{d.heading && <h2 className="lp-h c">{d.heading}</h2>}
          {(d.items || []).map((it, i) => <details key={i}><summary>{it.q}</summary><div style={{padding: '0 18px 16px'}}>{it.a}</div></details>)}
        </div></section>
      );
    case 'video': {
      const id = ytId(d.url);
      return id ? <section className="wrap sec">{d.heading && <h2 className="lp-h c">{d.heading}</h2>}<div className="cta-v lp-v"><iframe loading="lazy" title={d.heading || 'Video'} src={'https://www.youtube.com/embed/' + id} allowFullScreen /></div></section> : null;
    }
    case 'embed': {
      let u = null; try { u = new URL(d.url); } catch {}
      const allow = (hosts || '').split(/[\s,]+/).filter(Boolean);
      if (!u || u.protocol !== 'https:' || (allow.length && !allow.includes(u.hostname))) return null;
      return (
        <section className="wrap sec">{d.heading && <h2 className="lp-h c">{d.heading}</h2>}
          <div className="lp-embed"><iframe src={u.href} title={d.heading || 'Aplikasi'} loading="lazy" style={{height: Math.min(1400, +d.height || 700)}}
            sandbox="allow-scripts allow-same-origin allow-forms allow-popups" referrerPolicy="no-referrer" /></div>
          {d.note && <p className="lp-note">{d.note}</p>}
        </section>
      );
    }
    case 'cta':
      return <Download />;
    default:
      return null;
  }
}

export default function LandingSections({sections = [], hosts = ''}) {
  const hasHero = sections[0]?.type === 'hero';
  return <>{sections.map((s, i) => <One key={s.id || i} s={s} first={i === 0 && hasHero} hosts={hosts} />)}</>;
}
