/* eslint-disable @next/next/no-img-element */
// A shared profile: stylefindr.app/u/<username>. Name, bio, counts and their
// posts in a grid; each post opens its own share page.
import type { Metadata } from 'next';
import { avatarUrl, fmtCount, getShareProfile, mediaUrl } from '@/lib/social';
import { Avatar, NotFound, OpenScript, Shell } from '@/lib/share-ui';

type Props = { params: Promise<{ username: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const p = await getShareProfile((await params).username);
  if (!p) return { title: 'StyleFinder', robots: { index: false } };
  const title = `${p.name || p.username} (@${p.username}) on StyleFinder`;
  const description = p.bio?.slice(0, 160) || `See @${p.username}'s outfits on StyleFinder.`;
  const img = p.posts[0] ? mediaUrl(p.posts[0].path) : avatarUrl(p.avatar_path) ?? undefined;
  return { title, description, openGraph: { title, description, type: 'profile', images: img ? [{ url: img }] : undefined } };
}

export default async function ProfilePage({ params }: Props) {
  const { username } = await params;
  const p = await getShareProfile(username);
  if (!p) return <NotFound what="profile" />;
  const open = `stylefinder://social/user/${p.id}`;

  return (
    <Shell open={open}>
      <div className="flex flex-col items-center text-center pt-8 pb-6">
        <Avatar path={p.avatar_path} name={p.username} size={88} />
        <h1 className="text-2xl font-bold mt-3">{p.name || p.username}</h1>
        <p className="text-[#6E6E73]">@{p.username}</p>
        {p.bio && <p className="mt-3 max-w-sm whitespace-pre-wrap leading-relaxed">{p.bio}</p>}
        <div className="flex gap-8 mt-4 text-sm">
          <span><b>{fmtCount(p.posts.length)}</b> <span className="text-[#6E6E73]">posts</span></span>
          <span><b>{fmtCount(p.followers)}</b> <span className="text-[#6E6E73]">followers</span></span>
          <span><b>{fmtCount(p.following)}</b> <span className="text-[#6E6E73]">following</span></span>
        </div>
        <a href={open} data-open className="mt-6 w-full flex items-center justify-center h-14 rounded-full bg-[#1C1C1E] text-white font-bold text-[17px]">
          Follow in the app
        </a>
      </div>

      {p.posts.length ? (
        <div className="grid grid-cols-2 gap-2">
          {p.posts.map((m) => (
            <a key={m.id} href={`/p/${m.id}`}>
              <img src={mediaUrl(m.path)} alt="" className="w-full object-cover rounded-[14px] bg-[#EFEFEA]" style={{ aspectRatio: '3 / 4' }} />
            </a>
          ))}
        </div>
      ) : (
        <p className="text-center text-[#6E6E73] py-12">No posts yet.</p>
      )}
      <OpenScript url={open} />
    </Shell>
  );
}
