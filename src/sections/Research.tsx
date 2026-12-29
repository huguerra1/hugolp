import { useLang } from '../i18n'

export function Research() {
  const { research: r } = useLang().t
  return (
    <section id="research" data-shape="layers" className="wrap step">
      <div className="copy">
        <h2 className="title">{r.title}</h2>
        {r.body.map((p) => (
          <p key={p} className="mt-5 text-mute">{p}</p>
        ))}
        <dl className="mt-10 grid grid-cols-2 gap-8">
          {r.stats.map((s) => (
            <div key={s.label} className="flex flex-col-reverse justify-end">
              <dt className="mt-1 text-[0.9375rem] leading-snug text-mute">{s.label}</dt>
              <dd className="text-4xl font-normal tracking-[-0.045em] md:text-5xl">{s.value}</dd>
            </div>
          ))}
        </dl>
        <h3 className="mt-10 font-semibold">{r.stepsTitle}</h3>
        <p className="mt-2 text-mute">{r.steps}</p>
        <p className="mt-8 border-t border-line pt-5 text-[0.9375rem] text-mute">{r.note}</p>
      </div>
    </section>
  )
}
