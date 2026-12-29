import { links } from '../content'
import { useLang } from '../i18n'
import { Arrow } from './Arrow'

export function Contact() {
  const { contact: c } = useLang().t
  return (
    <section
      id="contact"
      data-shape="bubble"
      className="wrap flex min-h-[calc(var(--gap)+50svh)] flex-col pb-10 pt-(--gap) landscape:min-h-svh landscape:pt-32 short:pt-16"
    >
      <div className="copy landscape:my-auto">
        <h2 className="text-[clamp(2.75rem,6vw,5.5rem)] font-normal leading-none tracking-[-0.045em]">{c.title}</h2>
        <p className="mt-7 max-w-[27rem] text-lg leading-relaxed text-mute">{c.body}</p>
        <a href={`mailto:${links.email}`} className="btn mt-8 max-w-full bg-white text-ink hover:bg-mint">
          {links.email} <Arrow to="out" />
        </a>
        <p className="mt-5 flex gap-8">
          <a href={links.github} className="link">GitHub <Arrow to="out" /></a>
          <a href={links.lattes} className="link">Lattes <Arrow to="out" /></a>
        </p>
      </div>
      <footer className="mt-auto pt-10 text-[0.9375rem] text-mute">{c.footer}</footer>
    </section>
  )
}
