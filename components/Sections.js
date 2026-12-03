import Link from 'next/link';
import {getSite} from '../lib/siteData';
import {E} from '../lib/siteSchema';
import TestiSlider from './TestiSlider';

export async function Testimoni() {
  const {testi} = await getSite();
  return (
    <section className="wrap sec" id="testimoni">
      <h2 className="sec-t" {...E(['testi.title', 'text', 'Judul section'])}>{testi.title}</h2>
      <TestiSlider items={testi.items} link={testi.link} />
    </section>
  );
}

export async function Download() {
  const {download: d} = await getSite();
  return (
    <section className="wrap sec dl">
      <div className="dl-right">
        <img className="dl-bubble" src={d.bubble} alt="" loading="lazy" width="600" height="393" {...E(['download.bubble', 'image', 'Gambar bubble'])} />
        <a href={d.link} target="_blank" rel="noopener"><img className="dl-btn" src={d.btn} alt="Download Sekarang" loading="lazy" width="633" height="190" {...E(['download.btn', 'image', 'Gambar tombol download'], ['download.link', 'link', 'Link download'])} /></a>
      </div>
      <div className="dl-left">
        <img className="dl-arlo" src={d.arlo} alt="Sampoerna Mobile Banking" loading="lazy" width="454" height="600" {...E(['download.arlo', 'image', 'Gambar karakter'])} />
      </div>
    </section>
  );
}

export async function Ragu() {
  const {ragu: r} = await getSite();
  return (
    <section className="wrap sec ragu">
      <div className="ragu-in">
        <img src={r.img} alt="#SoluSita" loading="lazy" width="450" height="450" {...E(['ragu.img', 'image', 'Gambar'])} />
        <div>
          <h2 {...E(['ragu.title', 'text', 'Judul'])}>{r.title}</h2>
          <div><Link className="fbtn red" href={r.b1h} {...E(['ragu.b1t', 'text', 'Teks tombol 1'], ['ragu.b1h', 'link', 'Link tombol 1'])}>{r.b1t}</Link></div>
          <div><Link className="fbtn red" href={r.b2h} {...E(['ragu.b2t', 'text', 'Teks tombol 2'], ['ragu.b2h', 'link', 'Link tombol 2'])}>{r.b2t}</Link></div>
        </div>
      </div>
    </section>
  );
}
