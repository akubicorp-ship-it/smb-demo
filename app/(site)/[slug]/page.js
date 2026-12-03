import {notFound, redirect, permanentRedirect} from 'next/navigation';
import {findRedirect} from '../../../lib/redirects';
import {get} from '../../../lib/db';
import {me} from '../../../lib/auth';
import {isLive, seoFor, statusLabel} from '../../../lib/util';
import {Testimoni, Download, Ragu} from '../../../components/Sections';
import LandingSections from '../../../components/LandingSections';
import {fmtDate} from '../../../lib/site';
export const dynamic = 'force-dynamic';
const find = async (s, preview) => { const c = (await get('content')).find((x) => x.slug === s); return c && (isLive(c) || (preview && (await me()))) ? c : undefined; };
export async function generateMetadata({params, searchParams}) {
  const pv = searchParams?.preview === '1';
  const c = await find(params.slug, pv); if (!c) return {};
  if (pv) return {title: 'Preview: ' + c.title, robots: {index: false, follow: false}};
  const {title: t, meta: d} = seoFor(c), og = c.seo?.og || c.image;
  return {title: t, description: d, alternates: {canonical: '/' + c.slug}, robots: c.seo?.noindex ? {index: false, follow: true} : undefined, openGraph: {title: t, description: d, url: '/' + c.slug, type: c.type === 'post' ? 'article' : 'website', images: og ? [og] : []}, twitter: {card: 'summary_large_image', title: t, description: d}};
}
export default async function P({params, searchParams}) {
  const pv = searchParams?.preview === '1';
  const c = await find(params.slug, pv);
  if (!c) { const r = await findRedirect('/' + params.slug); if (r) (r.code === 302 ? redirect : permanentRedirect)(r.to); notFound(); }
  const {meta} = seoFor(c);
  const ld = {'@context': 'https://schema.org', '@type': c.type === 'post' ? 'Article' : 'WebPage', headline: c.title, description: meta, image: c.image || undefined, datePublished: c.date, publisher: {'@type': 'Organization', name: 'PT Bank Sahabat Sampoerna'}};
  const landing = c.type === 'landing';
  const hosts = landing ? ((await get('settings')).embedHosts || '') : '';
  return (
    <main data-content-id={c.id}>
      {pv && <div className="pv-bar">Mode Preview · status: <b>{statusLabel(c)}</b> · hanya terlihat olehmu (sudah login admin) <a href="/admin">← Kembali ke CMS</a></div>}
      <script type="application/ld+json" dangerouslySetInnerHTML={{__html: JSON.stringify(ld)}} />
      {landing ? (
        <>
          {c.sections?.[0]?.type !== 'hero' && <section className="wrap tbar"><h1>{c.title}</h1></section>}
          <LandingSections sections={c.sections} hosts={hosts} />
          {!c.sections?.some((s) => s.type === 'cta') && <Download />}<Ragu />
        </>
      ) : (
        <>
          <section className="wrap tbar"><h1>{c.title}</h1>{c.type === 'post' && <small>{fmtDate(c.date)}</small>}</section>
          <section className="wrap sec"><article className="art" dangerouslySetInnerHTML={{__html: c.content}} /></section>
          {c.type === 'post' && <Testimoni />}
          <Download /><Ragu />
        </>
      )}
    </main>
  );
}
