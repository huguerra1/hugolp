import { links } from '../content'
import { useLang } from '../i18n'
import { Arrow } from './Arrow'

export function Hero() {
  const { t } = useLang()
  return (
    <section
      id="top"
      data-shape="cube"
      className="wrap flex min-h-svh flex-col justify-end pb-10 pt-28 landscape:justify-center landscape:pb-16 short:pb-8 short:pt-20"
    >
      <div>
        <h1 className="text-[clamp(3.5rem,min(8.2vw,17svh),8rem)] font-normal leading-[0.94] tracking-[-0.055em]">
          Hugo
          <br />
          Mourão
        </h1>
        <p className="mt-5 max-w-[min(30rem,100%)] text-lg leading-snug text-mute min-[380px]:text-xl landscape:mt-9 landscape:max-w-[min(30rem,46vw)] short:mt-4 short:text-base">
          <span className="font-semibold text-white">{t.hero.role}.</span> {t.hero.lead}
        </p>
        <div className="mt-7 flex landscape:mt-8 short:mt-5 flex-wrap items-center gap-x-8 gap-y-3">
          <a href="#projects" className="btn bg-white text-ink hover:bg-mint">
            {t.hero.projects} <Arrow to="down" />
          </a>
          <a href={links.github} className="link">GitHub <Arrow to="out" /></a>
        </div>
      </div>
    </section>
  )
}
