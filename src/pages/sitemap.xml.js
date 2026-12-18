import { posts } from '../data/posts.js';

export function GET({ site }) {
	const base = site ?? new URL('https://ali.moeeny.com');
	const paths = [
		{ path: '/' },
		{ path: '/photos' },
		{ path: '/posts' },
		{ path: '/movies' },
		...posts.map((p) => ({ path: `/posts/${p.slug}`, lastmod: p.date })),
	];
	const body =
		'<?xml version="1.0" encoding="UTF-8"?>\n' +
		'<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n' +
		paths
			.map(
				({ path, lastmod }) =>
					`  <url><loc>${new URL(path, base).href}</loc>${lastmod ? `<lastmod>${lastmod}</lastmod>` : ''}</url>`,
			)
			.join('\n') +
		'\n</urlset>\n';
	return new Response(body, { headers: { 'Content-Type': 'application/xml' } });
}
