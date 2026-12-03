'use client';
// Kalender "Upcoming Events" — tampilan seperti situs asli (Senin–Minggu, navigasi bulan, panel kanan daftar acara).
// events: [{date:'YYYY-MM-DD', title, href}]
import {useState} from 'react';
import Link from 'next/link';

const MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
const DAYS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
const pad = (n) => String(n).padStart(2, '0');
const key = (y, m, d) => `${y}-${pad(m + 1)}-${pad(d)}`;
const NONE = 'No event found on the selected date. Please select another date or month.';

export default function EventCalendar({events = []}) {
  const now = new Date();
  const todayKey = key(now.getFullYear(), now.getMonth(), now.getDate());
  const [y, setY] = useState(now.getFullYear());
  const [m, setM] = useState(now.getMonth());
  const [sel, setSel] = useState(todayKey);

  const byDate = {};
  events.forEach((e) => { (byDate[e.date] = byDate[e.date] || []).push(e); });

  const first = new Date(y, m, 1);
  const lead = (first.getDay() + 6) % 7; // Senin = 0
  const dim = new Date(y, m + 1, 0).getDate();
  const prevDim = new Date(y, m, 0).getDate();
  const cells = [];
  for (let i = 0; i < lead; i++) cells.push({d: prevDim - lead + 1 + i, out: true});
  for (let d = 1; d <= dim; d++) cells.push({d, k: key(y, m, d)});
  while (cells.length % 7) cells.push({d: cells.length - lead - dim + 1, out: true});

  const go = (n) => { const dt = new Date(y, m + n, 1); setY(dt.getFullYear()); setM(dt.getMonth()); };
  const [sy, sm, sd] = sel.split('-').map(Number);
  const selEv = byDate[sel] || [];
  const upcoming = events.filter((e) => e.date >= todayKey).sort((a, b) => a.date.localeCompare(b.date)).slice(0, 5);
  const Ev = ({e}) => <Link className="cal-ev" href={e.href || '#'}><b>{e.title}</b><span>{e.date}</span></Link>;

  return (
    <div className="ev-box cal">
      <div className="cal-l">
        <div className="cal-head">
          <button type="button" aria-label="Bulan sebelumnya" onClick={() => go(-1)}>‹</button>
          <h3>{MONTHS[m]} {y}</h3>
          <button type="button" aria-label="Bulan berikutnya" onClick={() => go(1)}>›</button>
        </div>
        <div className="cal-grid">
          {DAYS.map((d) => <div key={d} className="cal-dow">{d}</div>)}
          {cells.map((c, i) => c.out
            ? <div key={i} className="cal-d out">{c.d}</div>
            : <button type="button" key={i} className={'cal-d' + (c.k === sel ? ' sel' : '') + (byDate[c.k] ? ' has' : '')} onClick={() => setSel(c.k)}>{c.d}</button>)}
        </div>
      </div>
      <div className="cal-r">
        <small>Showing events for</small>
        <h4>{sd} {MONTHS[sm - 1]} {sy}</h4>
        <hr />
        {selEv.length ? selEv.map((e, i) => <Ev key={i} e={e} />) : <p className="cal-none">{NONE}</p>}
        <h5>Upcoming events</h5>
        <hr />
        {upcoming.length ? upcoming.map((e, i) => <Ev key={i} e={e} />) : <p className="cal-none">{NONE}</p>}
      </div>
    </div>
  );
}
