/* eslint-disable @next/next/no-img-element */
// The home page (25 Dec, rebuilt): the app's own colours (its light blue, white panels, ink) and what its
// onboarding shows: the welcome video, how it works, save money, real results, real reviews. Section order:
// hero → reviews → what's inside → how it works → save money → results → anywhere → questions → rating → download.
import { WelcomeVideo } from './welcome-video';

// The app on the App Store. A plain link (not a store badge script) so it
// also works from TikTok's and Instagram's in-app browsers.
const APP_STORE_URL = 'https://apps.apple.com/app/id6787039372';

// The rating shown is the App Store's own, read from Apple (again every few hours) and averaged over the
// countries the app has ratings in, weighted by how many each has; nothing shows if it can't be read.
const STORES = ['us', 'is', 'gb', 'de', 'dk', 'se', 'no', 'au', 'ca', 'nl', 'fr', 'es', 'it', 'ie', 'fi'];
async function storeRating(): Promise<{ rating: string; count: number } | null> {
  try {
    const each = await Promise.all(
      STORES.map(async (c) => {
        try {
          const res = await fetch(`https://itunes.apple.com/lookup?id=6787039372&country=${c}`, { next: { revalidate: 21600 } });
          const app = (await res.json())?.results?.[0];
          return { r: Number(app?.averageUserRating) || 0, n: Number(app?.userRatingCount) || 0 };
        } catch {
          return { r: 0, n: 0 };
        }
      }),
    );
    const count = each.reduce((t, x) => t + x.n, 0);
    if (!count) return null;
    const rating = each.reduce((t, x) => t + x.r * x.n, 0) / count;
    if (rating < 4) return null;
    return { rating: rating.toFixed(1), count };
  } catch {
    return null;
  }
}

function AppleLogo({ className }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 384 512" fill="currentColor" aria-hidden="true">
      <path d="M318.7 268.7c-.2-36.7 16.4-64.4 50-84.8-18.8-26.9-47.2-41.7-84.7-44.6-35.5-2.8-74.3 20.7-88.5 20.7-15 0-49.4-19.7-76.4-19.7C63.3 141.2 4 184.8 4 273.5q0 39.3 14.4 81.2c12.8 36.7 59 126.7 107.2 125.2 25.2-.6 43-17.9 75.8-17.9 31.8 0 48.3 17.9 76.4 17.9 48.6-.7 90.4-82.5 102.6-119.3-65.2-30.7-61.7-90-61.7-91.9zm-56.6-164.2c27.3-32.4 24.8-61.9 24-72.5-24.1 1.4-52 16.4-67.9 34.9-17.5 19.8-27.8 44.3-25.6 71.9 26.1 2 49.9-11.4 69.5-34.3z" />
    </svg>
  );
}

function Stars({ className = 'w-4 h-4' }: { className?: string }) {
  return (
    <span className="inline-flex gap-0.5" aria-hidden="true">
      {[0, 1, 2, 3, 4].map((i) => (
        <svg key={i} className={className} viewBox="0 0 24 24" fill="#FFB800"><path d="M12 2.5l2.9 6.2 6.8.8-5 4.700 1.300 6.700L12 17.600 5.900 20.900l1.300-6.700-5-4.700 6.800-.8z" /></svg>
      ))}
    </span>
  );
}

function Proof({ rating, className = '' }: { rating: string; className?: string }) {
  return (
    <a href="#reviews" className={`items-center gap-3 bg-white/75 rounded-full pl-2 pr-5 py-2 text-sm font-bold ${className}`}>
      <span className="flex -space-x-2.5">
        {['w1', '1', 'w2', '4'].map((n) => (
          <img key={n} src={`/site/face-${n}.jpg`} alt="" className="w-9 h-9 rounded-full object-cover border-2 border-white" />
        ))}
      </span>
      <span className="text-left leading-tight">
        <Stars className="w-3.5 h-3.5" />
        <span className="block">{rating} rating · Loved by our users</span>
      </span>
    </a>
  );
}

function StoreButton({ big = false, light = false }: { big?: boolean; light?: boolean }) {
  return (
    <a
      href={APP_STORE_URL}
      className={`inline-flex items-center justify-center gap-3 rounded-[18px] transition active:scale-[0.98] ${big ? 'px-8 py-5' : 'px-6 py-3.5'} ${light ? 'bg-white text-[#1A1A1A] hover:bg-white/90' : 'bg-[#1A1A1A] text-white hover:bg-[#1A1A1A]/90'}`}
      style={{ boxShadow: light ? '0 10px 30px rgba(0,0,0,0.25)' : '0 12px 34px rgba(26,26,26,0.25)' }}
    >
      <AppleLogo className={big ? 'w-7 h-9 shrink-0' : 'w-5 h-6 shrink-0'} />
      <span className="text-left leading-tight">
        <span className={`block font-medium opacity-70 ${big ? 'text-sm' : 'text-[11px]'}`}>Download on the</span>
        <span className={`block font-black tracking-tight ${big ? 'text-3xl' : 'text-xl'}`}>App Store</span>
      </span>
    </a>
  );
}

// A picture in the app's phone frame.
function Phone({ src, alt, className = '' }: { src: string; alt: string; className?: string }) {
  return (
    <div className={`rounded-[13%/6.2%] bg-[#1A1A1A] p-[2.6%] ${className}`} style={{ boxShadow: '0 22px 50px rgba(30,60,110,0.22)' }}>
      <img src={src} alt={alt} loading="lazy" className="block w-full rounded-[11.5%/5.5%] bg-white" />
    </div>
  );
}

// Real reviews from people who used the app (the same ones the app shows), each with a result from the app.
const REVIEWS = [
  { name: 'Sophia L.', body: 'the cheaper alternatives are actually really good too, already found some new pieces.', photo: 'w1' },
  { name: 'Jake R.', body: 'dude i love this app, my girl just complimented my outfit. little does she know i just copied it from pinterest 😭', photo: '1' },
  { name: 'Maya K.', body: "i didn't think it would find the exact item but it literally did.", photo: 'w2' },
  { name: 'Marcus P.', body: "it's honestly kind of insane how close the matches are. found my exact jeans from a random ig story.", photo: '2' },
  { name: 'Dylan W.', body: '10/10 no words needed.', photo: '4' },
  { name: 'Owen D.', body: "didn't expect much but it actually works really well. props to whoever made this", photo: '5' },
];

const STEPS = [
  { n: '1', title: 'Spot it', body: 'See a fit you love on Instagram, TikTok, Pinterest or out on the street. Screenshot it or take a photo.', img: '/site/step-spot.jpg' },
  { n: '2', title: 'Scan it', body: 'StyleFinder looks at the whole photo and picks out every piece: the jacket, the jeans, the shoes, the bag.', img: '/site/step-scan.jpg' },
  { n: '3', title: 'Shop it', body: 'Each piece comes back with where to buy it, new and second hand, from the exact one to the cheapest look-alike.', img: '/site/step-shop.jpg' },
];

// Everything in the app, each on its own screen (from the app's welcome video).
const INSIDE = [
  { img: 'scan', title: 'Scan any outfit', body: 'Snap a photo or upload a screenshot and pick the pieces you want.' },
  { img: 'results', title: 'Every piece found', body: 'Each item comes back with where to buy it.' },
  { img: 'save', title: 'Same piece, for less', body: 'The exact match next to cheaper and second-hand ones.' },
  { img: 'feed', title: 'A feed you can shop', body: 'See a fit you like? Tap Find this fit.' },
  { img: 'occasion', title: 'Outfits for any occasion', body: 'Search date night, old money, winter and more.' },
  { img: 'share', title: 'Share and inspire', body: 'Post your fits and let friends shop them.' },
  { img: 'fitcheck', title: 'Daily fit checks', body: 'An outfit of the day with your friends, with reactions.' },
  { img: 'profile', title: 'Your profile', body: 'Your fits, your followers and badges to earn.' },
];

const FAQ = [
  { q: 'How does StyleFinder work?', a: 'Take a photo or upload a screenshot of any outfit. StyleFinder finds every piece in the picture and shows you where to buy each one, across shops and resale sites, at different prices.' },
  { q: 'Is it free?', a: 'StyleFinder is free to download and free to try. Premium is a subscription; the plans, the free trial and the price in your country are shown in the app and on the App Store before you pay anything.' },
  { q: 'How do I cancel?', a: 'In the app, open your profile, then Settings → Manage Subscription. Or on your iPhone: Settings → your name → Subscriptions → StyleFinder. You keep Premium until the end of the time you paid for.' },
  { q: 'I paid but Premium is not on. What now?', a: 'Open Settings → Manage Subscription in the app and tap Restore Purchases, signed in to the same Apple account you paid with. Still stuck? Write to us and we will sort it out.' },
  { q: 'Does it find the exact item?', a: 'Often, yes. When the exact piece is out there it is shown first, followed by close matches and cheaper alternatives, so you can choose by look and by price.' },
  { q: 'Which phones does it work on?', a: 'StyleFinder is on iPhone today.' },
];

export default async function Home() {
  const store = await storeRating();
  return (
    <div className="text-[#1A1A1A] min-h-screen bg-white" style={{ fontFamily: '-apple-system, BlinkMacSystemFont, "SF Pro Display", "Helvetica Neue", sans-serif' }}>

      {/* Navbar: logo left, the page's parts, the download button. */}
      <nav className="fixed top-0 left-0 right-0 z-50 backdrop-blur-xl bg-[#D9E9FF]/75 border-b border-white/60">
        <div className="max-w-6xl mx-auto flex items-center justify-between px-5 md:px-6 py-3.5">
          <a href="/" className="flex items-center gap-2.5 text-xl font-black tracking-tight">
            <img src="/appstore/icon.png" alt="" className="w-8 h-8 rounded-[22%]" />
            StyleFinder
          </a>
          <div className="hidden md:flex items-center gap-8 text-sm font-semibold text-[#1A1A1A]/70">
            <a href="#how" className="hover:text-[#1A1A1A] transition">How it works</a>
            <a href="#save" className="hover:text-[#1A1A1A] transition">Save money</a>
            <a href="#reviews" className="hover:text-[#1A1A1A] transition">Reviews</a>
            <a href="#faq" className="hover:text-[#1A1A1A] transition">FAQ</a>
            <a href="/support" className="hover:text-[#1A1A1A] transition">Support</a>
          </div>
          <a href={APP_STORE_URL} className="inline-flex items-center gap-1.5 bg-[#1A1A1A] text-white text-xs font-semibold px-4 py-2.5 rounded-full hover:bg-[#1A1A1A]/90 transition">
            <AppleLogo className="w-3 h-3.5" /> Download
          </a>
        </div>
      </nav>

      {/* Hero: on a phone the video comes first; on a wide screen the words sit left and the phone right. */}
      <section className="px-6 pt-24 md:pt-36 pb-16 md:pb-24 overflow-hidden" style={{ background: 'linear-gradient(180deg, #BFDBFA 0%, #D9E9FF 50%, #EEF5FF 100%)' }}>
        {store ? <div className="md:hidden flex justify-center mb-7"><Proof rating={store.rating} className="inline-flex" /></div> : null}
        <div className="max-w-6xl mx-auto grid md:grid-cols-2 gap-10 md:gap-6 items-center">
          <div className="md:order-2"><WelcomeVideo /></div>
          <div className="text-center md:text-left md:order-1">
            {store ? <Proof rating={store.rating} className="hidden md:inline-flex mb-6" /> : null}
            <h1 className="tracking-tight">
              <span className="block text-[2.9rem] md:text-[4.6rem] font-black leading-[1.02]">Meet StyleFinder.</span>
              <span className="block text-[2rem] md:text-[3.1rem] font-bold leading-[1.1] text-[#1A1A1A]/65 mt-2">Find any outfit with just a photo.</span>
            </h1>
            <p className="text-base md:text-lg text-[#1A1A1A]/60 leading-relaxed max-w-md mx-auto md:mx-0 mt-5">
              Snap a fit or upload a screenshot. StyleFinder finds every piece and shows you where to buy it, at every price.
            </p>
            <div className="mt-8"><StoreButton big /></div>
            <p className="text-xs font-semibold text-[#1A1A1A]/45 mt-4">Free to try · iPhone</p>
          </div>
        </div>
      </section>

      {/* Reviews: real ones, each with one of the app's own results. */}
      <section id="reviews" className="px-5 md:px-6 py-14 md:py-24 bg-[#EEF5FF] scroll-mt-16">
        <div className="max-w-6xl mx-auto">
          <h2 className="text-3xl md:text-5xl font-black tracking-tight text-center">People are finding their fits</h2>
          <p className="text-[#1A1A1A]/55 text-base md:text-lg text-center mt-3">What they say after their first scans.</p>
          <div className="flex sm:grid sm:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-5 mt-8 sm:mt-12 -mx-5 px-5 sm:mx-0 sm:px-0 overflow-x-auto sm:overflow-visible snap-x snap-mandatory pb-4 sm:pb-0 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
            {REVIEWS.map((r) => (
              <figure key={r.name} className="bg-white rounded-[24px] p-6 flex flex-col items-center text-center shrink-0 w-[78%] sm:w-auto snap-center" style={{ boxShadow: '0 10px 30px rgba(30,60,110,0.08)' }}>
                <img src={`/site/face-${r.photo}.jpg`} alt="" loading="lazy" className="w-20 h-20 rounded-full object-cover border-[3px] border-white" style={{ boxShadow: '0 6px 16px rgba(30,60,110,0.18)' }} />
                <figcaption className="text-base font-black mt-3">{r.name}</figcaption>
                <div className="mt-1"><Stars className="w-4 h-4" /></div>
                <blockquote className="text-[15px] leading-snug text-[#1A1A1A]/70 mt-3">&ldquo;{r.body}&rdquo;</blockquote>
              </figure>
            ))}
          </div>
        </div>
      </section>

      {/* What's inside: every part of the app, on its own screens. */}
      <section className="px-5 md:px-6 py-14 md:py-24 bg-white">
        <div className="max-w-6xl mx-auto">
          <h2 className="text-3xl md:text-5xl font-black tracking-tight text-center">What&apos;s inside StyleFinder?</h2>
          <p className="text-[#1A1A1A]/55 text-base md:text-lg mt-3 max-w-xl mx-auto text-center">A scanner for any outfit, a feed of fits to shop, and your friends&apos; fits every day.</p>
          <div className="flex md:grid md:grid-cols-4 gap-5 md:gap-x-8 md:gap-y-14 mt-9 md:mt-14 -mx-5 px-5 md:mx-0 md:px-0 overflow-x-auto md:overflow-visible snap-x snap-mandatory pb-4 md:pb-0 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
            {INSIDE.map((x) => (
              <div key={x.img} className="shrink-0 w-[58%] sm:w-[36%] md:w-auto snap-center flex flex-col items-center text-center">
                <Phone src={`/site/in-${x.img}.jpg`} alt={`${x.title}: StyleFinder`} className="w-full md:w-[84%]" />
                <h3 className="text-xl font-black tracking-tight mt-5">{x.title}</h3>
                <p className="text-[#1A1A1A]/55 text-sm leading-relaxed mt-1.5 max-w-[15rem]">{x.body}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* How it works: the onboarding's three steps. */}
      <section id="how" className="px-5 md:px-6 py-14 md:py-24 scroll-mt-16" style={{ background: 'linear-gradient(180deg, #EEF5FF 0%, #D9E9FF 100%)' }}>
        <div className="max-w-6xl mx-auto">
          <h2 className="text-3xl md:text-5xl font-black tracking-tight text-center">How it works</h2>
          <p className="text-[#1A1A1A]/55 text-base md:text-lg text-center mt-3">From &ldquo;where is that from?&rdquo; to your cart in three steps.</p>
          <div className="grid md:grid-cols-3 gap-8 mt-9 md:mt-14">
            {STEPS.map((s) => (
              <div key={s.n} className="flex md:flex-col items-center gap-5 md:gap-0 text-left md:text-center">
                <Phone src={s.img} alt={`${s.title}: StyleFinder`} className="w-[40%] md:w-[68%] shrink-0" />
                <div className="md:flex md:flex-col md:items-center">
                <div className="md:mt-7 w-9 h-9 rounded-full bg-[#1A1A1A] text-white text-sm font-black flex items-center justify-center">{s.n}</div>
                <h3 className="text-2xl font-black tracking-tight mt-3">{s.title}</h3>
                <p className="text-[#1A1A1A]/55 text-[15px] leading-relaxed mt-2 max-w-xs">{s.body}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Save money: the onboarding's "Same piece. For less." */}
      <section id="save" className="px-5 md:px-6 py-14 md:py-28 bg-white scroll-mt-16">
        <div className="max-w-5xl mx-auto grid md:grid-cols-2 gap-12 items-center">
          <div className="text-center md:text-left">
            <span className="inline-block bg-[#DCFCE7] text-[#15803D] text-xs font-black uppercase tracking-widest px-3.5 py-1.5 rounded-full">Save money</span>
            <h2 className="text-4xl md:text-6xl font-black tracking-tight leading-[1.02] mt-5">Same piece.<br /><span className="text-[#16A34A]">For less.</span></h2>
            <p className="text-[#1A1A1A]/55 text-base md:text-lg leading-relaxed mt-5 max-w-md mx-auto md:mx-0">
              Every scan searches new and second hand at the same time. You see the piece you wanted next to the same look for less, so you never overpay for it.
            </p>
            <ul className="mt-7 space-y-3 text-[15px] font-semibold inline-block text-left">
              {['Every price, side by side', 'On sale and second hand included', 'Alerts when something you liked gets cheaper'].map((x) => (
                <li key={x} className="flex items-center gap-3">
                  <span className="w-6 h-6 rounded-full bg-[#16A34A] flex items-center justify-center shrink-0">
                    <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round"><path d="M5 13l4 4L19 7" /></svg>
                  </span>
                  {x}
                </li>
              ))}
            </ul>
          </div>
          <Phone src="/site/save.jpg" alt="The same striped tee at six different prices in StyleFinder" className="w-[62%] md:w-[58%] mx-auto" />
        </div>
      </section>

      {/* Results: fits scanned in the app. */}
      <section className="px-5 md:px-6 py-14 md:py-24 bg-[#EEF5FF]">
        <div className="max-w-6xl mx-auto">
          <h2 className="text-3xl md:text-5xl font-black tracking-tight text-center">Any fit. Every piece.</h2>
          <p className="text-[#1A1A1A]/55 text-base md:text-lg text-center mt-3">Results straight from the app.</p>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-3 md:gap-5 mt-12">
            {['01', '02', '03', '04', '05', '06', '07', '08'].map((n) => (
              <img key={n} src={`/site/wall-${n}.jpg`} alt="An outfit scanned in StyleFinder with the pieces it found" loading="lazy" className="w-full rounded-[18px] md:rounded-[24px]" style={{ boxShadow: '0 10px 28px rgba(30,60,110,0.12)' }} />
            ))}
          </div>
        </div>
      </section>

      {/* Anywhere you see style */}
      <section className="px-5 md:px-6 py-14 md:py-24 bg-white">
        <div className="max-w-3xl mx-auto text-center">
          <h2 className="text-3xl md:text-5xl font-black tracking-tight">Shop from anywhere you see style</h2>
          <p className="text-[#1A1A1A]/55 text-base md:text-lg leading-relaxed mt-4">
            A screenshot, a saved post, a photo of someone walking past. If you can see it, StyleFinder can find it.
          </p>
          <div className="flex flex-wrap justify-center gap-2.5 mt-8">
            {['Instagram', 'TikTok', 'Pinterest', 'Snapchat', 'X', 'Magazines', 'Shop windows', 'Real life'].map((p) => (
              <span key={p} className="bg-[#EEF5FF] text-[#1A1A1A] text-sm font-bold px-4 py-2 rounded-full">{p}</span>
            ))}
          </div>
        </div>
      </section>

      {/* Questions */}
      <section id="faq" className="px-5 md:px-6 py-14 md:py-24 bg-[#EEF5FF] scroll-mt-16">
        <div className="max-w-3xl mx-auto">
          <h2 className="text-3xl md:text-5xl font-black tracking-tight text-center">Frequently asked questions</h2>
          <p className="text-[#1A1A1A]/55 text-base md:text-lg text-center mt-3">The short answers. For anything else, <a href="/support" className="underline font-semibold text-[#1A1A1A]/80">Support</a> is here.</p>
          <div className="mt-10 space-y-3">
            {FAQ.map((f) => (
              <details key={f.q} className="group bg-white rounded-[20px] px-6 py-5">
                <summary className="flex items-center justify-between gap-4 cursor-pointer list-none text-lg font-bold [&::-webkit-details-marker]:hidden">
                  {f.q}
                  <span className="shrink-0 w-8 h-8 rounded-full bg-[#EEF5FF] flex items-center justify-center text-xl leading-none transition group-open:rotate-45">+</span>
                </summary>
                <p className="text-[#1A1A1A]/60 text-[15px] leading-relaxed mt-3">{f.a}</p>
              </details>
            ))}
          </div>
        </div>
      </section>

      {/* Rating + download, on the app's blue. */}
      <section className="px-5 md:px-6 py-14 md:py-28 text-center overflow-hidden" style={{ background: 'linear-gradient(180deg, #EEF5FF 0%, #BFDBFA 100%)' }}>
        <div className="max-w-3xl mx-auto">
          {store ? (
            <div className="mb-12">
              <Stars className="w-8 h-8 md:w-10 md:h-10" />
              <p className="text-6xl md:text-8xl font-black tracking-tighter mt-3">{store.rating}<span className="text-3xl md:text-4xl text-[#1A1A1A]/40 font-bold"> / 5</span></p>
              <p className="text-[#1A1A1A]/55 font-semibold mt-1">on the App Store</p>
            </div>
          ) : null}
          <img src="/appstore/icon.png" alt="" className="w-20 h-20 rounded-[22%] mx-auto" style={{ boxShadow: '0 12px 30px rgba(30,60,110,0.25)' }} />
          <h2 className="text-4xl md:text-6xl font-black tracking-tight leading-[1.03] mt-6">Stop wondering where it&apos;s from.</h2>
          <p className="text-[#1A1A1A]/60 text-base md:text-lg mt-4">Your next favourite fit is one photo away.</p>
          <div className="mt-8"><StoreButton big /></div>
          <p className="text-xs text-[#1A1A1A]/50 mt-5">
            Free to try. Cancel anytime. <a href="/terms" className="underline">Terms</a> · <a href="/privacy" className="underline">Privacy</a>
          </p>
        </div>
      </section>

      {/* Footer */}
      <footer className="px-6 pt-12 pb-28 md:pb-12 bg-white">
        <div className="max-w-5xl mx-auto">
          <div className="flex flex-col md:flex-row items-start justify-between gap-10 mb-10">
            <div>
              <div className="flex items-center gap-2.5 text-lg font-black tracking-tight mb-1">
                <img src="/appstore/icon.png" alt="" className="w-7 h-7 rounded-[22%]" /> StyleFinder
              </div>
              <p className="text-[#1A1A1A]/50 text-xs">Same style, different price.</p>
            </div>
            <div className="flex gap-14">
              <div>
                <p className="font-bold text-[10px] uppercase tracking-widest text-[#1A1A1A]/50 mb-3">Legal</p>
                <div className="flex flex-col gap-2.5 text-sm text-[#1A1A1A]/60">
                  <a href="/privacy" className="hover:text-[#1A1A1A] transition">Privacy Policy</a>
                  <a href="/terms" className="hover:text-[#1A1A1A] transition">Terms of Use</a>
                </div>
              </div>
              <div>
                <p className="font-bold text-[10px] uppercase tracking-widest text-[#1A1A1A]/50 mb-3">Company</p>
                <div className="flex flex-col gap-2.5 text-sm text-[#1A1A1A]/60">
                  <a href="#faq" className="hover:text-[#1A1A1A] transition">FAQ</a>
                  <a href="/support" className="hover:text-[#1A1A1A] transition">Support</a>
                  <a href="/creators" className="hover:text-[#1A1A1A] transition">Creators</a>
                  <a href="mailto:hello@stylefindr.app" className="hover:text-[#1A1A1A] transition">hello@stylefindr.app</a>
                </div>
              </div>
            </div>
          </div>
          <div className="border-t border-[#1A1A1A]/5 pt-6 flex flex-col sm:flex-row items-center justify-between gap-4">
            <p className="text-[10px] text-[#1A1A1A]/40">&copy; 2026 StyleFindr. All rights reserved.</p>
            <div className="flex gap-5 text-sm text-[#1A1A1A]/50">
              <a href="https://www.tiktok.com/@stylefinder.app" className="hover:text-[#1A1A1A] transition">TikTok</a>
            </div>
          </div>
        </div>
      </footer>
      {/* Phones: the download button stays within reach. */}
      <div className="md:hidden fixed bottom-0 left-0 right-0 z-50 px-4 pt-3 pb-[max(12px,env(safe-area-inset-bottom))] bg-white/85 backdrop-blur-xl border-t border-[#1A1A1A]/5">
        <a href={APP_STORE_URL} className="flex items-center justify-center gap-2.5 bg-[#1A1A1A] text-white font-bold text-base py-3.5 rounded-[16px] active:scale-[0.98] transition">
          <AppleLogo className="w-4 h-5" /> Download on the App Store
        </a>
      </div>
    </div>
  );
}
