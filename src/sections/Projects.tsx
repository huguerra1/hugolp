import { useLang } from '../i18n'
import { Arrow } from './Arrow'

export function Projects() {
  const { projects: p } = useLang().t
  return (
    <section id="projects" aria-label={p.title}>
      <ul>
        {p.items.map((it) => (
          <li key={it.name} id={it.shape} data-shape={it.shape} className="wrap step">
            <div className="copy">
              <h2 className="text-[clamp(2.5rem,5.4vw,5rem)] font-normal leading-[1.02] tracking-[-0.045em]">{it.name}</h2>
              <p className="mt-6 max-w-[27rem] text-lg leading-relaxed text-mute">{it.text}</p>
              <p className="mt-5 text-[0.9375rem] font-medium">{it.stack}</p>
              <p className="mt-6 flex flex-wrap items-center gap-x-8 gap-y-3">
                {it.live && (
                  <a href={it.live} className="btn bg-white text-ink hover:bg-mint" aria-label={`${it.liveLabel}: ${it.name}`}>
                    {it.liveLabel} <Arrow to="out" />
                  </a>
                )}
                <a href={it.repo} className="link" aria-label={`${p.code}: ${it.name}`}>
                  {p.code} <Arrow to="out" />
                </a>
              </p>
            </div>
          </li>
        ))}
      </ul>
    </section>
  )
}
