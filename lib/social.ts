// Public share pages for posts and profiles (stylefindr.app/p/<id>, /u/<username>).
// Data comes from two Supabase functions that return only public things: live posts
// by people who aren't banned. See StyleFinder repo,
// supabase/migrations/20261209230000_social_share_pages.sql.
import { SUPABASE_URL, SUPABASE_KEY } from './creators';

export type Media = { id?: string; path: string; width: number | null; height: number | null };
export type ShopItem = { label: string; category: string; results: { title: string; price: string; link: string; source: string; thumbnail: string }[] };
export type SharePost = {
  id: string; caption: string | null; created_at: string; likes: number; comments: number;
  author: { id: string; username: string; name: string | null; avatar_path: string | null };
  media: Media[]; items: ShopItem[] | null;
};
export type ShareProfile = {
  id: string; username: string; name: string | null; bio: string | null; avatar_path: string | null;
  followers: number; following: number; posts: (Media & { id: string })[];
};

async function call<T>(name: string, args: Record<string, unknown>): Promise<T | null> {
  try {
    const res = await fetch(`${SUPABASE_URL}/rest/v1/rpc/${name}`, {
      method: 'POST',
      headers: { apikey: SUPABASE_KEY, Authorization: `Bearer ${SUPABASE_KEY}`, 'Content-Type': 'application/json' },
      body: JSON.stringify(args),
      next: { revalidate: 60 },
    });
    if (!res.ok) return null;
    return (await res.json()) as T | null;
  } catch { return null; }
}

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
export const getSharePost = (id: string) => (UUID.test(id) ? call<SharePost>('share_post', { p_id: id }) : Promise.resolve(null));
export const getShareProfile = (u: string) => (/^[a-z0-9._]{3,30}$/i.test(u) ? call<ShareProfile>('share_profile', { p_username: u }) : Promise.resolve(null));

export const mediaUrl = (path: string) => `${SUPABASE_URL}/storage/v1/object/public/post-media/${path}`;
export const avatarUrl = (path: string | null) => (path ? `${SUPABASE_URL}/storage/v1/object/public/avatars/${path}` : null);
export const APP_STORE = 'https://apps.apple.com/app/id6787039372';
export const fmtCount = (n: number) => (n >= 1e6 ? `${(n / 1e6).toFixed(1).replace(/\.0$/, '')}M` : n >= 1e3 ? `${(n / 1e3).toFixed(1).replace(/\.0$/, '')}K` : String(n ?? 0));
