import { links } from '../content'
import { useLang } from '../i18n'
import { Arrow } from './Arrow'

export function Anna() {
  const { anna: a } = useLang().t
  return (
    <section id="anna" data-shape="satellite" className="wrap step">
      <div className="copy ml-auto">
        <h2 className="title">{a.title}</h2>
        {a.body.map((p) => (
          <p key={p} className="mt-5 text-mute">{p}</p>
        ))}
        <ul className="mt-8 divide-y divide-line border-y border-line text-[0.9375rem]">
          {a.facts.map((f) => (
            <li key={f} className="py-3">{f}</li>
          ))}
        </ul>
        <a href={links.anna} className="link mt-6">{a.link} <Arrow to="out" /></a>
      </div>
    </section>
  )
}
