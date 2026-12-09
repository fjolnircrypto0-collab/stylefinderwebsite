/* eslint-disable @next/next/no-img-element */
// A shared post: stylefindr.app/p/<post id>. Photos, caption, who posted it,
// the shop links found for it, and "Open in app".
import type { Metadata } from 'next';
import { APP_STORE, fmtCount, getSharePost, mediaUrl } from '@/lib/social';
import { Avatar, NotFound, OpenScript, Shell } from '@/lib/share-ui';

type Props = { params: Promise<{ id: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const post = await getSharePost((await params).id);
  if (!post) return { title: 'StyleFinder', robots: { index: false } };
  const title = `@${post.author.username} on StyleFinder`;
  const description = post.caption?.slice(0, 160) || 'An outfit on StyleFinder. Tap to shop the look.';
  const img = post.media[0] ? mediaUrl(post.media[0].path) : undefined;
  return {
    title, description,
    openGraph: { title, description, type: 'article', images: img ? [{ url: img }] : undefined },
    twitter: { card: 'summary_large_image', title, description, images: img ? [img] : undefined },
  };
}

export default async function PostPage({ params }: Props) {
  const { id } = await params;
  const post = await getSharePost(id);
  if (!post) return <NotFound what="post" />;
  const open = `stylefinder://social/post/${post.id}`;
  const items = (post.items ?? []).filter((i) => i.results?.length).slice(0, 6);

  return (
    <Shell open={open}>
      <a href={`/u/${post.author.username}`} className="flex items-center gap-3 py-4">
        <Avatar path={post.author.avatar_path} name={post.author.username} />
        <span className="min-w-0">
          <span className="block font-bold leading-tight">{post.author.name || post.author.username}</span>
          <span className="block text-sm text-[#6E6E73] leading-tight">@{post.author.username}</span>
        </span>
      </a>

      <div className="flex gap-2 overflow-x-auto snap-x snap-mandatory rounded-[20px]">
        {post.media.map((m) => (
          <img key={m.path} src={mediaUrl(m.path)} alt={post.caption ?? 'Outfit'}
            className="w-full flex-none snap-center object-cover rounded-[20px] bg-[#EFEFEA]"
            style={{ aspectRatio: m.width && m.height ? `${m.width} / ${m.height}` : '3 / 4' }} />
        ))}
      </div>
      {post.media.length > 1 && <p className="text-center text-xs text-[#6E6E73] mt-2">{post.media.length} photos · swipe</p>}

      <p className="text-sm text-[#6E6E73] mt-3">{fmtCount(post.likes)} likes · {fmtCount(post.comments)} comments</p>
      {post.caption && <p className="mt-2 whitespace-pre-wrap leading-relaxed">{post.caption}</p>}

      <a href={open} data-open className="mt-6 flex items-center justify-center h-14 rounded-full bg-[#1C1C1E] text-white font-bold text-[17px]">
        Shop the look in the app
      </a>

      {items.length > 0 && (
        <section className="mt-8">
          <h2 className="text-lg font-bold mb-3">Shop the look</h2>
          <div className="grid gap-5">
            {items.map((it) => (
              <div key={it.label}>
                <p className="text-sm font-bold text-[#6E6E73] mb-2 capitalize">{it.label}</p>
                <div className="flex gap-3 overflow-x-auto pb-1">
                  {it.results.slice(0, 8).map((r) => (
                    <a key={r.link} href={r.link} target="_blank" rel="noopener sponsored" className="flex-none w-32">
                      <img src={r.thumbnail} alt={r.title} className="w-32 h-40 object-cover rounded-[14px] bg-[#EFEFEA]" />
                      <span className="block text-[13px] font-bold mt-1.5 truncate">{r.source}</span>
                      <span className="block text-[12px] text-[#6E6E73] truncate">{r.title}</span>
                      <span className="block text-[13px] font-bold">{r.price}</span>
                    </a>
                  ))}
                </div>
              </div>
            ))}
          </div>
          <p className="text-[11px] text-[#6E6E73] mt-4">We may earn a commission when you buy through these links.</p>
        </section>
      )}

      <p className="text-center text-sm text-[#6E6E73] mt-10">
        Find any outfit from a photo. <a href={APP_STORE} className="font-bold text-[#1C1C1E]">Get StyleFinder</a>
      </p>
      <OpenScript url={open} />
    </Shell>
  );
}
