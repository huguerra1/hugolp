import type { ShapeName } from './shapes'

/**
 * Traduz o scroll em "qual forma": 0 é a primeira seção com data-shape, 1 a segunda,
 * 1.5 é o meio da transformação da segunda na terceira.
 *
 * Com a tela em pé, também divide o espaço: o objeto fica no alto e o texto embaixo. O texto que sobe
 * empurra o objeto até um limite e, dali em diante, some aos poucos em vez de passar por cima dele.
 */
export function trackShapes() {
  const main = document.getElementById('main')!
  const steps = [...main.querySelectorAll<HTMLElement>('[data-shape]')]
  const copies = steps.map((s) => s.firstElementChild as HTMLElement)
  const last = steps.length - 1
  let edges: number[] = []
  let tops: number[] = []
  let floors: number[] = []
  let gap = 0
  let tall = false

  const measure = () => {
    const boxes = steps.map((s) => s.getBoundingClientRect())
    edges = boxes.slice(1).map((b, i) => (boxes[i].bottom + b.top) / 2 + scrollY)
    tall = matchMedia('(orientation: portrait)').matches
    // --gap do CSS, já em pixels: 40% da tela
    gap = tall ? parseFloat(getComputedStyle(steps[1]).paddingTop) : 0
    tops = copies.map((c) => c.getBoundingClientRect().top + scrollY)
    // o começo e o fim da página não têm para onde rolar: ali o texto precisa caber inteiro
    const end = document.documentElement.scrollHeight - innerHeight
    floors = tops.map((top, i) => Math.min(gap * 0.85, i === 0 ? top : i === last ? top - end : Infinity))
    if (!tall) copies.forEach(reveal)
  }
  const reveal = (c: HTMLElement) => {
    c.style.removeProperty('mask-image')
    c.style.removeProperty('clip-path')
  }
  measure()
  // troca de idioma e giro do celular mudam a altura do texto
  const observer = new ResizeObserver(measure)
  observer.observe(main)
  addEventListener('resize', measure)

  const progress = () => {
    // em pé, a forma muda no intervalo entre um texto e outro
    const middle = scrollY + innerHeight * (tall ? 0.56 : 0.5)
    const range = innerHeight * (tall ? 0.36 : 0.7)
    return edges.reduce((sum, e) => sum + Math.min(1, Math.max(0, (middle - e) / range + 0.5)), 0)
  }

  return {
    names: steps.map((s) => s.dataset.shape as ShapeName),
    read: progress,
    /** Faixa da tela reservada ao objeto, em pixels, ou null com a tela deitada. */
    zone() {
      if (!tall) return null
      const at = progress()
      const i = Math.min(Math.floor(at), last - 1)
      const room = (k: number) => Math.min(gap * 1.25, Math.max(floors[k], tops[k] - scrollY))
      const bottom = room(i) + (room(i + 1) - room(i)) * (at - i)
      copies.forEach((c, k) => {
        const cut = bottom - (tops[k] - scrollY)
        if (cut < 1) return c.style.clipPath && reveal(c)
        c.style.maskImage = `linear-gradient(transparent ${cut}px, #000 ${cut + 56}px)`
        c.style.clipPath = `inset(${cut}px -2rem -2rem)` // o que sumiu também não recebe toque
      })
      return { top: Math.max(20, 76 - scrollY), bottom }
    },
    stop() {
      observer.disconnect()
      removeEventListener('resize', measure)
      copies.forEach(reveal)
    },
  }
}
