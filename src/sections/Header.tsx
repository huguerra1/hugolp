import { useLang } from '../i18n'

export function Header() {
  const { lang, t, toggle } = useLang()
  const items = [
    ['#research', t.nav.research],
    ['#projects', t.nav.projects],
    ['#journey', t.nav.journey],
    ['#contact', t.nav.contact],
  ]
  return (
    <header className="absolute inset-x-0 top-0 z-10">
      <a href="#main" className="btn absolute left-4 top-3 -translate-y-24 bg-white text-ink focus:translate-y-0">
        {t.nav.skip}
      </a>
      <div className="wrap flex h-24 items-center justify-between gap-6">
        <a href="#top" className="-m-1 p-1">
          <img src="./favicon.svg" alt="Hugo Mourão" width="40" height="40" />
        </a>
        <div className="flex items-center gap-6 md:gap-9">
          <nav className="flex gap-9 text-[0.9375rem] font-medium">
            {items.map(([href, label]) => (
              <a key={href} href={href} className={`${href === '#contact' ? '' : 'max-md:hidden'} py-2.5 text-mute transition-colors hover:text-white`}>{label}</a>
            ))}
          </nav>
          <button
            type="button"
            onClick={toggle}
            aria-label={t.nav.language}
            className="flex h-11 cursor-pointer items-center gap-2 rounded-lg border border-line px-4 text-sm font-semibold transition-colors hover:border-white"
          >
            <span className={lang === 'pt' ? '' : 'opacity-55'}>PT</span>
            <span className={lang === 'en' ? '' : 'opacity-55'}>EN</span>
          </button>
        </div>
      </div>
    </header>
  )
}
