import React, {useEffect, useState} from 'react';

const homes = new Set(['xn--zb0bzfz85bysd8qd313b.com', 'www.xn--zb0bzfz85bysd8qd313b.com']);
const endpoint = 'https://app.boxingacademy.pe.kr/api/academy-homepage/visits';
const format = new Intl.NumberFormat('ko-KR');
const localDay = () => new Date(Date.now() + 9 * 60 * 60 * 1000).toISOString().slice(0, 10);

export default function VisitCounter() {
 const [counts, setCounts] = useState(null);
 useEffect(() => {
  if (!homes.has(window.location.hostname)) return;
  let requestedDay = '', active;
  const update = async () => {
   const day = localDay();
   if (document.visibilityState !== 'visible' || requestedDay === day || active) return;
   requestedDay = day;
   const controller = new AbortController();
   active = controller;
   const timeout = setTimeout(() => controller.abort(), 4200);
   try {
    const response = await fetch(endpoint, {
     method: 'POST', credentials: 'omit', cache: 'no-store',
     referrerPolicy: 'no-referrer', signal: controller.signal
    });
    if (!response.ok) throw new Error('Visit count unavailable');
    const data = await response.json();
    if (!Number.isSafeInteger(data.today) || !Number.isSafeInteger(data.total) ||
        data.today < 0 || data.total < data.today || data.day !== localDay()) throw new Error('Invalid visit count');
    if (!controller.signal.aborted) setCounts(data);
   } catch {
    requestedDay = '';
   } finally {
    clearTimeout(timeout);
    active = null;
   }
  };
  void update();
  window.addEventListener('pageshow', update);
  window.addEventListener('online', update);
  document.addEventListener('visibilitychange', update);
  return () => {
   active?.abort();
   window.removeEventListener('pageshow', update);
   window.removeEventListener('online', update);
   document.removeEventListener('visibilitychange', update);
  };
 }, []);
 const current = counts?.day === localDay() ? counts : null;
 return <div className="visit-count" aria-label="홈페이지 방문 집계">
  <dl>
   <div><dt>오늘</dt><dd>{current ? format.format(current.today) : '–'}</dd></div>
   <div><dt>누적</dt><dd>{current ? format.format(current.total) : '–'}</dd></div>
  </dl>
  <p>개설 <time dateTime="2026-10-20">2026.10.20</time></p>
 </div>;
}
