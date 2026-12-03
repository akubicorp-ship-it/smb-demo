import {Fragment} from 'react';
import {getSite} from '../lib/siteData';
import {E} from '../lib/siteSchema';
const SOC = [
  ['Facebook', 'https://web.facebook.com/sampoernamobile.id/', 'M22 12a10 10 0 1 0-11.6 9.9v-7H7.9V12h2.5V9.8c0-2.5 1.5-3.9 3.8-3.9 1.1 0 2.2.2 2.2.2v2.5h-1.3c-1.2 0-1.6.8-1.6 1.6V12h2.8l-.4 2.9h-2.3v7A10 10 0 0 0 22 12z'],
  ['X', 'https://twitter.com/sampoernamb_id', 'M18.2 2.3h3.3l-7.2 8.3 8.5 11.2h-6.7l-5.2-6.8-6 6.8H1.6l7.7-8.8L1.2 2.3H8l4.7 6.2zm-1.2 17.5h1.8L7 4.2H5z'],
  ['Instagram', 'https://www.instagram.com/sampoerna.mobilebanking/', 'M12 7a5 5 0 1 0 0 10 5 5 0 0 0 0-10zm0 8.2a3.2 3.2 0 1 1 0-6.4 3.2 3.2 0 0 1 0 6.4zM17.3 5.5a1.2 1.2 0 1 0 0 2.4 1.2 1.2 0 0 0 0-2.4zM12 2.2c-3.2 0-3.6 0-4.8.1-3.3.2-4.8 1.7-5 5-.1 1.2-.1 1.600-.1 4.800s0 3.600.1 4.800c.2 3.300 1.700 4.800 5 5 1.200.1 1.600.1 4.800.1s3.600 0 4.800-.1c3.300-.2 4.800-1.700 5-5 .1-1.200.1-1.600.1-4.800s0-3.600-.1-4.800c-.2-3.300-1.700-4.800-5-5-1.200-.1-1.600-.1-4.800-.1z'],
  ['TikTok', 'https://www.tiktok.com/@sampoerna.mobilebanking', 'M16.6 2h-3.2v13.4a2.9 2.9 0 1 1-2-2.8V9.300a6.100 6.100 0 1 0 5.200 6V8.700a7.500 7.500 0 0 0 4.400 1.400V6.900a4.400 4.400 0 0 1-4.400-4.900z'],
  ['LinkedIn', 'https://www.linkedin.com/in/sampoerna-mobile-banking-9660ab204/', 'M4.500 8.800h3.400V20H4.500zM6.200 3.300a2 2 0 1 1 0 4 2 2 0 0 1 0-4zM10 8.800h3.200v1.500c.5-.9 1.600-1.800 3.300-1.800 3.500 0 4.100 2.300 4.100 5.300V20h-3.400v-5.600c0-1.300 0-3-1.800-3s-2.100 1.400-2.100 2.900V20H10z'],
  ['YouTube', 'https://www.youtube.com/channel/UChbCfjXIikLd6PmWM2QQqWQ', 'M21.600 7.200a2.500 2.500 0 0 0-1.800-1.800C18.200 5 12 5 12 5s-6.200 0-7.800.4A2.500 2.500 0 0 0 2.400 7.200C2 8.800 2 12 2 12s0 3.200.4 4.800a2.500 2.500 0 0 0 1.800 1.800C5.800 19 12 19 12 19s6.200 0 7.800-.4a2.500 2.500 0 0 0 1.800-1.800c.4-1.600.4-4.800.4-4.800s0-3.200-.4-4.800zM10 15V9l5.200 3z'],
];
export default async function Footer() {
  const {footer: f} = await getSite();
  const lines = String(f.address || '').split('\n');
  return (
    <footer className="ft-wrap">
      <div className="ft wrap">
        <div className="ft-cols">
          <div>
            <h3>Download Sekarang</h3>
            <a href={f.appleLink} target="_blank" rel="noopener"><img className="badge" src={f.apple} alt="Download di App Store" width="217" height="64" loading="lazy" {...E(['footer.apple', 'image', 'Gambar App Store'], ['footer.appleLink', 'link', 'Link App Store'])} /></a>
            <a href={f.playLink} target="_blank" rel="noopener"><img className="badge" src={f.play} alt="Dapatkan di Google Play" width="217" height="64" loading="lazy" {...E(['footer.play', 'image', 'Gambar Google Play'], ['footer.playLink', 'link', 'Link Google Play'])} /></a>
          </div>
          <div>
            <a href={f.logoLink} target="_blank" rel="noopener"><img className="ft-logo" src={f.logo} alt="Bank Sahabat Sampoerna" width="149" height="60" loading="lazy" {...E(['footer.logo', 'image', 'Logo'], ['footer.logoLink', 'link', 'Link logo'])} /></a>
            <p {...E(['footer.company', 'text', 'Nama perusahaan'], ['footer.address', 'textarea', 'Alamat'])}><strong>{f.company}</strong><br /><br />{lines.map((l, i) => <Fragment key={i}>{i > 0 && <br />}{l}</Fragment>)}</p>
          </div>
          <div>
            <h3>Find Us On</h3>
            <div className="soc">{SOC.map(([n, , d], k) => f.social[k]?.url ? <a key={n} href={f.social[k].url} target="_blank" rel="noopener" aria-label={n} {...E([`footer.social.${k}.url`, 'link', 'Link ' + n])}><svg viewBox="0 0 24 24" width="28" height="28" fill="currentColor" aria-hidden><path d={d} /></svg></a> : null)}</div>
          </div>
        </div>
        <div className="ft-bot">
          <div>
            <img className="ft-squad" src={f.squad} alt="" width="603" height="120" loading="lazy" {...E(['footer.squad', 'image', 'Gambar karakter'])} />
            <p className="ojk" {...E(['footer.ojk', 'textarea', 'Teks OJK / LPS'])}>{f.ojk}</p>
          </div>
          <div className="ft-r">
            <a href={f.l1h} {...E(['footer.l1t', 'text', 'Teks tautan 1'], ['footer.l1h', 'link', 'Link tautan 1'])}>{f.l1t}</a><br /><a href={f.l2h} {...E(['footer.l2t', 'text', 'Teks tautan 2'], ['footer.l2h', 'link', 'Link tautan 2'])}>{f.l2t}</a>
            <div><img src={f.phone} alt="Phone Banking" width="167" height="60" loading="lazy" {...E(['footer.phone', 'image', 'Gambar Phone Banking'])} /></div>
          </div>
        </div>
      </div>
    </footer>
  );
}
