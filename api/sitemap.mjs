export default async function handler(req, res) {
  try {
    const response = await fetch(`https://${req.headers.host}/api/content`)
    if (!response.ok) throw new Error('content unavailable')
    const { site, seo, team } = await response.json()
    const origin = site.useCustomDomain && site.customDomain
      ? `https://${site.customDomain}`
      : site.siteUrl
    const paths = [
      ...Object.values(seo).filter((page) => page.path !== '*' && !page.noindex).map((page) => page.path),
      ...team.map((member) => `/team/${member.slug}`),
    ]
    const urls = [...new Set(paths)].map((path) => `<url><loc>${new URL(path, origin).href}</loc></url>`).join('')
    res.setHeader('Content-Type', 'application/xml; charset=utf-8')
    res.setHeader('Cache-Control', 'public, s-maxage=300, stale-while-revalidate=3600')
    res.end(`<?xml version="1.0" encoding="UTF-8"?><urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">${urls}</urlset>`)
  } catch {
    res.statusCode = 503
    res.end('Sitemap temporarily unavailable')
  }
}
