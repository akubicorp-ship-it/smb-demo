import './globals.css';
import {Open_Sans, Space_Grotesk, League_Spartan} from 'next/font/google';
const body = Open_Sans({subsets: ['latin'], weight: ['400', '600', '700'], display: 'swap', variable: '--f-body'});
const head = Space_Grotesk({subsets: ['latin'], weight: ['400', '500', '700'], display: 'swap', variable: '--f-head'});
const btn = League_Spartan({subsets: ['latin'], weight: ['500', '700'], display: 'swap', variable: '--f-btn'});
export const metadata = {metadataBase: new URL(process.env.NEXT_PUBLIC_SITE_URL || 'http://localhost:3000'), title: {default: 'Sampoerna Mobile Banking', template: '%s'}, description: 'Aplikasi resmi Bank Sahabat Sampoerna: buka rekening, nabung, transfer, deposito, dan menangkan undian.', openGraph: {type: 'website', siteName: 'Sampoerna Mobile Banking', locale: 'id_ID'}, icons: {icon: 'https://storage.googleapis.com/sampoernamobile-statics.banksampoerna.com/wp-content/uploads/2020/12/favicon.png'}};
export const viewport = {width: 'device-width', initialScale: 1, themeColor: '#4c8f93'};
export default function L({children}) {
  return <html lang="id" className={`${body.variable} ${head.variable} ${btn.variable}`}><body>{children}</body></html>;
}
