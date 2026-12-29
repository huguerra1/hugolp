import { expect, test } from '@playwright/test'

test('mostra todas as seções, uma forma para cada, sem scroll lateral', async ({ page }) => {
  const errors: string[] = []
  page.on('pageerror', (e) => errors.push(e.message))
  page.on('console', (m) => m.type() === 'error' && errors.push(m.text()))
  await page.goto('/')
  await expect(page.locator('html')).toHaveAttribute('data-backend', /webgpu|webgl2/)
  await expect(page.locator('h1')).toHaveText(/Hugo\s*Mourão/)
  for (const id of ['top', 'research', 'anna', 'projects', 'journey', 'contact']) await expect(page.locator(`#${id}`)).toBeAttached()

  const shapes = await page.locator('[data-shape]').evaluateAll((els) => els.map((e) => (e as HTMLElement).dataset.shape))
  expect(shapes).toEqual(['cube', 'layers', 'satellite', 'gamepad', 'car', 'terminals', 'network', 'stairs', 'bubble'])
  expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth)).toBe(0)
  expect(errors).toEqual([])
})

test('troca o idioma e lembra a escolha', async ({ page }) => {
  await page.goto('/')
  await expect(page.locator('html')).toHaveAttribute('lang', 'pt-BR')
  await page.getByRole('button', { name: 'Switch to English' }).click()
  await expect(page.locator('html')).toHaveAttribute('lang', 'en')
  await expect(page.getByRole('heading', { name: 'Every pixel holds a full spectrum.' })).toBeAttached()
  await page.reload()
  await expect(page.locator('html')).toHaveAttribute('lang', 'en')
})

test('links apontam para os lugares certos', async ({ page }) => {
  await page.goto('/')
  const href = (name: string) => page.getByRole('link', { name })
  await expect(href('Jogar: Toon Clash')).toHaveAttribute('href', 'https://huguerra1.github.io/toon-clash/')
  await expect(href('Abrir demo: Gêmeo digital de carro')).toHaveAttribute('href', 'https://huguerra1.github.io/n2-digital-twin-carro/')
  await expect(href('Código: ORQ')).toHaveAttribute('href', 'https://github.com/huguerra1/orq')
  await expect(page.locator('a[href^="mailto:"]')).toHaveAttribute('href', 'mailto:hugofmourao@gmail.com')
})

test('sem 3D a página continua legível', async ({ page }) => {
  await page.route('**/assets/Scene-*.js', (r) => r.abort())
  await page.goto('/')
  await expect(page.locator('h1')).toBeVisible()
  await expect(page.getByRole('heading', { name: 'ORQ' })).toBeAttached()
})

for (const [name, width, height] of [['celular', 390, 844], ['celular pequeno', 360, 640], ['tablet', 820, 1180]] as const) {
  test(`em pé (${name}), o texto some antes de chegar no objeto`, async ({ page }) => {
    await page.setViewportSize({ width, height })
    await page.goto('/')
    await expect(page.locator('html')).toHaveAttribute('data-backend', /webgpu|webgl2/)
    // onde começa a parte visível de cada texto que está na tela, em fração da altura
    const visibleTops = () =>
      page.locator('[data-shape] > :first-child').evaluateAll((els) =>
        els.flatMap((e) => {
          const r = e.getBoundingClientRect()
          const top = r.top + parseFloat(/inset\(([\d.]+)px/.exec((e as HTMLElement).style.clipPath)?.[1] ?? '0')
          return top < Math.min(r.bottom, innerHeight) ? [top / innerHeight] : []
        }),
      )
    const total = await page.evaluate(() => document.documentElement.scrollHeight - innerHeight)
    for (let i = 0; i <= 20; i++) {
      await page.evaluate((y) => scrollTo({ top: y, behavior: 'instant' }), (total * i) / 20)
      // no começo e no fim o texto aparece inteiro, então o limite é um pouco menor
      await expect.poll(async () => Math.min(1, ...(await visibleTops()))).toBeGreaterThan(i % 20 ? 0.33 : 0.25)
    }
    await expect(page.locator('#contact > :first-child')).not.toHaveAttribute('style', /clip-path/)
  })
}

test('os atalhos param com o título visível', async ({ page }) => {
  await page.goto('/')
  await expect(page.locator('html')).toHaveAttribute('data-backend', /webgpu|webgl2/)
  await page.getByRole('link', { name: 'Ver projetos' }).click()
  await expect(page.getByRole('heading', { name: 'Toon Clash' })).toBeInViewport({ ratio: 1 })
  await page.evaluate(() => scrollTo({ top: 0, behavior: 'instant' }))
  await page.getByRole('banner').getByRole('link', { name: 'Contato' }).click()
  await expect(page.getByRole('heading', { name: 'Vamos conversar.' })).toBeInViewport({ ratio: 1 })
})

test('girar a tela troca a divisão entre objeto e texto', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 })
  await page.goto('/')
  await expect(page.locator('html')).toHaveAttribute('data-backend', /webgpu|webgl2/)
  await page.evaluate(() => scrollTo({ top: 600, behavior: 'instant' }))
  await expect(page.locator('#top > :first-child')).toHaveAttribute('style', /clip-path/)
  await page.setViewportSize({ width: 844, height: 390 })
  await expect(page.locator('#top > :first-child')).not.toHaveAttribute('style', /clip-path/)
  expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth)).toBe(0)
})

test('o índice lateral mostra onde a leitura está e leva até cada parte', async ({ page }) => {
  await page.goto('/')
  const index = page.getByRole('navigation', { name: 'Índice da página' })
  const current = index.locator('[aria-current] > :nth-child(2)')
  const read = () => index.locator('li').evaluateAll((els) => els.map((e) => Number(e.style.getPropertyValue('--read'))))
  await expect(index.getByRole('link')).toHaveCount(9)
  await expect(current).toHaveText('Início')
  expect(await read()).toEqual(Array(9).fill(0))

  // com a tela em pé a barra é só leitura; o teclado continua funcionando
  await index.getByRole('link', { name: 'Wallcode' }).press('Enter')
  await expect(page.getByRole('heading', { name: 'Wallcode' })).toBeInViewport({ ratio: 1 })
  await expect(current).toHaveText('Wallcode')
  await expect.poll(async () => (await read()).slice(0, 5)).toEqual([1, 1, 1, 1, 1])
  expect((await read()).slice(6)).toEqual([0, 0, 0])

  // espera a rolagem suave do clique terminar, senão ela puxa a página de volta
  let before = -1
  await expect.poll(async () => {
    const now = await page.evaluate(() => scrollY)
    const stopped = now === before
    before = now
    return stopped
  }, { intervals: [250] }).toBe(true)
  await page.evaluate(() => scrollTo({ top: document.documentElement.scrollHeight, behavior: 'instant' }))
  await expect(current).toHaveText('Contato')
  await expect.poll(async () => Math.min(...(await read()))).toBeGreaterThan(0.99)
})

test('os nomes do índice se recolhem depois do clique', async ({ page }) => {
  test.skip(page.viewportSize()!.width < 1000, 'em pé o índice é só a barra')
  await page.goto('/')
  const index = page.getByRole('navigation', { name: 'Índice da página' })
  const name = index.getByRole('link', { name: 'Trajetória' }).locator('> :nth-child(2)')
  await expect(name).toHaveCSS('opacity', '0')
  await index.getByRole('link', { name: 'ANNA' }).click()
  await expect(name).toHaveCSS('opacity', '1')
  await page.mouse.move(900, 400)
  await expect(name).toHaveCSS('opacity', '0')
  // fechado, o índice não pode roubar clique nem seleção do texto ao lado
  const onIndex = await page.evaluate(() => {
    const copy = document.querySelector('#research > :first-child')!.getBoundingClientRect()
    return !!document.elementFromPoint(copy.left + 2, innerHeight / 2)?.closest('nav')
  })
  expect(onIndex).toBe(false)
})
