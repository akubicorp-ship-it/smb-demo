import Link from 'next/link';
import {notFound} from 'next/navigation';
import {get} from '../../../../lib/db';
import {slugify, isLive} from '../../../../lib/util';
import {cats, fmtDate, small} from '../../../../lib/site';
import {Download, Ragu} from '../../../../components/Sections';
export const dynamic = 'force-dynamic';
const list = async (slug) => {
  const all = (await get('content')).filter((c) => c.type === 'post' && isLive(c)).sort((a, b) => b.date.localeCompare(a.date));
  if (slug === 'berita') return {name: 'Berita', items: all};
  const name = [...new Set(all.flatMap(cats))].find((n) => slugify(n) === slug);
  return name ? {name, items: all.filter((p) => cats(p).includes(name))} : null;
};
export async function generateMetadata({params}) { const r = await list(params.cat); return r ? {title: r.name + ' - Sampoerna Mobile Banking', alternates: {canonical: '/kategori/' + params.cat}} : {}; }
export default async function Cat({params}) {
  const r = await list(params.cat); if (!r) notFound();
  return (
    <main>
      <section className="wrap tbar"><h1>{r.name}</h1></section>
      <section className="wrap sec"><div className="cat-grid">
        {r.items.map((p) => (
          <Link key={p.slug} href={'/' + p.slug} className="cat-card">
            <img src={small(p.image)} alt={p.title} loading="lazy" width="320" height="202" />
            <h2>{p.title}</h2><small>{fmtDate(p.date)}</small>
          </Link>
        ))}
      </div></section>
      <Download /><Ragu />
    </main>
  );
}
