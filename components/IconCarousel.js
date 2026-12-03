import Link from 'next/link';
import {E} from '../lib/siteSchema';

// Carousel ikon fitur (auto-scroll, berhenti saat di-hover) — CSS only
export default function IconCarousel({items}) {
  const n = items.length, list = [...items, ...items];
  return (
    <div className="icar" aria-label="Fitur Sampoerna Mobile Banking">
      <ul className="icar-track">
        {list.map((it, k) => (
          <li key={k} aria-hidden={k >= n}>
            <Link href={it.link} tabIndex={k >= n ? -1 : 0}><img src={it.img} alt={it.t} loading="lazy" width="150" height="150" {...E([`icons.items.${k % n}.img`, 'image', 'Gambar ikon'], [`icons.items.${k % n}.link`, 'link', 'Link ikon'], [`icons.items.${k % n}.t`, 'text', 'Nama ikon'])} /></Link>
          </li>
        ))}
      </ul>
    </div>
  );
}
