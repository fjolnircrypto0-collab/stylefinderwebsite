/* eslint-disable @next/next/no-img-element */
// Shared look for the post and profile share pages: the StyleFinder bar,
// "Open in the app" (tries the app, then the App Store) and a footer.
import { APP_STORE, avatarUrl } from '@/lib/social';

export const FONT = { fontFamily: '-apple-system, BlinkMacSystemFont, "SF Pro Text", "Helvetica Neue", sans-serif' };

export function Shell({ children, open }: { children: React.ReactNode; open: string }) {
  return (
    <div className="min-h-screen bg-white text-[#1C1C1E]" style={FONT}>
      <nav className="sticky top-0 z-10 flex items-center justify-between px-5 py-3 bg-white/90 backdrop-blur border-b border-black/5">
        <a href="/" className="flex items-baseline">
          <span className="text-lg font-black tracking-tight">Style</span>
          <span className="text-lg font-light tracking-tight">Finder</span>
          <span className="text-lg font-black">.</span>
        </a>
        <a href={open} data-open className="bg-[#1C1C1E] text-white text-sm font-bold px-4 py-2 rounded-full">Open in app</a>
      </nav>
      <main className="max-w-[520px] mx-auto px-4 pb-16">{children}</main>
      <footer className="text-center text-[13px] text-[#6E6E73] pb-10">
        <a className="mx-2" href={APP_STORE}>Get StyleFinder</a>
        <a className="mx-2" href="/terms">Terms</a>
        <a className="mx-2" href="/privacy">Privacy</a>
      </footer>
    </div>
  );
}

export function Avatar({ path, name, size = 40 }: { path: string | null; name: string; size?: number }) {
  const url = avatarUrl(path);
  if (url) return <img src={url} alt="" width={size} height={size} className="rounded-full object-cover bg-[#EFEFEA]" style={{ width: size, height: size }} />;
  return (
    <span className="rounded-full bg-[#EFEFEA] flex items-center justify-center font-bold text-[#6E6E73]" style={{ width: size, height: size, fontSize: size * 0.42 }}>
      {name.slice(0, 1).toUpperCase()}
    </span>
  );
}

// The app link: the app opens if it's installed; otherwise after a moment the App Store.
export function OpenScript({ url }: { url: string }) {
  const js = `document.querySelectorAll('a[data-open]').forEach(function(a){a.addEventListener('click',function(e){e.preventDefault();var t=Date.now();location.href=${JSON.stringify(url)};setTimeout(function(){if(Date.now()-t<2500&&!document.hidden)location.href=${JSON.stringify(APP_STORE)};},1400);});});`;
  return <script dangerouslySetInnerHTML={{ __html: js }} />;
}

export function NotFound({ what }: { what: string }) {
  return (
    <Shell open={APP_STORE}>
      <div className="text-center py-24">
        <p className="text-xl font-bold mb-2">This {what} isn&apos;t available</p>
        <p className="text-[#6E6E73] mb-8">It may have been removed, or the link is wrong.</p>
        <a href={APP_STORE} className="inline-block bg-[#1C1C1E] text-white font-bold px-6 py-3.5 rounded-full">Get StyleFinder</a>
      </div>
    </Shell>
  );
}
