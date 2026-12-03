import { readFile } from 'node:fs/promises'
import { join } from 'node:path'

const escapeHtml = (value) => String(value).replace(/[&<>"']/g, (char) => ({
  '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;',
}[char]))

export default async function handler(req, res) {
  try {
    const contentResponse = await fetch(`https://${req.headers.host}/api/content`)
    if (!contentResponse.ok) throw new Error('content unavailable')
    const content = await contentResponse.json()
    const path = `/${String(req.query.path ?? '').replace(/^\/+/, '')}`
    if (path === '/admin' || path.startsWith('/admin/')) {
      res.setHeader('Content-Type', 'text/html; charset=utf-8')
      res.end(await readFile(join(process.cwd(), 'dist/index.html'), 'utf8'))
      return
    }
    const host = req.headers.host?.split(':')[0]
    if (content.site.useCustomDomain && content.site.customDomain && host === new URL(content.site.siteUrl).hostname) {
      res.statusCode = 308
      res.setHeader('Location', `https://${content.site.customDomain}${req.url}`)
      res.end()
      return
    }

    const member = path.startsWith('/team/')
      ? content.team.find((entry) => path === `/team/${entry.slug}`)
      : null
    const page = Object.values(content.seo).find((entry) => entry.path === path)
    if ((!page || page.path === '*') && !member) {
      res.statusCode = 404
      res.setHeader('Content-Type', 'text/html; charset=utf-8')
      res.end('<!doctype html><title>Page not found | Ordacy</title><meta name="robots" content="noindex"><h1>Page not found</h1>')
      return
    }

    const origin = content.site.useCustomDomain && content.site.customDomain
      ? `https://${content.site.customDomain}`
      : content.site.siteUrl
    const meta = member
      ? { title: `${member.name} — ${member.role} | Ordacy`, description: member.headline, image: member.avatar?.src }
      : { title: page.title, description: page.description, image: page.ogImage }
    const canonical = new URL(path, origin).href
    const image = meta.image ? new URL(meta.image, origin).href : new URL('/images/ordacy-home-hero.png', origin).href
    const jsonLd = member
      ? { '@context': 'https://schema.org', '@type': 'Person', name: member.name, jobTitle: member.role, description: member.headline, url: canonical, image }
      : { '@context': 'https://schema.org', '@type': 'WebSite', name: content.site.name, url: origin, description: content.site.description, publisher: { '@type': 'Person', name: 'Orlando Dela Cruz' } }
    let html = await readFile(join(process.cwd(), 'dist/index.html'), 'utf8')
    html = html
      .replace(/\s*<meta\s+name="description"[\s\S]*?>/i, '')
      .replace(/\s*<link\s+rel="canonical"[^>]*>/i, '')
      .replace(/\s*<meta\s+property="og:[^"]+"[^>]*>/gi, '')
      .replace(/\s*<meta\s+name="twitter:card"[^>]*>/i, '')
    html = html.replace(/<title>.*?<\/title>/, `<title>${escapeHtml(meta.title)}</title>`)
    html = html.replace('</head>', `<meta name="description" content="${escapeHtml(meta.description)}">${page?.noindex ? '<meta name="robots" content="noindex">' : ''}<link rel="canonical" href="${escapeHtml(canonical)}"><meta property="og:title" content="${escapeHtml(meta.title)}"><meta property="og:description" content="${escapeHtml(meta.description)}"><meta property="og:url" content="${escapeHtml(canonical)}"><meta property="og:image" content="${escapeHtml(image)}"><meta name="twitter:card" content="summary_large_image"><script type="application/ld+json">${JSON.stringify(jsonLd)}</script></head>`)
    res.setHeader('Content-Type', 'text/html; charset=utf-8')
    res.setHeader('Cache-Control', 'public, s-maxage=300, stale-while-revalidate=3600')
    res.end(html)
  } catch (error) {
    console.error('SEO page handler failed', error)
    res.statusCode = 503
    res.end('Site temporarily unavailable')
  }
}
