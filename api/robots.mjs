export default async function handler(req, res) {
  let sitemap = 'https://ordacy.vercel.app/sitemap.xml'
  try {
    const response = await fetch(`https://${req.headers.host}/api/content`)
    if (response.ok) {
      const { site } = await response.json()
      if (site.useCustomDomain && site.customDomain) sitemap = `https://${site.customDomain}/sitemap.xml`
    }
  } catch {}
  res.setHeader('Content-Type', 'text/plain; charset=utf-8')
  res.end(`User-agent: *\nAllow: /\nDisallow: /admin\nSitemap: ${sitemap}\n`)
}
