// Gera public/robots.txt e, fora da demonstração, public/llms.txt a partir de content/site.json
// (idioma principal, pt-BR), site.config.ts e LINGUE. Texto em português. Só fatos que estão no
// conteúdo (sem CEP, preço, formas de pagamento ou e-mail). Estado por data: DATA_BUILD (D15),
// igual ao HTML pré-renderizado. Usa os mesmos módulos de src/ que a página.
import { readFileSync, rmSync, writeFileSync } from 'node:fs'
import config from '../site.config.ts'
import { LINGUE, PAGINA_PRIVACIDADE, percorsoIn } from '../src/config/lingue.ts'
import { enderecoCompleto } from '../src/services/endereco.ts'
import { formatarNota, formatarNumero, linhasHorario } from '../src/services/etichette.ts'
import {
  faqVisiveis,
  festasVisiveis,
  formatarDataLonga,
  textosTemporada,
} from '../src/services/orari.ts'
import { baseUrl, hojeDoBuild } from '../src/services/seo.ts'
import type { SiteContent } from '../src/types/content.ts'

const LANG = 'pt-BR'
const base = baseUrl()

// robots.txt. Em demonstração (noindex) o rastreio continua liberado para o robô ler o meta
// noindex, mas sem sitemap. Em produção aponta o sitemap.
const sitemapLine = config.noindex ? '' : `\nSitemap: ${base}/sitemap.xml\n`
writeFileSync('public/robots.txt', `User-agent: *\nAllow: /\n${sitemapLine}`)
console.log('robots.txt gerado')

// Demonstração: sem llms.txt (a prévia não deve ser resumida por IA). Remove um arquivo antigo
// para ele não ser copiado de public/ para dist/.
if (config.noindex) {
  rmSync('public/llms.txt', { force: true })
  console.log('llms.txt não gerado (noindex)')
  process.exit(0)
}

const s = JSON.parse(readFileSync('content/site.json', 'utf8')) as SiteContent
const hoje = hojeDoBuild()
const c = s.contato
const out: string[] = []
const fim = (t: string) => (/[.!?]$/.test(t) ? t : `${t}.`)

out.push(`# ${s.empresa.nome}`, '', `> ${s.empresa.descricao}`, '')

out.push('## Endereço', enderecoCompleto(s.localizacao), `Mapa: ${s.localizacao.mapsUrl}`, '')

out.push('## Horário')
// Mesmas linhas do rodapé. Com temporada vigente, o regular recebe o rótulo dela ("Fora da temporada").
const temporada = textosTemporada(s, hoje, LANG)
const prefixo = temporada ? `${temporada.rotuloRegular}: ` : ''
for (const linha of linhasHorario(s, LANG)) out.push(`- ${prefixo}${linha}`)
if (temporada) out.push(`- ${temporada.rotulo}: ${temporada.texto}`)
out.push('Para feriados e datas especiais, pergunte no WhatsApp.', '')

out.push('## Contato')
out.push(`- WhatsApp: https://wa.me/${c.whatsapp}`)
out.push(`- Telefone: ${c.telefone}`)
out.push(`- Instagram: ${c.instagram}`)
out.push('')

out.push(`## ${s.servimos.titulo}`, s.servimos.intro)
for (const g of s.servimos.grupos) {
  out.push(`### ${g.titulo}`)
  if (g.texto) out.push(g.texto)
  for (const i of g.itens ?? []) out.push(`- ${i.nome}: ${i.descricao}`)
  if (g.tambem) out.push(g.tambem)
}
out.push('')

if (c.mensagensWhatsapp.whatsapp_entrega) {
  out.push(`## ${s.entrega.titulo}`)
  for (const linha of s.entrega.linhas) out.push(`- ${linha}`)
  out.push('')
}

if (s.eventos && festasVisiveis(s, hoje)) {
  out.push(`## ${s.eventos.titulo}`, s.eventos.convite)
  for (const t of s.eventos.tipos) out.push(`- ${t}`)
  out.push(s.eventos.microtexto, '')
}

if (s.avaliacoes.notas.length) {
  out.push('## Avaliações em outros sites')
  for (const n of s.avaliacoes.notas) {
    out.push(
      `- ${n.plataforma}: nota ${formatarNota(n.nota, LANG)} em ${formatarNumero(n.total, LANG)} avaliações (consultado em ${formatarDataLonga(n.dataConsulta, LANG)}): ${n.url}`,
    )
  }
  out.push('')
}

const faq = faqVisiveis(s, hoje)
if (faq.length) {
  out.push('## Perguntas frequentes')
  for (const f of faq) out.push(`- ${f.pergunta} ${fim(f.resposta)}`)
  out.push('')
}

out.push('## Idiomas')
for (const lg of LINGUE) out.push(`- ${lg.nomeNativo}: ${base}${percorsoIn('/', lg.codice)}`)

out.push(
  '',
  '## Links',
  `- Site: ${base}/`,
  `- Privacidade: ${base}${percorsoIn(PAGINA_PRIVACIDADE, 'pt')}`,
  '',
)

writeFileSync('public/llms.txt', out.join('\n'))
console.log('llms.txt gerado')
