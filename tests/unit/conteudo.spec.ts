// @vitest-environment node
// Conteúdo real (content/site*.json) em todos os idiomas de LINGUE: as regras do validate
// (arquitetura 17) conferidas de forma independente, mais as restrições da ux.
import { describe, expect, it } from 'vitest'
import { existsSync, readFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { spawnSync } from 'node:child_process'
import Ajv from 'ajv'
import { LINGUE } from '../../src/config/lingue'
import type { SiteContent } from '../../src/types/content'
import { DATAS_TABELA_15, RAIZ, lerJson, naJanelaLocal } from '../support/dados'

type Obj = Record<string, unknown>
const arquivos = LINGUE.map((l) => ({ ...l, caminho: `content/${l.file}` }))
const presentes = arquivos.filter((a) => existsSync(resolve(RAIZ, a.caminho)))
const site = (a: (typeof arquivos)[number]) => lerJson<SiteContent>(a.caminho)
const pt = arquivos.find((a) => a.codice === 'pt')!
const outros = arquivos.filter((a) => a.codice !== 'pt')
const schema = lerJson<{
  properties: { etichette: { properties: Record<string, { description?: string }> } }
}>('schemas/site.schema.json')

/** Valor por caminho com "[]" para listas (mantém o tamanho da lista na comparação). */
function extrair(o: unknown, partes: string[]): unknown {
  if (!partes.length) return o
  const [p, ...resto] = partes
  const lista = p.endsWith('[]')
  const k = lista ? p.slice(0, -2) : p
  const v = o && typeof o === 'object' ? (o as Obj)[k] : undefined
  if (lista) return Array.isArray(v) ? v.map((x) => extrair(x, resto)) : (v ?? null)
  return extrair(v, resto)
}

// Arquitetura 17.1. "localizacao.*" = objeto inteiro; citações comparadas sem `traducao`.
const FATOS_IGUAIS = [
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

/** Oráculo independente de D17 para horas e datas curtas. */
const hora = (hhmm: string, lang: string) => {
  if (lang !== 'pt-BR') return hhmm
  const [h, m] = hhmm.split(':')
  return m === '00' ? `${h}h` : `${h}h${m}`
}
const MESES_EN = [
  'Jan',
  'Feb',
  'Mar',
  'Apr',
  'May',
  'Jun',
  'Jul',
  'Aug',
  'Sep',
  'Oct',
  'Nov',
  'Dec',
]
const dataCurta = (d: string, lang: string) => {
  const [, m, dia] = d.split('-')
  return lang === 'en' ? `${MESES_EN[Number(m) - 1]} ${Number(dia)}` : `${dia}/${m}`
}
const diaSeguinte = (d: string) => {
  const [a, m, dia] = d.split('-').map(Number)
  return new Date(Date.UTC(a, m - 1, dia + 1)).toISOString().slice(0, 10)
}
function preencher(texto: string, s: SiteContent, lang: string) {
  const t = s.horariosEspeciais?.[0]
  if (!t) return texto
  const v: Record<string, string> = {
    inicio: dataCurta(t.inicio, lang),
    fim: dataCurta(t.fim, lang),
    depois: dataCurta(diaSeguinte(t.fim), lang),
    abre: hora(t.abre, lang),
    fecha: hora(t.fecha, lang),
  }
  return texto.replace(/\{(\w+)\}/g, (_, k: string) => v[k] ?? '')
}
const marcadores = (t = '') => [...new Set(t.match(/\{\w+\}/g) ?? [])].sort()

describe('arquivos de idioma', () => {
  it('todo idioma de LINGUE tem o próprio arquivo', () => {
    expect(presentes.map((a) => a.caminho)).toEqual(arquivos.map((a) => a.caminho))
  })

  for (const a of arquivos)
    it(`${a.caminho} passa no schema`, () => {
      const v = new Ajv({ allErrors: true }).compile(lerJson('schemas/site.schema.json'))
      const ok = v(site(a))
      const erros = (v.errors ?? [])
        .slice(0, 15)
        .map((e) => `${e.instancePath || '/'} ${e.message}`)
      expect({ arquivo: a.caminho, erros: ok ? [] : erros }).toEqual({
        arquivo: a.caminho,
        erros: [],
      })
    })

  for (const a of arquivos)
    it(`${a.caminho}: sem travessão, sem lorem ipsum, sem resíduo do cliente anterior`, () => {
      const raw = readFileSync(resolve(RAIZ, a.caminho), 'utf8')
      expect(raw).not.toContain('—')
      expect(raw).not.toMatch(/lorem ipsum/i)
      for (const r of [
        'Treatwell',
        'Europe/Rome',
        'it_IT',
        'en_GB',
        'Bio Care',
        'Milano',
        'per-lui',
        'laser',
      ])
        expect(raw.toLowerCase(), r).not.toContain(r.toLowerCase())
    })
})

describe('fatos idênticos entre idiomas (arquitetura 17.1)', () => {
  for (const o of outros)
    it(`${o.caminho} = ${pt.caminho}`, () => {
      const a = site(pt)
      const b = site(o)
      const diferentes = FATOS_IGUAIS.filter(
        (c) =>
          JSON.stringify(extrair(a, c.split('.'))) !== JSON.stringify(extrair(b, c.split('.'))),
      )
      const semTraducao = (s: SiteContent) =>
        (s.avaliacoes?.citacoes ?? []).map((c) => {
          const resto = { ...(c as unknown as Obj) }
          delete resto.traducao
          return resto
        })
      if (JSON.stringify(semTraducao(a)) !== JSON.stringify(semTraducao(b)))
        diferentes.push('avaliacoes.citacoes[] (sem traducao)')
      expect(diferentes).toEqual([])
    })
})

describe('regras do validate que o schema não expressa', () => {
  it('traducao proibida em pt e obrigatória em es e en', () => {
    for (const a of arquivos) {
      const cits = site(a).avaliacoes?.citacoes ?? []
      expect(cits.length, a.caminho).toBeGreaterThan(0)
      for (const c of cits) {
        if (a.codice === 'pt') expect(c.traducao, `${a.caminho} ${c.id}`).toBeUndefined()
        else expect(c.traducao?.trim(), `${a.caminho} ${c.id}`).toBeTruthy()
      }
    }
  })

  it('cada citacaoId existe e nenhum id de citação se repete', () => {
    for (const a of arquivos) {
      const s = site(a)
      const ids = s.avaliacoes.citacoes.map((c) => c.id)
      expect(new Set(ids).size, a.caminho).toBe(ids.length)
      for (const g of s.servimos.grupos)
        if (g.citacaoId) expect(ids, a.caminho).toContain(g.citacaoId)
    }
  })

  it('janelas válidas e sem sobreposição (faixa; FAQ de mesmo id)', () => {
    const sobrepoe = (x: { exibirDe?: string; exibirAte?: string }, y: typeof x) =>
      (x.exibirDe ?? '0000') <= (y.exibirAte ?? '9999') &&
      (y.exibirDe ?? '0000') <= (x.exibirAte ?? '9999')
    for (const a of arquivos) {
      const s = site(a)
      const janelas: { exibirDe?: string; exibirAte?: string }[] = [
        ...s.faixa,
        ...s.faq,
        ...(s.eventos ? [s.eventos] : []),
      ]
      for (const j of janelas)
        if (j.exibirDe && j.exibirAte) expect(j.exibirDe <= j.exibirAte, a.caminho).toBe(true)
      for (let i = 0; i < s.faixa.length; i++)
        for (let k = i + 1; k < s.faixa.length; k++)
          expect(sobrepoe(s.faixa[i], s.faixa[k]), `${a.caminho} faixa ${i}/${k}`).toBe(false)
      for (let i = 0; i < s.faq.length; i++)
        for (let k = i + 1; k < s.faq.length; k++)
          if (s.faq[i].id === s.faq[k].id)
            expect(sobrepoe(s.faq[i], s.faq[k]), `${a.caminho} faq ${s.faq[i].id}`).toBe(false)
    }
  })

  it('diasSemana não se repete entre itens de horarios', () => {
    for (const a of arquivos) {
      const dias = site(a).horarios.flatMap((h) => h.diasSemana)
      expect(new Set(dias).size, a.caminho).toBe(dias.length)
    }
  })

  it('toda foto existe em public/ com as variantes de D21', () => {
    for (const a of arquivos) {
      const s = site(a)
      const fotos = [s.hero.foto, ...s.servimos.grupos.flatMap((g) => g.fotos ?? [])]
      for (const f of fotos) {
        const m = /^img\/(.+)-(\d+)\.webp$/.exec(f.src)
        expect(m, f.src).not.toBeNull()
        const [, cena, larg] = m!
        expect(Number(larg), f.src).toBe(f.largura)
        for (const v of [
          `${cena}-${larg}.webp`,
          `${cena}-${larg}.avif`,
          `${cena}-240.webp`,
          `${cena}-240.avif`,
        ])
          expect(existsSync(resolve(RAIZ, 'public/img', v)), `public/img/${v}`).toBe(true)
      }
      if (s.seo.imagemOg)
        expect(existsSync(resolve(RAIZ, 'public', s.seo.imagemOg.replace(/^\//, '')))).toBe(true)
    }
  })

  it('scripts/validate-content.ts termina com código 0', () => {
    const r = spawnSync(
      process.execPath,
      ['node_modules/tsx/dist/cli.mjs', 'scripts/validate-content.ts'],
      {
        cwd: RAIZ,
        encoding: 'utf8',
      },
    )
    expect({
      status: r.status,
      saida: r.status === 0 ? '' : `${r.stdout}${r.stderr}`.slice(0, 2000),
    }).toEqual({
      status: 0,
      saida: '',
    })
  }, 60_000)
})

describe('restrições de texto (ux e arquitetura 11)', () => {
  it('horarioCurto do hero e do CTA final contém a hora de abertura no formato do idioma', () => {
    for (const a of arquivos) {
      const s = site(a)
      const abre = s.horarios.find((h) => 'abre' in h && h.abre)!.abre as string
      const esperado = hora(abre, a.htmlLang)
      expect(s.hero.horarioCurto, `${a.caminho} hero`).toContain(esperado)
      expect(s.ctaFinal.horarioCurto, `${a.caminho} ctaFinal`).toContain(esperado)
    }
  })

  it('nenhum rótulo vazio; placeholders de cada rótulo iguais aos do schema', () => {
    const props = schema.properties.etichette.properties
    for (const a of arquivos) {
      const e = site(a).etichette as Record<string, string>
      const problemas: string[] = []
      for (const [k, def] of Object.entries(props)) {
        if (!e[k]?.trim()) problemas.push(`${k} vazio`)
        else if (JSON.stringify(marcadores(e[k])) !== JSON.stringify(marcadores(def.description)))
          problemas.push(
            `${k}: ${marcadores(e[k]).join(',')} esperado ${marcadores(def.description).join(',')}`,
          )
      }
      expect({ arquivo: a.caminho, problemas }).toEqual({ arquivo: a.caminho, problemas: [] })
    }
  })

  it('textos sazonais só com placeholders de D16; faixa preenchida até 90 caracteres', () => {
    const permitidos = ['{abre}', '{depois}', '{fecha}', '{fim}', '{inicio}']
    for (const a of arquivos) {
      const s = site(a)
      const t = s.horariosEspeciais?.[0]
      const sazonais = [
        ...s.faixa.map((f) => f.texto),
        ...(t ? [t.textoAntes, t.textoDurante, t.rotuloRegular] : []),
        ...(s.eventos ? [s.eventos.horarioAntes, s.eventos.horarioDurante] : []),
      ]
      for (const x of sazonais)
        for (const mk of marcadores(x)) expect(permitidos, `${a.caminho}: ${x}`).toContain(mk)
      for (const f of s.faixa) {
        const cheio = preencher(f.texto, s, a.htmlLang)
        expect(cheio.length, `${a.caminho}: ${cheio}`).toBeLessThanOrEqual(90)
      }
    }
  })

  it('FAQ sem placeholder e no máximo 6 perguntas visíveis em cada data da tabela 15', () => {
    for (const a of arquivos) {
      const s = site(a)
      for (const f of s.faq) {
        expect(marcadores(f.pergunta), `${a.caminho} ${f.id}`).toEqual([])
        expect(marcadores(f.resposta), `${a.caminho} ${f.id}`).toEqual([])
      }
      for (const { hoje } of DATAS_TABELA_15) {
        const vis = s.faq.filter((f) => naJanelaLocal(f, hoje))
        expect(vis.length, `${a.caminho} ${hoje}`).toBeLessThanOrEqual(6)
        expect(new Set(vis.map((f) => f.id)).size, `${a.caminho} ${hoje} ids repetidos`).toBe(
          vis.length,
        )
      }
    }
  })

  it('mensagens de WhatsApp traduzidas (es e en diferem do pt) e whatsapp_mesa presente', () => {
    const base = site(pt).contato.mensagensWhatsapp
    expect(base.whatsapp_mesa).toBeTruthy()
    for (const o of outros) {
      const m = site(o).contato.mensagensWhatsapp
      expect(m.whatsapp_mesa, o.caminho).toBeTruthy()
      expect(Object.keys(m).sort(), o.caminho).toEqual(Object.keys(base).sort())
      for (const k of Object.keys(base) as (keyof typeof base)[])
        expect(m[k], `${o.caminho} ${k}`).not.toBe(base[k])
    }
  })
})
