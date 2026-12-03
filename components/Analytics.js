'use client';
// Integrasi tracking: GA4 / GTM / Meta Pixel (ID diisi dari CMS > Pengaturan) + penghitung kunjungan internal untuk dashboard.
import {useEffect} from 'react';
import {usePathname} from 'next/navigation';
import Script from 'next/script';

export default function Analytics({ga, gtm, pixel}) {
  const path = usePathname();
  useEffect(() => {
    if (new URLSearchParams(location.search).get('preview')) return;
    try { fetch('/api/track', {method: 'POST', headers: {'Content-Type': 'application/json'}, body: JSON.stringify({path}), keepalive: true}); } catch {}
    if (window.gtag && ga) window.gtag('event', 'page_view', {page_path: path});
    if (window.fbq && pixel) window.fbq('track', 'PageView');
  }, [path, ga, pixel]);
  return (
    <>
      {gtm && <Script id="gtm" strategy="afterInteractive">{`(function(w,d,s,l,i){w[l]=w[l]||[];w[l].push({'gtm.start':new Date().getTime(),event:'gtm.js'});var f=d.getElementsByTagName(s)[0],j=d.createElement(s);j.async=true;j.src='https://www.googletagmanager.com/gtm.js?id='+i;f.parentNode.insertBefore(j,f);})(window,document,'script','dataLayer','${gtm}');`}</Script>}
      {ga && <>
        <Script src={`https://www.googletagmanager.com/gtag/js?id=${ga}`} strategy="afterInteractive" />
        <Script id="ga4" strategy="afterInteractive">{`window.dataLayer=window.dataLayer||[];function gtag(){dataLayer.push(arguments)}window.gtag=gtag;gtag('js',new Date());gtag('config','${ga}',{send_page_view:false});gtag('event','page_view',{page_path:location.pathname});`}</Script>
      </>}
      {pixel && <Script id="fbp" strategy="afterInteractive">{`!function(f,b,e,v,n,t,s){if(f.fbq)return;n=f.fbq=function(){n.callMethod?n.callMethod.apply(n,arguments):n.queue.push(arguments)};if(!f._fbq)f._fbq=n;n.push=n;n.loaded=!0;n.version='2.0';n.queue=[];t=b.createElement(e);t.async=!0;t.src='https://connect.facebook.net/en_US/fbevents.js';s=b.getElementsByTagName(e)[0];s.parentNode.insertBefore(t,s)}(window,document,'script');fbq('init','${pixel}');fbq('track','PageView');`}</Script>}
    </>
  );
}
