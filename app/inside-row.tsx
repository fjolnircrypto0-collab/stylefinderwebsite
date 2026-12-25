'use client';
/* eslint-disable @next/next/no-img-element */
// "What's inside": the app's screens in one row that turns by itself, round and round. Touch it (or rest the
// mouse on it) and it stops so you can swipe it yourself; let go and it carries on a moment later.
import { useEffect, useRef } from 'react';

export type InsideItem = { img: string; title: string; body: string };

export function InsideRow({ items }: { items: InsideItem[] }) {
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
