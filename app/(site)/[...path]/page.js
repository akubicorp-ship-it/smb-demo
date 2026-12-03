// Menangkap URL bertingkat (mis. /2026/05/judul-lama) hanya untuk menjalankan redirect mapping dari WordPress.
import {notFound, redirect, permanentRedirect} from 'next/navigation';
import {findRedirect} from '../../../lib/redirects';
export const dynamic = 'force-dynamic';
export default async function Catch({params}) {
  const r = await findRedirect('/' + params.path.join('/'));
  if (r) (r.code === 302 ? redirect : permanentRedirect)(r.to);
  notFound();
}
