// @vitest-environment node
// Nada do cliente anterior (Brazilian Bio Care, Milão) no código do site. content/ está em conteudo.spec.ts.
import { describe, expect, it } from 'vitest'
import { existsSync, readFileSync, readdirSync, statSync } from 'node:fs'
import { join, relative, resolve } from 'node:path'
import { RAIZ } from '../support/dados'

const RESIDUOS = [
  'Treatwell',
  'Europe/Rome',
  'it_IT',
  'en_GB',
  'Bio Care',
  'Milano',
  'per-lui',
  'laser',
]

function arquivos(dir: string): string[] {
  if (!existsSync(dir)) return []
  return readdirSync(dir).flatMap((n) => {
    const p = join(dir, n)
    return statSync(p).isDirectory() ? arquivos(p) : [p]
  })
}

describe('resíduos do cliente anterior', () => {
  // src/styles/ fica fora até o fim do redesenho (B4c); tokens.css é gerado.
  const alvo = [
    ...arquivos(resolve(RAIZ, 'src')).filter((p) => !p.includes(join('src', 'styles'))),
    ...arquivos(resolve(RAIZ, 'scripts')),
    resolve(RAIZ, 'index.html'),
    resolve(RAIZ, 'vite.config.ts'),
  ].filter((p) => /\.(ts|vue|html|js|json)$/.test(p))

  it('src/, scripts/, index.html e vite.config.ts sem resíduos', () => {
    const achados = alvo.flatMap((p) => {
      const t = readFileSync(p, 'utf8').toLowerCase()
      return RESIDUOS.filter((r) => t.includes(r.toLowerCase())).map(
        (r) => `${relative(RAIZ, p)}: ${r}`,
      )
    })
    expect(achados).toEqual([])
  })
})
