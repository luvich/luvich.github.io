import type { ImageMetadata } from 'astro';
import { getImage } from 'astro:assets';
import { url } from './url-utils';

const covers = import.meta.glob<ImageMetadata>('../content/posts/**/*.{png,jpg,jpeg,webp,avif,gif}', { import: 'default' });
export const defaultSocialCover = url('/garden-art/lens-sculpture.webp');

export async function socialCover(image: string | undefined, entryId: string): Promise<string> {
  if (!image) return defaultSocialCover;
  if (image.startsWith('/') && !image.startsWith('//')) return url(image);
  if (/^https?:\/\//i.test(image)) return image;
  const folder = entryId.slice(0, entryId.lastIndexOf('/') + 1);
  const resolved = new URL(image, `https://local.invalid/content/posts/${folder}`);
  if (resolved.origin !== 'https://local.invalid' || !resolved.pathname.startsWith('/content/posts/')) return defaultSocialCover;
  const loader = covers[`..${decodeURIComponent(resolved.pathname)}`];
  if (!loader) return defaultSocialCover;
  const source = await loader();
  return (await getImage({ src: source, width: Math.min(1200, source.width), format: 'jpeg' })).src;
}
