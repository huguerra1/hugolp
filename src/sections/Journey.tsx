import { useLang } from '../i18n'

export function Journey() {
  const { journey: j } = useLang().t
  return (
    <section id="journey" data-shape="stairs" className="wrap step">
      <div className="copy">
        <h2 className="title">{j.title}</h2>
        <ol className="mt-10 border-t border-line">
          {j.entries.map((e) => (
            <li key={e.title} className="border-b border-line py-6">
              <div className="flex flex-wrap items-baseline justify-between gap-x-6">
                <h3 className="text-xl font-semibold tracking-tight">{e.title}</h3>
                <p className="text-[0.9375rem] text-mute">{e.when}</p>
              </div>
              <p className="font-medium text-mint">{e.place}</p>
              <p className="mt-2 text-mute">{e.text}</p>
            </li>
          ))}
        </ol>
        <h3 className="mt-16 text-xl font-semibold tracking-tight">{j.awardsTitle}</h3>
        <ul className="mt-4 space-y-2">
          {j.awards.map((a) => (
            <li key={a.name} className="flex items-baseline gap-4">
              <span className="w-14 shrink-0 text-2xl tracking-tight">{a.place}</span>
              <span className="text-mute">{a.name}</span>
            </li>
          ))}
        </ul>
        <h3 className="mt-16 text-xl font-semibold tracking-tight">{j.stackTitle}</h3>
        <dl className="mt-4 space-y-4">
          {j.stack.map((s) => (
            <div key={s.group}>
              <dt className="font-semibold">{s.group}</dt>
              <dd className="text-mute">{s.items}</dd>
            </div>
          ))}
        </dl>
      </div>
    </section>
  )
}
