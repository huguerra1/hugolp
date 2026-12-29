import { lazy, Suspense, useEffect } from 'react'
import Lenis from 'lenis'
import { SceneBoundary } from './scene/SceneBoundary'
import { Header } from './sections/Header'
import { PageIndex } from './sections/PageIndex'
import { Hero } from './sections/Hero'
import { Research } from './sections/Research'
import { Anna } from './sections/Anna'
import { Projects } from './sections/Projects'
import { Journey } from './sections/Journey'
import { Contact } from './sections/Contact'

const Scene = lazy(() => import('./scene/Scene'))

export function App() {
  useEffect(() => {
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) return
    const lenis = new Lenis({ autoRaf: true, anchors: true })
    return () => lenis.destroy()
  }, [])

  return (
    <>
      <div className="pointer-events-none fixed inset-x-0 top-0 h-lvh" aria-hidden="true">
        <SceneBoundary>
          <Suspense fallback={null}>
            <Scene />
          </Suspense>
        </SceneBoundary>
      </div>
      <Header />
      <main id="main" className="relative">
        <Hero />
        <Research />
        <Anna />
        <Projects />
        <Journey />
        <Contact />
      </main>
      <PageIndex />
    </>
  )
}
