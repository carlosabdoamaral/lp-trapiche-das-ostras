// Valida content/site*.json (um arquivo por idioma de LINGUE, todos obrigatórios) e design/tokens.json
// contra os schemas (Ajv estrito) e as regras que o schema não expressa (arquitetura, seção 17):
// fatos iguais entre idiomas, tradução das citações só em es/en, citações referenciadas, janelas
// de data, variantes de foto em public/, dias sem repetição, sem travessão e sem lorem ipsum.
import { existsSync, readFileSync } from 'node:fs'
import Ajv from 'ajv'
import { LINGUE, LINGUA_PREDEFINITA } from '../src/config/lingue.ts'

type Obj = Record<string, unknown>
interface Janela {
  exibirDe?: string
  exibirAte?: string
}

const read = (p: string) => JSON.parse(readFileSync(p, 'utf8'))
// Modo estrito (D14) para os dois schemas: schema mal escrito também falha.
const ajv = new Ajv({ allErrors: true, strict: true })
let ok = true
const erro = (msg: string) => {
  ok = false
  console.error(msg)
}

const arquivos = LINGUE.map((l) => ({ lingua: l.codice, caminho: `content/${l.file}` }))
for (const a of arquivos.filter((x) => !existsSync(x.caminho)))
  erro(`${a.caminho} não existe. Todo idioma de src/config/lingue.ts precisa do próprio arquivo.`)
const presentes = arquivos.filter((a) => existsSync(a.caminho))

// 0. Schema
const pares: [string, string][] = [
  ...presentes.map((a): [string, string] => [a.caminho, 'schemas/site.schema.json']),
  ['design/tokens.json', 'schemas/tokens.schema.json'],
]
for (const [data, schema] of pares) {
  let validate
  try {
    validate = ajv.compile(read(schema))
  } catch (e) {
    erro(`${schema} não compila em modo estrito: ${(e as Error).message}`)
    continue
  }
  if (!validate(read(data))) {
    erro(`${data} inválido:`)
    for (const e of validate.errors ?? []) console.error(`  ${e.instancePath || '/'} ${e.message}`)
  }
}

/**
 * Valor de um caminho com listas: 'horarios[].diasSemana' devolve a lista de diasSemana
 * de cada item (o tamanho da lista também é comparado).
 */
function extrair(obj: unknown, caminho: string): unknown {
  if (!caminho) return obj ?? null
  const [cabeca, ...resto] = caminho.split('.')
  const lista = cabeca.endsWith('[]')
  const chave = lista ? cabeca.slice(0, -2) : cabeca
  const v = obj && typeof obj === 'object' ? (obj as Obj)[chave] : undefined
  if (!lista) return extrair(v, resto.join('.'))
  if (!Array.isArray(v)) return v ?? null
  return v.map((item) => extrair(item, resto.join('.')))
}

// 1. Fatos iguais em todos os idiomas.
const CAMPOS_IGUAIS = [
  'empresa.nome',
  'empresa.fundacao',
  'schemaType',
  'contato.whatsapp',
  'contato.telefone',
  'contato.instagram',
  'localizacao',
  'horarios[].diasSemana',
  'horarios[].abre',
  'horarios[].fechado',
  'horariosEspeciais[].inicio',
  'horariosEspeciais[].fim',
  'horariosEspeciais[].abre',
  'horariosEspeciais[].fecha',
  'faixa[].tema',
  'faixa[].exibirDe',
  'faixa[].exibirAte',
  'hero.foto.src',
  'hero.foto.largura',
  'hero.foto.altura',
  'servimos.grupos[].id',
  'servimos.grupos[].citacaoId',
  'servimos.grupos[].itens[].destaque',
  'servimos.grupos[].fotos[].src',
  'servimos.grupos[].fotos[].largura',
  'servimos.grupos[].fotos[].altura',
  'avaliacoes.notas',
  'eventos.exibirAte',
  'faq[].id',
  'faq[].exibirDe',
  'faq[].exibirAte',
  'faq[].acao.cta',
  'seo.imagemOg',
  'privacidade.atualizadoEm',
]

const semTraducao = (site: Obj) =>
  (((site.avaliacoes as Obj | undefined)?.citacoes as Obj[] | undefined) ?? []).map((c) => {
    const copia = { ...c }
    delete copia.traducao
    return copia
  })

const conteudos = presentes.map((a) => ({ ...a, site: read(a.caminho) as Obj }))
if (conteudos.length > 1) {
  const [ref, ...outros] = conteudos
  for (const c of outros) {
    for (const campo of CAMPOS_IGUAIS) {
      const a = JSON.stringify(extrair(ref.site, campo))
      const b = JSON.stringify(extrair(c.site, campo))
      if (a !== b)
        erro(`${campo} difere entre ${ref.caminho} (${a}) e ${c.caminho} (${b}). Fatos são iguais.`)
    }
    if (JSON.stringify(semTraducao(ref.site)) !== JSON.stringify(semTraducao(c.site)))
      erro(`avaliacoes.citacoes (sem traducao) difere entre ${ref.caminho} e ${c.caminho}.`)
  }
}

const sobrepoe = (a: Janela, b: Janela) =>
  (a.exibirDe ?? '') <= (b.exibirAte ?? '9999-99-99') &&
  (b.exibirDe ?? '') <= (a.exibirAte ?? '9999-99-99')

for (const { lingua, caminho, site } of conteudos) {
  const raw = readFileSync(caminho, 'utf8')
  // 7. Regras invioláveis de texto.
  if (raw.includes('—')) erro(`${caminho} contém travessão. Regra inviolável.`)
  if (/lorem ipsum/i.test(raw)) erro(`${caminho} contém lorem ipsum.`)

  const avaliacoes = (site.avaliacoes as Obj | undefined) ?? {}
  const citacoes = (avaliacoes.citacoes as Obj[] | undefined) ?? []

  // 2. traducao proibida no idioma principal e obrigatória nos demais.
  for (const c of citacoes) {
    const tem = typeof c.traducao === 'string' && c.traducao.trim() !== ''
    if (lingua === LINGUA_PREDEFINITA && 'traducao' in c)
      erro(`${caminho}: citação ${c.id} não pode ter traducao no idioma principal.`)
    if (lingua !== LINGUA_PREDEFINITA && !tem)
      erro(`${caminho}: citação ${c.id} precisa de traducao (tradução livre marcada, D18).`)
  }

  // 3. citacaoId existe; ids de citação únicos.
  const ids = citacoes.map((c) => String(c.id))
  for (const id of new Set(ids.filter((id, i) => ids.indexOf(id) !== i)))
    erro(`${caminho}: id de citação repetido: ${id}.`)
  const grupos = (((site.servimos as Obj | undefined)?.grupos as Obj[] | undefined) ?? []) as Obj[]
  for (const g of grupos)
    if (g.citacaoId && !ids.includes(String(g.citacaoId)))
      erro(`${caminho}: servimos.grupos[${g.id}].citacaoId "${g.citacaoId}" não existe.`)

  // 4. Janelas: exibirDe <= exibirAte; faixa sem sobreposição; FAQ de mesmo id sem sobreposição.
  const faixa = (site.faixa as Janela[] | undefined) ?? []
  const faq = (site.faq as (Janela & { id: string })[] | undefined) ?? []
  for (const [nome, j] of [
    ...faixa.map((f, i): [string, Janela] => [`faixa[${i}]`, f]),
    ...faq.map((f, i): [string, Janela] => [`faq[${i}] (${f.id})`, f]),
  ])
    if (j.exibirDe && j.exibirAte && j.exibirDe > j.exibirAte)
      erro(`${caminho}: ${nome} com exibirDe depois de exibirAte.`)
  faixa.forEach((a, i) =>
    faixa.slice(i + 1).forEach((b, k) => {
      if (sobrepoe(a, b)) erro(`${caminho}: faixa[${i}] e faixa[${i + k + 1}] se sobrepõem.`)
    }),
  )
  faq.forEach((a, i) =>
    faq.slice(i + 1).forEach((b) => {
      if (a.id === b.id && sobrepoe(a, b))
        erro(`${caminho}: itens de FAQ com id "${a.id}" têm janelas que se sobrepõem.`)
    }),
  )

  // 5. Fotos: o src e as três variantes de D21 existem em public/.
  const fotos = [
    ((site.hero as Obj | undefined)?.foto as Obj | undefined)?.src,
    ...grupos.flatMap((g) => ((g.fotos as Obj[] | undefined) ?? []).map((f) => f.src)),
  ].filter((s): s is string => typeof s === 'string')
  for (const src of fotos) {
    const m = /^(img\/.+)-(\d+)\.(webp|avif|jpg|png)$/.exec(src)
    if (!m) {
      erro(`${caminho}: foto ${src} fora da convenção img/<cena>-<largura>.webp (D21).`)
      continue
    }
    const [, base, largura] = m
    for (const v of [src, `${base}-${largura}.avif`, `${base}-480.webp`, `${base}-480.avif`, `${base}-800.webp`, `${base}-800.avif`])
      if (!existsSync(`public/${v}`)) erro(`${caminho}: falta public/${v} (variante de ${src}).`)
  }
  const og = (site.seo as Obj | undefined)?.imagemOg
  if (typeof og === 'string' && !existsSync(`public/${og}`))
    erro(`${caminho}: seo.imagemOg public/${og} não existe.`)

  // 6. diasSemana não se repete entre itens de horarios.
  const dias = ((site.horarios as { diasSemana?: number[] }[] | undefined) ?? []).flatMap(
    (h) => h.diasSemana ?? [],
  )
  for (const d of new Set(dias.filter((d, i) => dias.indexOf(d) !== i)))
    erro(`${caminho}: dia ${d} aparece em mais de um item de horarios.`)
}

if (!ok) process.exit(1)
console.log(
  `Conteúdo válido (${presentes.map((a) => a.caminho).join(', ')}), fatos iguais entre idiomas.`,
)
