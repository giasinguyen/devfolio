import { expect, test } from '@playwright/test'

const calm = { reducedMotion: 'reduce' }

// Every test fails on a console error or an uncaught exception, unless it expects one.
let problems
test.beforeEach(({ page }) => {
  problems = []
  page.on('pageerror', (e) => problems.push(e.message))
  page.on('console', (m) => m.type() === 'error' && problems.push(m.text()))
})
test.afterEach(() => expect(problems).toEqual([]))

for (const width of [320, 390, 768, 1024, 1440, 1920]) {
  test(`no sideways scroll and no broken image at ${width}px`, async ({ page }) => {
    await page.setViewportSize({ width, height: 900 })
    for (const path of ['/', '/work/accesstrade', '/work/pace', '/work/codementor', '/work/chatly']) {
      await page.goto(path)
      expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth), path).toBeLessThanOrEqual(0)
      const broken = await page.evaluate(async () => {
        const images = [...document.images]
        images.forEach((i) => { i.loading = 'eager' })
        await Promise.all(images.map((i) => i.decode().catch(() => {})))
        return images.filter((i) => !i.naturalWidth).map((i) => i.src)
      })
      expect(broken, path).toEqual([])
    }
  })
}

test.describe('3D desk', () => {
  test('draws, follows the project keys and keeps the choice while scrolling back', async ({ page }) => {
    await page.goto('/')
    const stage = page.locator('[data-stage]')
    await expect(stage).toHaveAttribute('data-stage', 'webgl', { timeout: 20_000 })
    await expect(stage.locator('canvas')).toHaveCount(1)
    await page.getByRole('button', { name: 'Chatly', exact: true }).click()
    await expect(page.getByRole('link', { name: 'Open the Chatly case study' })).toBeVisible()

    const cover = stage.locator('img').last()
    const end = await page.evaluate(() => document.querySelector('section').offsetHeight - innerHeight + 64)
    await page.evaluate((y) => scrollTo({ top: y, behavior: 'instant' }), end)
    await expect(cover).toHaveCSS('opacity', '1')
    await page.evaluate(() => scrollTo({ top: 0, behavior: 'instant' }))
    await expect(cover).toHaveCSS('opacity', '0')
    await expect(page.getByRole('button', { name: 'Chatly', exact: true })).toHaveAttribute('aria-pressed', 'true')
  })

  test('a key on the desk can be clicked, a drag is not a click, and the screen opens the case study', async ({ page }) => {
    await page.goto('/')
    await expect(page.locator('[data-stage]')).toHaveAttribute('data-stage', 'webgl', { timeout: 20_000 })
    const canvas = page.locator('.desk canvas')
    const hint = page.locator('[data-stage] p')
    // Look for things by the hint they show, so the test does not depend on where the desk stands.
    const find = async (text, xs, ys) => {
      for (const y of ys) for (const x of xs) {
        await page.mouse.move(x, y)
        await page.waitForTimeout(50)
        if ((await hint.textContent()).trim() === text) return [x, y]
      }
      throw new Error(`nothing on the desk says "${text}"`)
    }
    const range = (from, to, step) => Array.from({ length: Math.ceil((to - from) / step) }, (_, i) => from + i * step)
    await page.mouse.click(...await find('Show CodeMentor', range(1160, 1400, 14), range(560, 680, 12)))
    await expect(page.getByRole('link', { name: 'Open the CodeMentor case study' })).toBeVisible()

    const screen = await find('Open the CodeMentor case study', range(800, 1200, 40), range(240, 460, 40))
    await page.mouse.move(...screen)
    await page.mouse.down()
    await page.mouse.move(screen[0] - 160, screen[1] + 30, { steps: 8 })
    await expect(canvas).toHaveCSS('cursor', 'grabbing')
    await page.mouse.up()
    await expect(page).toHaveURL(/\/$/)

    await page.waitForTimeout(1800)
    await page.mouse.click(...await find('Open the CodeMentor case study', range(800, 1200, 40), range(240, 460, 40)))
    await expect(page).toHaveURL(/\/work\/codementor$/)
  })

  test('draws nothing while nobody interacts', async ({ page }) => {
    await page.addInitScript(() => {
      window.frames3d = 0
      const draw = WebGL2RenderingContext.prototype.drawElements
      WebGL2RenderingContext.prototype.drawElements = function (...args) { window.frames3d++; return draw.apply(this, args) }
    })
    await page.goto('/')
    await expect(page.locator('[data-stage]')).toHaveAttribute('data-stage', 'webgl', { timeout: 20_000 })
    await page.waitForTimeout(3200)
    const before = await page.evaluate(() => window.frames3d)
    expect(before).toBeGreaterThan(0)
    await page.waitForTimeout(1000)
    expect(await page.evaluate(() => window.frames3d)).toBe(before)
  })

  test('a lost context brings the still image back', async ({ page }) => {
    await page.goto('/')
    const stage = page.locator('[data-stage]')
    await expect(stage).toHaveAttribute('data-stage', 'webgl', { timeout: 20_000 })
    await page.evaluate(() => document.querySelector('[data-stage] canvas').getContext('webgl2').getExtension('WEBGL_lose_context').loseContext())
    await expect(stage).toHaveAttribute('data-stage', 'still')
    await expect(stage.locator('img').first()).toHaveCSS('opacity', '1')
    problems = problems.filter((p) => !/context/i.test(p))
  })

  test('without WebGL the page still works', async ({ page }) => {
    await page.addInitScript(() => { HTMLCanvasElement.prototype.getContext = () => null })
    await page.goto('/')
    await expect(page.locator('[data-stage]')).toHaveAttribute('data-stage', 'still')
    await page.getByRole('button', { name: 'CodeMentor', exact: true }).click()
    await expect(page.getByRole('img', { name: /screen shows CodeMentor/ })).toBeVisible()
  })

  test('a failed 3D download leaves the still image', async ({ page }) => {
    await page.route(/DeskScene.*\.js/, (r) => r.abort())
    await page.goto('/')
    await page.waitForTimeout(1500)
    await expect(page.locator('[data-stage]')).toHaveAttribute('data-stage', 'still')
    await expect(page.getByRole('heading', { level: 1 })).toBeVisible()
    problems = problems.filter((p) => !/Failed to|DeskScene|ERR_FAILED/i.test(p))
  })
})

test.describe('motion', () => {
  // Everything that animates in must end fully shown. A heading that never arrives still counts as "visible" to other checks.
  for (const [path, width] of [['/', 1440], ['/', 390], ['/work/accesstrade', 1440], ['/work/pace', 390]]) {
    test(`nothing stays hidden after scrolling ${path} at ${width}px`, async ({ page }) => {
      await page.setViewportSize({ width, height: 900 })
      await page.goto(path)
      await page.evaluate(async () => {
        for (let y = 0; y < document.body.scrollHeight; y += 450) {
          scrollTo({ top: y, behavior: 'instant' })
          await new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(() => setTimeout(r, 70))))
        }
      })
      await page.waitForTimeout(4200)
      const stuck = await page.evaluate(() => [...document.querySelectorAll('main h1, main h2, main h3, main p, main li, main figure, main dd, main img')].filter((el) => {
        if (!el.offsetParent || el.closest('[aria-hidden="true"], [hidden], [data-stage], #top')) return false
        const words = [...el.querySelectorAll('.word-mask > *')]
        if (words.some((w) => Math.abs(w.getBoundingClientRect().top - w.parentElement.getBoundingClientRect().top) > 40)) return true
        for (let n = el; n && n.id !== 'main'; n = n.parentElement) {
          const s = getComputedStyle(n)
          if (Number(s.opacity) < 0.5 || (s.clipPath.startsWith('inset') && /inset\((?!0(%|px)?[ )])/.test(s.clipPath))) return true
        }
        return false
      }).map((el) => `${el.tagName} ${el.textContent.slice(0, 40)}`))
      expect(stuck).toEqual([])
    })
  }

  test('a project picture travels to its page, and reduced motion opens the page directly', async ({ page, browser }) => {
    const spy = () => {
      window.moves = 0
      const start = document.startViewTransition?.bind(document)
      if (start) document.startViewTransition = (fn) => { window.moves++; return start(fn) }
    }
    await page.addInitScript(spy)
    await page.goto('/')
    await page.getByRole('link', { name: 'Read case study about CodeMentor' }).click()
    await expect(page).toHaveURL(/\/work\/codementor$/)
    expect(await page.evaluate(() => window.moves)).toBe(1)

    const calm = await (await browser.newContext({ reducedMotion: 'reduce' })).newPage()
    await calm.addInitScript(spy)
    await calm.goto('http://localhost:4173/')
    await calm.getByRole('link', { name: 'Read case study about CodeMentor' }).click()
    await expect(calm).toHaveURL(/\/work\/codementor$/)
    expect(await calm.evaluate(() => window.moves)).toBe(0)
    await calm.context().close()
  })
})

test.describe('phone', () => {
  test.use({ viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true })

  test('starts with the still image, 3D is a choice, and the page scrolls over it', async ({ page }) => {
    const scripts = []
    page.on('request', (r) => /DeskScene/.test(r.url()) && scripts.push(r.url()))
    await page.goto('/')
    await expect(page.locator('[data-stage]')).toHaveAttribute('data-stage', 'still')
    await page.waitForTimeout(800)
    expect(scripts).toEqual([])
    await page.getByRole('button', { name: 'Turn on 3D' }).click()
    await expect(page.locator('[data-stage]')).toHaveAttribute('data-stage', 'webgl', { timeout: 20_000 })
    const box = await page.locator('canvas').boundingBox()
    const session = await page.context().newCDPSession(page)
    await session.send('Input.synthesizeScrollGesture', { x: box.x + box.width / 2, y: box.y + box.height / 2, yDistance: -300, gestureSourceType: 'touch', speed: 1200 })
    expect(await page.evaluate(() => scrollY)).toBeGreaterThan(150)
  })

  test('the menu opens, closes with Escape and leads to a section', async ({ page }) => {
    await page.goto('/')
    const button = page.getByRole('button', { name: 'Open menu' })
    await button.click()
    await page.keyboard.press('Escape')
    await expect(button).toHaveAttribute('aria-expanded', 'false')
    await button.click()
    await page.locator('#mobile-menu').getByRole('link', { name: 'Contact' }).click()
    await expect(page.getByRole('heading', { name: /Get in touch/ })).toBeInViewport()
  })
})

test.describe('navigation', () => {
  test.use(calm)

  test('a case study has its own address and Back returns to the same place', async ({ page }) => {
    await page.goto('/')
    const link = page.getByRole('link', { name: 'Read case study about Chatly' })
    await link.scrollIntoViewIfNeeded()
    const y = await page.evaluate(() => scrollY)
    await link.click()
    await expect(page).toHaveURL(/\/work\/chatly$/)
    await expect(page).toHaveTitle(/Chatly case study/)
    expect(await page.evaluate(() => scrollY)).toBe(0)
    await page.goBack()
    await expect.poll(() => page.evaluate(() => scrollY)).toBeGreaterThan(y - 60)
  })

  test('a case study opens the matching demo', async ({ page }) => {
    await page.goto('/work/codementor')
    await page.getByRole('link', { name: 'Try the demo' }).click()
    await expect(page.getByRole('tab', { name: /CodeMentor/ })).toHaveAttribute('aria-selected', 'true')
    await expect(page.getByRole('heading', { name: 'Engineering Lab' })).toBeInViewport()
  })

  test('old section links still work', async ({ page }) => {
    for (const [hash, heading] of [['projects', 'Selected work'], ['tech-stack', /Skills/], ['resume', /Experience/], ['about', 'About me']]) {
      await page.goto('about:blank')
      await page.goto(`/#${hash}`)
      await expect(page.getByRole('heading', { level: 2, name: heading })).toBeInViewport()
    }
  })

  test('an unknown address says so', async ({ page }) => {
    await page.goto('/work/nothing')
    await expect(page.getByRole('heading', { name: 'This page does not exist' })).toBeVisible()
  })

  test('ACCESSTRADE leads the hero, the work section and the experience list', async ({ page }) => {
    await page.goto('/')
    await expect(page.locator('.picker .key').first()).toHaveAttribute('aria-pressed', 'true')
    await expect(page.locator('.picker .key').first()).toHaveText('ACCESSTRADE')
    await expect(page.locator('#work h3').first()).toHaveText('ACCESSTRADE Global')
    await expect(page.locator('#experience h3').first()).toHaveText('ACCESSTRADE Global')
  })

  test('both current jobs say so in the hero, the work section and the experience list', async ({ page }) => {
    await page.goto('/')
    await expect(page.locator('#top').getByText('Working now, since Jun 2026')).toBeVisible()
    await expect(page.locator('#top').getByText('Working now, since Aug 2026')).toBeVisible()
    await expect(page.locator('#work').getByText('Working now')).toHaveCount(2)
    await expect(page.locator('#experience').getByText('Working now')).toHaveCount(2)
  })

  test('the text and the desk never overlap in the hero', async ({ page }) => {
    for (const [width, height] of [[1280, 720], [1440, 900], [1920, 1080], [2560, 1300]]) {
      await page.setViewportSize({ width, height })
      await page.goto('/')
      const gap = await page.evaluate(() => {
        const text = [...document.querySelectorAll('#top h1 span, #top p, #top li, #top .btn')].filter((e) => !e.closest('[data-stage]') && !e.closest('[aria-live]'))
        const picker = document.querySelector('.picker').parentElement.getBoundingClientRect()
        const right = Math.max(...text.map((e) => e.getBoundingClientRect().right))
        const still = document.querySelector('[data-stage] img').getBoundingClientRect()
        // The photo frame is the leftmost object, 11% into the still image.
        return { photo: still.left + still.width * 0.11 - right, picker: picker.left - Math.max(...text.filter((e) => e.getBoundingClientRect().bottom > picker.top).map((e) => e.getBoundingClientRect().right)) }
      })
      expect(gap.photo, `${width}px photo`).toBeGreaterThan(0)
      expect(gap.picker, `${width}px picker`).toBeGreaterThan(0)
    }
  })

  test('no link points to a CV file, and the skip link is the first stop', async ({ page }) => {
    await page.goto('/')
    expect(await page.locator('a[href$=".pdf"]').count()).toBe(0)
    await page.keyboard.press('Tab')
    await expect(page.getByRole('link', { name: 'Skip to content' })).toBeFocused()
  })
})

test.describe('lab', () => {
  test.use(calm)

  test('request: a slow service falls back, and a wrong account is refused', async ({ page }) => {
    await page.goto('/#lab')
    const p = page.locator('#panel-accesstrade')
    const step = p.getByRole('button', { name: 'Step', exact: true })
    await p.getByLabel('The orders service').selectOption('slow')
    for (let i = 0; i < 3; i++) await step.click()
    await expect(p.getByTestId('member-screen')).toContainText('Saved 10 minutes ago')
    await p.getByLabel('The sign-in belongs to').selectOption('other')
    await step.click()
    await expect(p.getByTestId('member-screen')).toContainText('belongs to another account')
    await expect(step).toBeDisabled()
    await p.getByRole('button', { name: 'Reset' }).click()
    await expect(p.getByLabel('The orders service')).toHaveValue('ok')
  })

  test('booking: a filled session sends the request back, then the new choice is recorded', async ({ page }) => {
    await page.goto('/?demo=pace#lab')
    const p = page.locator('#panel-pace')
    await p.getByRole('button', { name: '18:00 Strength' }).first().click()
    await p.getByRole('button', { name: '12:00 Running form' }).click()
    await p.getByRole('button', { name: 'Send 2 sessions to the coach' }).click()
    await p.getByRole('button', { name: 'Fill one session first' }).click()
    await p.getByRole('button', { name: 'Open the request' }).click()
    await expect(p.getByRole('button', { name: 'Approve' })).toBeDisabled()
    await p.getByRole('button', { name: 'Let the client choose again' }).click()
    await expect(p.getByRole('button', { name: /18:00 Strength \(full\)/ })).toBeDisabled()
    await p.getByRole('button', { name: '09:00 Long run' }).click()
    await p.getByRole('button', { name: 'Step', exact: true }).click()
    await p.getByRole('button', { name: 'Step', exact: true }).click()
    await p.getByRole('button', { name: 'Approve' }).click()
    await expect(p.getByTestId('coach-list')).toContainText('Wed 12:00')
    await expect(p.getByTestId('coach-list')).toContainText('Sat 09:00')
    await expect(p.getByTestId('coach-list')).not.toContainText('Mon 18:00')
    await p.getByRole('button', { name: 'Reset' }).click()
    await expect(p.getByTestId('client-status')).toHaveText('Choose one or more sessions.')
  })

  test('access: one request is allowed, another is refused, and Replay repeats it', async ({ page }) => {
    await page.goto('/?demo=codementor#lab')
    const p = page.locator('#panel-codementor')
    const step = p.getByRole('button', { name: 'Step', exact: true })
    for (let i = 0; i < 5; i++) await step.click()
    await expect(p.getByTestId('decision')).toContainText('Allow')
    await p.getByLabel('About which source').selectOption('pending')
    for (let i = 0; i < 3; i++) await step.click()
    await expect(p.getByTestId('decision')).toContainText('Deny')
    await p.getByRole('button', { name: 'Replay' }).click()
    await expect(p.getByTestId('decision')).toContainText('Allow', { timeout: 8000 })
    await expect(p.getByTestId('decision')).toContainText('Deny', { timeout: 8000 })
  })

  test('message: Read needs the reader, and receipts can be off', async ({ page }) => {
    await page.goto('/?demo=chatly#lab')
    const p = page.locator('#panel-chatly')
    const step = p.getByRole('button', { name: 'Step', exact: true })
    for (let i = 0; i < 3; i++) await step.click()
    await expect(step).toBeDisabled()
    await expect(p.getByTestId('message-status')).toHaveText('Sent')
    await p.getByRole('button', { name: 'Open the chat' }).click()
    await expect(p.getByTestId('message-status')).toHaveText('Read')
    await p.getByRole('button', { name: 'Reset' }).click()
    await p.getByLabel('Bình shares read receipts').uncheck()
    for (let i = 0; i < 3; i++) await step.click()
    await p.getByRole('button', { name: 'Open the chat' }).click()
    await expect(p.getByTestId('message-status')).toHaveText('Sent')
  })

  test('tabs move with the arrow keys', async ({ page }) => {
    await page.goto('/#lab')
    await page.getByRole('tab', { name: /Pace/ }).click()
    await page.keyboard.press('ArrowRight')
    await expect(page.getByRole('tab', { name: /CodeMentor/ })).toBeFocused()
    await expect(page.locator('#panel-codementor')).toBeVisible()
  })
})

test.describe('skills and projects', () => {
  test.use(calm)

  test('choosing a technology filters the projects, and the filter can be cleared', async ({ page }) => {
    await page.goto('/#skills')
    const rows = page.locator('#all-projects li h4')
    await expect(rows).toHaveCount(11)
    await page.getByRole('button', { name: /^Kafka/ }).click()
    await expect(rows).toHaveCount(2)
    await page.getByRole('button', { name: 'Show all' }).click()
    await expect(rows).toHaveCount(11)
    const row = page.getByRole('button', { name: /Aurora Hotel/ })
    await row.click()
    await expect(row).toHaveAttribute('aria-expanded', 'true')
    await expect(page.locator('#about-aurora').getByRole('link', { name: /Source on GitHub/ })).toBeVisible()
  })
})

test.describe('contact', () => {
  test.use(calm)
  const fill = async (page) => {
    await page.getByLabel('Your name').fill('Test')
    await page.getByLabel('Your email').fill('test@example.com')
    await page.getByRole('textbox', { name: 'Message' }).fill('Hello')
  }

  test('checks the fields before sending anything', async ({ page }) => {
    let calls = 0
    await page.route('https://api.web3forms.com/**', (r) => { calls++; return r.abort() })
    await page.goto('/#contact')
    await page.getByRole('button', { name: 'Send message' }).click()
    await expect(page.getByText('Enter your name.')).toBeVisible()
    await expect(page.getByLabel('Your name')).toBeFocused()
    expect(calls).toBe(0)
  })

  test('sends once, then confirms', async ({ page }) => {
    let calls = 0
    await page.route('https://api.web3forms.com/**', async (r) => {
      calls++
      await new Promise((done) => setTimeout(done, 400))
      await r.fulfill({ json: { success: true } })
    })
    await page.goto('/#contact')
    await fill(page)
    await page.locator('#contact form').evaluate((f) => { f.requestSubmit(); f.requestSubmit() })
    await expect(page.getByRole('button', { name: 'Sending' })).toBeDisabled()
    await expect(page.getByText('Message sent.')).toBeVisible()
    expect(calls).toBe(1)
  })

  test('says so when sending fails and keeps the text', async ({ page }) => {
    await page.route('https://api.web3forms.com/**', (r) => r.fulfill({ status: 500, json: { success: false } }))
    await page.goto('/#contact')
    await fill(page)
    await page.getByRole('button', { name: 'Send message' }).click()
    await expect(page.getByText(/The message was not sent/)).toBeVisible()
    await expect(page.getByRole('textbox', { name: 'Message' })).toHaveValue('Hello')
    problems = problems.filter((p) => !/status of 500/.test(p))
  })

  test('copies the email address', async ({ page, context }) => {
    await context.grantPermissions(['clipboard-read', 'clipboard-write'])
    await page.goto('/#contact')
    await page.getByRole('button', { name: 'Copy email' }).click()
    await expect(page.getByRole('button', { name: 'Copied' })).toBeVisible()
    expect(await page.evaluate(() => navigator.clipboard.readText())).toBe('giasinguyentran@gmail.com')
  })
})
