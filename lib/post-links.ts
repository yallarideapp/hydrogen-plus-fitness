// Instagram posts the club has deleted since they were collected (each address checked on 29 December 2026). Their photos
// and "source" links are not shown any more; the records stay in instagram-posts.json in case the club brings one back.
import removed from './removed-posts.json';

const gone = new Set<string>(removed);
export const isRemovedPost = (code: string) => gone.has(code);
const codeOf = (url: string) => /instagram\.com\/(?:[\w.]+\/)?(?:p|reel)\/([\w-]+)/.exec(url)?.[1] ?? '';
/** The link, or '' when it leads to a deleted post. */
export const liveSource = (url?: string) => (url && !gone.has(codeOf(url)) ? url : '');
