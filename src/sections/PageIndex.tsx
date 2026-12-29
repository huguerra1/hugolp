import { useEffect, useRef, useState } from 'react'
import { useLang } from '../i18n'

/**
 * Índice na lateral: um trecho por parte da página, do tamanho dela, que enche conforme a leitura.
 * Com a tela em pé fica só a barra, sem nomes nem toque, para não disputar espaço com o texto.
 */
export function PageIndex() {
  const { t } = useLang()
  const items = [
    ['top', t.nav.top],
    ['research', t.nav.research],
    ['anna', 'ANNA'],
    ...t.projects.items.map((p) => [p.shape, p.name]),
    ['journey', t.nav.journey],
    ['contact', t.nav.contact],
  ]
  const list = useRef<HTMLUListElement>(null)
  const [active, setActive] = useState(0)

  useEffect(() => {
    const rows = [...list.current!.children] as HTMLElement[]
    const parts = rows.map((r) => document.getElementById(r.dataset.part!)!)
    const main = document.getElementById('main')!
    let ranges: { start: number; end: number }[] = []
    let line = 0

    const update = () => {
      const at = scrollY + line
      rows.forEach((row, i) => {
        const { start, end } = ranges[i]
        row.style.setProperty('--read', String(Math.min(1, Math.max(0, (at - start) / (end - start)))))
      })
      setActive(Math.max(0, ranges.findLastIndex((r) => at >= r.start)))
    }
    const measure = () => {
      // a mesma linha que decide a forma do objeto 3D
      line = innerHeight * (matchMedia('(orientation: portrait)').matches ? 0.56 : 0.5)
      const max = document.documentElement.scrollHeight - innerHeight
      ranges = parts.map((p, i) => {
        const r = p.getBoundingClientRect()
        // a primeira começa vazia no topo e a última termina cheia no fim da página
        return { start: i ? r.top + scrollY : line, end: i < parts.length - 1 ? r.bottom + scrollY : max + line }
      })
      rows.forEach((row, i) => { row.style.flexGrow = String(ranges[i].end - ranges[i].start) })
      update()
    }
    measure()
    const observer = new ResizeObserver(measure)
    observer.observe(main)
    addEventListener('resize', measure)
    addEventListener('scroll', update, { passive: true })
    return () => {
      observer.disconnect()
      removeEventListener('resize', measure)
      removeEventListener('scroll', update)
    }
  }, [])

  return (
    <nav
      aria-label={t.nav.index}
      className="group fixed left-1.5 top-1/2 z-10 h-[50svh] -translate-y-1/2 portrait:pointer-events-none landscape:left-3 landscape:h-[62svh] xl:landscape:left-5"
    >
      {/* fundo da lista aberta, para os nomes não se misturarem com o texto da página */}
      <div className="pointer-events-none absolute -inset-y-5 -left-5 w-60 rounded-r-xl border border-l-0 border-line bg-ink opacity-0 transition-opacity group-hover:opacity-100 group-has-focus-visible:opacity-100 portrait:hidden" />
      <ul ref={list} className="relative flex h-full flex-col gap-1">
        {items.map(([id, label], i) => (
          <li key={id} data-part={id} className="min-h-2 basis-0">
            <a
              href={`#${id}`}
              aria-current={i === active ? 'location' : undefined}
              className="group/item relative flex h-full items-center landscape:w-7"
            >
              <span className="relative h-full w-[3px] overflow-hidden rounded-full bg-white/25 transition-[width] group-aria-[current]/item:w-[5px]">
                <span className="absolute inset-0 origin-top scale-y-(--read) rounded-full bg-mint" />
              </span>
              <span className="pointer-events-none absolute left-full flex h-full w-44 items-center whitespace-nowrap text-[0.8125rem] font-medium leading-none text-mute opacity-0 transition-opacity group-hover:pointer-events-auto group-hover:opacity-100 group-has-focus-visible:opacity-100 group-hover/item:text-white group-aria-[current]/item:text-white portrait:sr-only">
                {label}
              </span>
              {/* com a lista fechada, o nome da parte atual fica em pé, na margem livre */}
              <span
                aria-hidden="true"
                className="pointer-events-none absolute left-3.5 top-1/2 hidden -translate-y-1/2 rotate-180 whitespace-nowrap text-[0.8125rem] font-medium leading-none opacity-0 transition-opacity [writing-mode:vertical-rl] group-aria-[current]/item:opacity-100 group-hover:opacity-0! group-has-focus-visible:opacity-0! lg:landscape:block"
              >
                {label}
              </span>
            </a>
          </li>
        ))}
      </ul>
    </nav>
  )
}
