'use client';
// "Outfits found today", above the phone: starts at 16,829 and goes up one at a time at uneven gaps (now and
// then two close together), with a small pulse on the number each time. The same idea as the app's own counter.
import { useEffect, useRef, useState } from 'react';

export function LiveCount() {
  const [n, setN] = useState(16829);
  const num = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    let timer: ReturnType<typeof setTimeout>;
    const next = () => {
      // Mostly 1.2–4.5 s apart; about one time in five the next one follows almost at once.
      const gap = Math.random() < 0.2 ? 350 + Math.random() * 400 : 1200 + Math.random() * 3300;
      timer = setTimeout(() => {
        if (!document.hidden) {
          setN((v) => v + 1);
          num.current?.animate(
            [{ transform: 'scale(1)' }, { transform: 'scale(1.09)', offset: 0.35 }, { transform: 'scale(1)' }],
            { duration: 420, easing: 'ease-out' },
          );
        }
        next();
      }, gap);
    };
    next();
    return () => clearTimeout(timer);
  }, []);

  return (
    <div className="relative z-10 flex justify-center mb-5">
      <div className="inline-flex items-center gap-2.5 bg-white rounded-full pl-3.5 pr-4 py-2 whitespace-nowrap" style={{ boxShadow: '0 8px 22px rgba(30,60,110,0.14)' }}>
        <span className="relative flex w-2.5 h-2.5">
          <span className="absolute inline-flex w-full h-full rounded-full bg-[#22C55E] opacity-60 animate-ping" />
          <span className="relative inline-flex w-2.5 h-2.5 rounded-full bg-[#22C55E]" />
        </span>
        <span ref={num} className="inline-block text-[17px] font-black tracking-tight tabular-nums">{n.toLocaleString('en-US')}</span>
        <span className="text-sm font-semibold text-[#1A1A1A]/60">outfits found today</span>
      </div>
    </div>
  );
}
