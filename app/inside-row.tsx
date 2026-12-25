'use client';
/* eslint-disable @next/next/no-img-element */
// "What's inside": the app's screens in one row that turns by itself, round and round. Touch it (or rest the
// mouse on it) and it stops so you can swipe it yourself; let go and it carries on a moment later.
import { useEffect, useRef } from 'react';

export type InsideItem = { img: string; title: string; body: string };

// A row that turns by itself, round and round (its list is there twice). Touch it or rest the mouse on it and
// it stops so it can be swiped by hand; let go and it carries on a moment later.
export function useTurningRow() {
  const row = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = row.current;
    if (!el) return;
    if (window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) return;
    let held = false, resumeAt = 0, frame = 0, before = performance.now(), x = el.scrollLeft;
    const hold = () => { held = true; };
    const release = () => { held = false; resumeAt = performance.now() + 1500; x = el.scrollLeft; };
    const tick = (now: number) => {
      const dt = Math.min(64, now - before);
      before = now;
      const half = el.scrollWidth / 2; // the list is there twice, so halfway is the same picture as the start
      if (!held && now >= resumeAt && !document.hidden) {
        x += dt * 0.045; // about 45 px a second
        if (x >= half) x -= half;
        el.scrollLeft = x;
      } else {
        // Swiped by hand past either end: jump to the same place in the other copy.
        if (el.scrollLeft >= half) el.scrollLeft -= half;
        else if (el.scrollLeft <= 0) el.scrollLeft += half;
        x = el.scrollLeft;
      }
      frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);
    el.addEventListener('touchstart', hold, { passive: true });
    el.addEventListener('touchend', release);
    el.addEventListener('touchcancel', release);
    el.addEventListener('mouseenter', hold);
    el.addEventListener('mouseleave', release);
    return () => {
      cancelAnimationFrame(frame);
      el.removeEventListener('touchstart', hold);
      el.removeEventListener('touchend', release);
      el.removeEventListener('touchcancel', release);
      el.removeEventListener('mouseenter', hold);
      el.removeEventListener('mouseleave', release);
    };
  }, []);
  return row;
}

export function InsideRow({ items }: { items: InsideItem[] }) {
  const row = useTurningRow();

  return (
    <div ref={row} className="flex overflow-x-auto -mx-5 md:-mx-6 mt-9 md:mt-14 pb-4 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
      style={{ WebkitMaskImage: 'linear-gradient(90deg, transparent 0, #000 6%, #000 94%, transparent 100%)', maskImage: 'linear-gradient(90deg, transparent 0, #000 6%, #000 94%, transparent 100%)' }}>
      {[...items, ...items].map((x, i) => (
        <div key={i} aria-hidden={i >= items.length} className="shrink-0 w-[56vw] sm:w-[250px] px-3 md:px-4 flex flex-col items-center text-center">
          <div className="w-full rounded-[13%/6.2%] bg-[#1A1A1A] p-[2.6%]" style={{ boxShadow: '0 16px 36px rgba(30,60,110,0.2)' }}>
            <img src={`/site/in-${x.img}.jpg`} alt={i < items.length ? `${x.title}: StyleFinder` : ''} draggable={false} className="block w-full rounded-[11.5%/5.5%] bg-white select-none" style={{ aspectRatio: '720 / 1476' }} />
          </div>
          <h3 className="text-xl font-black tracking-tight mt-5">{x.title}</h3>
          <p className="text-[#1A1A1A]/55 text-sm leading-relaxed mt-1.5 max-w-[15rem]">{x.body}</p>
        </div>
      ))}
    </div>
  );
}

export type Review = { name: string; body: string; photo: string };

// The reviews, as on the app's paywall: a white card with one of the app's results on the left and the name,
// five stars and the words on the right, in a row that turns by itself.
export function ReviewsRow({ items }: { items: Review[] }) {
  const row = useTurningRow();
  return (
    <div ref={row} className="flex overflow-x-auto -mx-5 md:-mx-6 py-6 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
      style={{ WebkitMaskImage: 'linear-gradient(90deg, transparent 0, #000 5%, #000 95%, transparent 100%)', maskImage: 'linear-gradient(90deg, transparent 0, #000 5%, #000 95%, transparent 100%)' }}>
      {[...items, ...items].map((r, i) => (
        <div key={i} aria-hidden={i >= items.length} className="shrink-0 px-2 md:px-2.5">
          <figure className="flex w-[82vw] max-w-[360px] h-[190px] bg-white rounded-[20px] overflow-hidden" style={{ boxShadow: '0 8px 22px rgba(30,60,110,0.14)' }}>
            <img src={`/site/review-${r.photo}.jpg`} alt="" draggable={false} className="h-full shrink-0 object-cover bg-[#F2F2F2] select-none" style={{ aspectRatio: '555 / 760' }} />
            <div className="flex-1 min-w-0 px-3.5 py-3 flex flex-col justify-center gap-1.5 text-left">
              <figcaption className="text-[15px] font-extrabold leading-tight">{r.name}</figcaption>
              <span className="flex gap-[3px]" aria-hidden="true">
                {[0, 1, 2, 3, 4].map((k) => (
                  <svg key={k} className="w-[17px] h-[17px]" viewBox="0 0 24 24" fill="#FFB800"><path d="M12 2.5l2.9 6.2 6.8.8-5 4.7 1.3 6.7L12 17.6 5.9 20.9l1.3-6.7-5-4.7 6.8-.8z" /></svg>
                ))}
              </span>
              <blockquote className="text-[13.5px] font-medium leading-[1.3] text-[#1C1C1E]">{r.body}</blockquote>
            </div>
          </figure>
        </div>
      ))}
    </div>
  );
}
