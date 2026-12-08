// @vitest-environment node
// schemas/site.schema.json: compila, o exemplo passa e os rótulos batem com CHIAVI_ETICHETTE (D20).
import { describe, expect, it } from 'vitest'
import Ajv from 'ajv'
import { CHIAVI_ETICHETTE } from '../../src/config/etichette'
import { exemplo, lerJson } from '../support/dados'

const schema = lerJson<{
  properties: { etichette: { required: string[]; properties: Record<string, unknown> } }
}>('schemas/site.schema.json')

const validar = () => new Ajv({ allErrors: true }).compile(schema)

describe('site.schema.json', () => {
  it('compila com Ajv (modo estrito padrão)', () => {
    expect(validar).not.toThrow()
  })

  it('examples[0] é válido', () => {
    const v = validar()
    expect(v(exemplo()), JSON.stringify(v.errors)).toBe(true)
  })

  it('rejeita o que saiu do contrato (CEP, fecha, faixaPreco) e horário com abre e fechado', () => {
    const v = validar()
    const comCep = exemplo() as unknown as { localizacao: Record<string, unknown> }
    comCep.localizacao.cep = '88000-000'
    expect(v(comCep)).toBe(false)
    const comFaixaPreco = { ...exemplo(), faixaPreco: '$$' }
    expect(v(comFaixaPreco)).toBe(false)
    const ambos = exemplo() as unknown as { horarios: Record<string, unknown>[] }
    ambos.horarios[0] = { ...ambos.horarios[0], abre: '11:30', fechado: true }
    expect(v(ambos)).toBe(false)
  })

  it('etichette.required = chaves de properties = CHIAVI_ETICHETTE', () => {
    const req = [...schema.properties.etichette.required].sort()
    expect(Object.keys(schema.properties.etichette.properties).sort()).toEqual(req)
    expect([...CHIAVI_ETICHETTE].sort()).toEqual(req)
    expect(req).toHaveLength(51)
  })
})
