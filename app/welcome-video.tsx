'use client';
// The app's welcome video, as on the app's first screen: playing by itself in a phone, silent, on a loop, with
// the glow behind the phone flashing on the video's own moments (the same list and strengths the app vibrates
// and flashes to: StyleFinder app, src/data/welcome-video-haptics.ts; re-make it when the video is re-recorded).
import { useEffect, useRef } from 'react';

// (Times are for the shortened cut on the website: the still moments between scenes are trimmed.)
const BEATS: [number, string][] = [
  [0.89, 'medium'], [1.75, 'selection'], [2.1, 'scan'], [3.07, 'selection'], [3.15, 'selection'], [3.23, 'selection'],
  [3.32, 'selection'], [3.42, 'selection'], [3.5, 'selection'], [3.68, 'medium'], [4.63, 'light'], [4.7, 'light'],
  [4.77, 'light'], [4.83, 'light'], [4.9, 'light'], [4.97, 'medium'], [5.26, 'medium'], [5.81, 'light'],
  [9.01, 'selection'], [10.4, 'medium'], [12.82, 'medium'], [13.3, 'medium'], [13.78, 'medium'], [14.26, 'heavy'],
  [14.65, 'success'], [18.09, 'heavy'], [18.59, 'selection'], [19.14, 'selection'], [19.47, 'selection'], [19.81, 'selection'],
  [20.15, 'selection'], [20.97, 'selection'], [21.62, 'heavy'], [22.57, 'selection'], [22.95, 'selection'], [25.32, 'light'],
  [25.39, 'light'], [25.45, 'light'], [25.52, 'light'], [25.59, 'light'], [25.66, 'light'], [25.73, 'light'],
  [25.8, 'light'], [25.86, 'light'], [25.93, 'light'], [26.09, 'medium'], [26.77, 'medium'], [27.59, 'light'],
  [28.1, 'heavy'], [28.32, 'success'],
];
// How big the flash is for each kind of moment (the app's own numbers).
const BEAT_OF: Record<string, number> = { success: 1, heavy: 1, rigid: 0.9, medium: 0.65, light: 0.4, soft: 0.26, selection: 0.18 };

// Not tappable: it just plays on a loop (no link, no pause, no menu); if a browser pauses it, it starts again.
export function WelcomeVideo() {
  const video = useRef<HTMLVideoElement>(null);
  const glow = useRef<HTMLDivElement>(null);
  const tap = useRef<HTMLLabelElement>(null);
  const phone = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const v = video.current, g = glow.current;
    if (!v || !g) return;
    // Phones only start a video by itself when it is silent and inline; asked again here in case the tag alone
    // didn't (some in-app browsers).
    v.muted = true;
    v.play().catch(() => {});
    // A phone that won't start a video by itself (iPhone in Low Power Mode, some in-app browsers) starts it at
    // the first touch anywhere on the page, since the video itself can't be tapped.
    const kick = () => { if (v.paused) v.play().catch(() => {}); };
    const KICKS = ['touchend', 'click', 'pointerup', 'keydown'] as const;
    KICKS.forEach((k) => document.addEventListener(k, kick, { passive: true }));
    const onShow = () => { if (!document.hidden) kick(); };
    document.addEventListener('visibilitychange', onShow);
    v.addEventListener('canplay', kick);
    if (window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) return;

    // The moments are felt too (a short buzz), but only while the video is on screen: scrolled past, nothing.
    // Android phones buzz through the browser; iPhones only where Safari allows its switch tick.
    let seen = true;
    const watch = new IntersectionObserver(([e]) => { seen = e.isIntersecting; if (!seen) navigator.vibrate?.(0); }, { threshold: 0.5 });
    watch.observe(v);
    const buzz = (strength: number) => {
      if (!seen || document.hidden) return;
      try {
        if (navigator.vibrate) navigator.vibrate(Math.round(8 + 22 * strength));
        else if (strength >= 0.4) tap.current?.click();
      } catch {}
    };

    let last = { at: 0, strength: 0 };
    const flash = (strength: number) => {
      const now = performance.now();
      // A flash that's still fresh isn't restarted by a smaller one (a burst reads as separate flashes).
      if (now - last.at < 260 && strength <= last.strength) return;
      last = { at: now, strength };
      // The phone itself gives a small pulse with the moment (bigger for the big ones).
      phone.current?.animate(
        [{ transform: 'scale(1)' }, { transform: `scale(${1.012 + 0.05 * strength})`, offset: 0.3 }, { transform: 'scale(1)' }],
        { duration: 240 + 260 * strength, easing: 'ease-out' },
      );
      const out = 200 + 340 * strength; // the bigger the moment, the longer it lingers
      g.getAnimations().forEach((a) => a.cancel());
      g.animate([
        { opacity: 0, transform: 'scale(0.9)' },
        { opacity: strength, transform: `scale(${0.9 + 0.35 * strength})`, offset: 70 / (70 + out), easing: 'ease-in-out' },
        { opacity: 0, transform: 'scale(0.9)' },
      ], { duration: 70 + out, easing: 'ease-out' });
    };

    let next = 0, before = 0, frame = 0;
    const timers: ReturnType<typeof setTimeout>[] = [];
    const tick = () => {
      const t = v.currentTime;
      if (t < before - 0.5) next = 0; // it looped (or was scrubbed back): from the top
      before = t;
      while (next < BEATS.length && BEATS[next][0] <= t) {
        const [at, kind] = BEATS[next++];
        if (t - at > 0.4) continue; // long past (the tab was in the background): skipped
        // The scan line: the faintest flicker every 40 ms for 640 ms.
        if (kind === 'scan') for (let i = 0; i < 16; i++) timers.push(setTimeout(() => { flash(0.18); if (i % 4 === 0) buzz(0.18); }, i * 40));
        else { flash(BEAT_OF[kind] ?? 0.3); buzz(BEAT_OF[kind] ?? 0.3); }
      }
      frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);
    return () => {
      cancelAnimationFrame(frame); timers.forEach(clearTimeout); watch.disconnect();
      KICKS.forEach((k) => document.removeEventListener(k, kick));
      document.removeEventListener('visibilitychange', onShow);
      v.removeEventListener('canplay', kick);
    };
  }, []);

  return (
    <div aria-hidden="true" className="relative block mx-auto select-none pointer-events-none" style={{ width: 'min(70vw, 33vh, 310px)' }}>
      {/* The glow: nothing at rest, a flash with each moment (white at its heart, the app's blue around it). */}
      <div ref={glow} aria-hidden="true" className="absolute pointer-events-none"
        style={{
          left: '-70%', right: '-70%', top: '-35%', bottom: '-35%', opacity: 0, willChange: 'opacity, transform',
          background: 'radial-gradient(closest-side, #FFFFFF 0%, rgba(77,168,255,0.85) 40%, rgba(124,196,255,0.3) 75%, rgba(124,196,255,0) 100%)',
        }} />
      <div ref={phone} className="relative rounded-[13%/6.4%] bg-[#1C1C1E] p-[2.6%]" style={{ boxShadow: '0 24px 60px rgba(30,60,110,0.28)' }}>
        <video
          ref={video}
          className="block w-full rounded-[11.5%/5.6%] bg-white"
          style={{ aspectRatio: '720 / 1476' }}
          src="/video/welcome-short.mp4" poster="/video/welcome-poster.jpg"
          autoPlay muted loop playsInline preload="auto" disablePictureInPicture disableRemotePlayback
          controls={false} tabIndex={-1}
          onPause={(e) => { e.currentTarget.play().catch(() => {}); }}
          onContextMenu={(e) => e.preventDefault()}
        />
      </div>
      {/* iPhone Safari's switch: flipping it gives a small tick. Never seen, never tappable. */}
      <label ref={tap} aria-hidden="true" className="absolute opacity-0 pointer-events-none" style={{ width: 1, height: 1, overflow: 'hidden' }}>
        <input type="checkbox" tabIndex={-1} {...{ switch: '' }} />
      </label>
    </div>
  );
}
