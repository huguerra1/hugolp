import { createContext, use, useEffect, useState, type ReactNode } from 'react'
import { content, type Content, type Lang } from './content'

const KEY = 'lang'

function initialLang(): Lang {
  try {
    return localStorage.getItem(KEY) === 'en' ? 'en' : 'pt'
  } catch {
    return 'pt'
  }
}

const Ctx = createContext<{ lang: Lang; t: Content; toggle: () => void } | null>(null)

export function LangProvider({ children }: { children: ReactNode }) {
  const [lang, setLang] = useState(initialLang)

  useEffect(() => {
    document.documentElement.lang = lang === 'pt' ? 'pt-BR' : 'en'
    document.title = `Hugo Mourão · ${content[lang].hero.role}`
    try {
      localStorage.setItem(KEY, lang)
    } catch {
      // navegação privada: o idioma só não fica salvo
    }
  }, [lang])

  const toggle = () => setLang((l) => (l === 'pt' ? 'en' : 'pt'))
  return <Ctx value={{ lang, t: content[lang], toggle }}>{children}</Ctx>
}

export function useLang() {
  const ctx = use(Ctx)
  if (!ctx) throw new Error('useLang fora do LangProvider')
  return ctx
}
