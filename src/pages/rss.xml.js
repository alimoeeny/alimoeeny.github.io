import { posts } from '../data/posts.js';

const esc = (s) =>
	String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

export function GET({ site }) {
	const base = site ?? new URL('https://ali.moeeny.com');
	const items = posts
		.map((p) => {
			const link = new URL(`/posts/${p.slug}`, base).href;
			return `    <item>
      <title>${esc(p.title)}</title>
      <link>${link}</link>
      <guid>${link}</guid>
      <pubDate>${new Date(p.date).toUTCString()}</pubDate>
      <description>${esc(p.excerpt)}</description>
    </item>`;
		})
		.join('\n');
	const body = `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0">
  <channel>
    <title>Ali Moeeny MD PhD - Posts</title>
    <link>${base.href}</link>
    <description>Posts by Ali Moeeny MD PhD</description>
${items}
  </channel>
</rss>
`;
	return new Response(body, { headers: { 'Content-Type': 'application/rss+xml' } });
}
