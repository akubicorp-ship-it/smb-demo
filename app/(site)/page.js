import Link from 'next/link';
import {get} from '../../lib/db';
import {slugify} from '../../lib/util';
import Hero from '../../components/Hero';
import Tabs from '../../components/Tabs';
import EventCalendar from '../../components/EventCalendar';
import IconCarousel from '../../components/IconCarousel';
import {Testimoni, Download, Ragu} from '../../components/Sections';
import {isLive} from '../../lib/util';
import {TABS_LG, TABS_MD, cats, fmtDate} from '../../lib/site';
import {getSite} from '../../lib/siteData';
import {HERO_META} from '../../lib/siteDefaults';
import {E} from '../../lib/siteSchema';
import {ytId} from '../../lib/sections';
export const dynamic = 'force-dynamic';
export const metadata = {title: 'Sampoerna Mobile Banking', description: 'Sampoerna Mobile Banking: aplikasi resmi Bank Sahabat Sampoerna untuk buka rekening, nabung, transfer, deposito, hingga undian miliaran Rupiah.', alternates: {canonical: '/'}};

export default async function Home() {
  const all = await get('content');
  const site = await getSite();
  const slides = site.hero.map((s, si) => ({...s, si})).filter((s) => s.on && (s.mode === 'image' ? s.bg : true));
  const vid = ytId(site.cta.video);
  const posts = all.filter((c) => c.type === 'post' && isLive(c)).sort((a, b) => b.date.localeCompare(a.date));
  const build = (name, label) => ({name, label, more: '/kategori/' + slugify(name), items: posts.filter((p) => cats(p).includes(name)).slice(0, 6)});
  const lg = TABS_LG.map((n) => build(n));
  const md = TABS_MD.map(([n, l]) => build(n, l));
  const events = all.filter((c) => isLive(c) && c.eventDate).map((c) => ({date: c.eventDate, title: c.title, href: '/' + c.slug}));
  const news = posts.filter((p) => p.news).slice(0, 3);
  const latest = news.length ? news : posts.slice(0, 3);
  const ld = {'@context': 'https://schema.org', '@type': 'BankOrCreditUnion', name: 'Sampoerna Mobile Banking', parentOrganization: 'PT Bank Sahabat Sampoerna', url: process.env.NEXT_PUBLIC_SITE_URL};
  return (
    <main>
      <script type="application/ld+json" dangerouslySetInnerHTML={{__html: JSON.stringify(ld)}} />
      {slides.length > 0 && <Hero slides={slides} meta={HERO_META} />}
      <section className="wrap sec only-lg"><Tabs tabs={lg} variant="lg" {...site.tabs} /></section>
      <section className="wrap sec only-md"><Tabs tabs={md} variant="md" {...site.tabs} /></section>
      <section className="wrap sec"><div className="icons-box">
        <h2 className="ib-t"><span {...E(['icons.t1', 'text', 'Judul baris 1'])}>{site.icons.t1}</span><br /><b {...E(['icons.t2', 'text', 'Judul baris 2'])}>{site.icons.t2}</b></h2>
        <IconCarousel items={site.icons.items} />
      </div></section>
      <Testimoni />
      <section className="wrap sec cta">
        <div className="cta-v" {...E(['cta.video', 'video', 'Video YouTube (tempel link)'])}>{vid && <iframe loading="lazy" title="Video Sampoerna Mobile Banking" src={'https://www.youtube.com/embed/' + vid} allowFullScreen />}</div>
        <div className="cta-t"><h2 {...E(['cta.title', 'text', 'Judul'])}>{site.cta.title}</h2><Link className="fbtn red" href={site.cta.link} {...E(['cta.btn', 'text', 'Teks tombol'], ['cta.link', 'link', 'Link tombol'])}>{site.cta.btn} <i aria-hidden>→</i></Link></div>
      </section>
      <section className="wrap sec">
        <h2 className="sec-t" {...E(['events.title', 'text', 'Judul section'])}>{site.events.title}</h2>
        <EventCalendar events={events} />
      </section>
      <section className="wrap sec">
        <h2 className="sec-t red" {...E(['news.title', 'text', 'Judul section'])}>{site.news.title}</h2>
        <div className="news-mq"><div className="mq"><span {...E(['marquee', 'textarea', 'Teks berjalan (marquee)'])}>{site.marquee}</span></div></div>
        <div className="news-list">
          {latest.map((p) => (
            <article key={p.id} className="news">
              <Link href={'/' + p.slug} className="news-img"><img src={p.image320 || p.image} alt={p.title} loading="lazy" width="320" height="202" /></Link>
              <div><h2><Link href={'/' + p.slug}>{p.title}</Link></h2><p>{p.excerpt} <Link href={'/' + p.slug}>..selengkapnya</Link></p></div>
            </article>
          ))}
        </div>
        <Link className="fbtn soft" href="/kategori/berita"><i aria-hidden>＋</i> <span {...E(['news.more', 'text', 'Teks tombol'])}>{site.news.more}</span></Link>
      </section>
      <Download />
      <Ragu />
    </main>
  );
}
