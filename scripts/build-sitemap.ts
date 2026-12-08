// Gera dist/sitemap.xml após o build estático: uma <url> por rota e idioma,
// cada uma com xhtml:link alternate para todos os idiomas (htmlLang) e x-default (raiz, pt-BR).
// Em demonstração (noindex) não há sitemap: robots.txt também não o aponta.
import { rmSync, writeFileSync } from 'node:fs'
import config from '../site.config.ts'
import { LINGUE, LINGUA_PREDEFINITA, PAGINE, percorsoIn } from '../src/config/lingue.ts'
import { baseUrl, hojeDoBuild } from '../src/services/seo.ts'

if (config.noindex) {
  rmSync('dist/sitemap.xml', { force: true })
  console.log('sitemap.xml não gerado (noindex)')
  process.exit(0)
}

const base = baseUrl()
const lastmod = hojeDoBuild()
const abs = (p: string) => `${base}${p}`

const urls = PAGINE.flatMap((pagina) => {
  const alternates = [
    ...LINGUE.map(
      (l) =>
        `    <xhtml:link rel="alternate" hreflang="${l.htmlLang}" href="${abs(percorsoIn(pagina, l.codice))}"/>`,
    ),
    `    <xhtml:link rel="alternate" hreflang="x-default" href="${abs(percorsoIn(pagina, LINGUA_PREDEFINITA))}"/>`,
  ].join('\n')
  return LINGUE.map(
    (l) =>
      `  <url>\n    <loc>${abs(percorsoIn(pagina, l.codice))}</loc>\n    <lastmod>${lastmod}</lastmod>\n${alternates}\n  </url>`,
  )
}).join('\n')

writeFileSync(
  'dist/sitemap.xml',
  `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">\n${urls}\n</urlset>\n`,
)
console.log('sitemap.xml gerado')
