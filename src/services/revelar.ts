/**
 * Revelação suave ao rolar: títulos, textos e fotos sobem e aparecem quando entram na tela.
 * Só no navegador (chamado no mounted). Sem JavaScript ou com movimento reduzido, tudo fica visível.
 */
const ALVOS = [
  '.secao .sobretitulo',
  '.secao .titulo-secao',
  '.secao .titulo-grupo',
  '.secao p',
  '.secao figure',
  '.secao blockquote',
  '.secao .btn',
  '.secao li',
].join(',')

export function iniciarRevelar(): void {
  if (!('IntersectionObserver' in window)) return
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
  const io = new IntersectionObserver(
    (entradas) => {
      for (const e of entradas) {
        if (!e.isIntersecting) continue
        e.target.classList.add('is-visivel')
        io.unobserve(e.target)
      }
    },
    { rootMargin: '0px 0px -8% 0px', threshold: 0.12 },
  )
  const vistos = new Set<Element>()
  document.querySelectorAll(ALVOS).forEach((el) => {
    // Não anima o que está dentro de outro alvo já animado (evita atraso em cascata dupla)
    if (vistos.has(el) || el.closest('.hero') || el.parentElement?.closest('.revelar')) return
    const r = el.getBoundingClientRect()
    if (r.top < window.innerHeight * 0.9) return
    el.classList.add('revelar')
    const irmaos = el.parentElement ? [...el.parentElement.children].filter((c) => c.matches(ALVOS)) : []
    const i = Math.max(0, irmaos.indexOf(el))
    ;(el as HTMLElement).style.setProperty('--atraso', `${Math.min(i, 5) * 90}ms`)
    vistos.add(el)
    io.observe(el)
  })
}
