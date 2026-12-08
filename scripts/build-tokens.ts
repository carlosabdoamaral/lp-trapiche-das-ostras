// Gera src/styles/tokens.css a partir de design/tokens.json.
import { readFileSync, writeFileSync } from 'node:fs'

type Group = Record<string, string>
const tokens = JSON.parse(readFileSync('design/tokens.json', 'utf8'))

const kebab = (s: string) => s.replace(/([a-z0-9])([A-Z])/g, '$1-$2').toLowerCase()
const lines: string[] = []
const emit = (prefix: string, group: Group) => {
  for (const [k, v] of Object.entries(group)) lines.push(`  --${prefix}-${kebab(k)}: ${v};`)
}

emit('cor', tokens.cores)
lines.push(`  --fonte-titulos: ${tokens.tipografia.familiaTitulos};`)
lines.push(`  --fonte-corpo: ${tokens.tipografia.familiaCorpo};`)
emit('texto', tokens.tipografia.escala)
emit('espaco', tokens.espacamento)
emit('raio', tokens.raios)
emit('sombra', tokens.sombras)
emit('peso', tokens.tipografia.pesos)
emit('altura-linha', tokens.tipografia.alturasLinha)
emit('rastreio', tokens.tipografia.rastreio)
emit('movimento', tokens.movimento)
emit('camada', tokens.camadas)

writeFileSync(
  'src/styles/tokens.css',
  `/* Arquivo gerado por scripts/build-tokens.ts. Não edite. */\n:root {\n${lines.join('\n')}\n}\n`,
)
console.log('tokens.css gerado')
