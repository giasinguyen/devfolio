// Redraws the images that are made from the site itself. Run it after changing the desk
// scene, a featured project image or the hero:
//   npm run dev -- --port 5199   (in one terminal)
//   node scripts/capture.mjs     (in another)
import { chromium } from '@playwright/test'
import { writeFile } from 'node:fs/promises'

const base = process.env.BASE_URL ?? 'http://localhost:5199'
const browser = await chromium.launch({ channel: 'chrome' })

async function open(width, height, scale = 1) {
  const page = await browser.newPage({ viewport: { width, height }, deviceScaleFactor: scale })
  await page.goto(base)
  await page.locator('[data-stage="webgl"]').waitFor({ timeout: 20000 })
  await page.waitForTimeout(600)
  return page
}

// Chrome does the WebP encoding, so no image library is needed.
async function save(page, png, file, [width, height] = [], type = 'image/webp') {
  const data = await page.evaluate(async ([b64, w, h, mime]) => {
    const bitmap = await createImageBitmap(await (await fetch(`data:image/png;base64,${b64}`)).blob())
    const canvas = Object.assign(document.createElement('canvas'), { width: w ?? bitmap.width, height: h ?? bitmap.height })
    canvas.getContext('2d').drawImage(bitmap, 0, 0, canvas.width, canvas.height)
    return canvas.toDataURL(mime, 0.86).split(',')[1]
  }, [png.toString('base64'), width, height, type])
  await writeFile(file, Buffer.from(data, 'base64'))
}

async function posters() {
  const page = await open(1600, 1000)
  await page.addStyleTag({ content: `
    html, body, #root, main, section, section div { background: transparent !important; }
    header, footer, section:not(:first-child), h1, p, ul, a, button { visibility: hidden !important; }
    [data-stage] { position: fixed !important; inset: 0; z-index: 99; }
    [data-stage] > img { display: none; }
  ` })
  await page.waitForTimeout(500)
  for (const slug of ['pace', 'codementor', 'chatly']) {
    await page.evaluate((name) => [...document.querySelectorAll('.key')].find((b) => b.textContent.trim() === name).click(), { pace: 'Pace', codementor: 'CodeMentor', chatly: 'Chatly' }[slug])
    await page.waitForTimeout(900)
    await save(page, await page.screenshot({ omitBackground: true }), `public/media/desk-${slug}.webp`)
  }
}

async function pictures() {
  const page = await open(1440, 900, 1.25)
  const png = await page.screenshot({ clip: { x: 0, y: 0, width: 1440, height: 810 } })
  await save(page, png, 'public/media/work/devfolio-1600.webp', [1600, 900])
  await save(page, png, 'public/media/work/devfolio-800.webp', [800, 450])
}

async function share() {
  const page = await open(1200, 694)
  await page.addStyleTag({ content: 'header { display: none !important } .sticky { top: 0 !important; height: 630px !important }' })
  await page.waitForTimeout(500)
  await save(page, await page.screenshot({ clip: { x: 0, y: 0, width: 1200, height: 630 } }), 'public/media/share.jpg', [], 'image/jpeg')
}

await Promise.all([posters(), pictures()])
await share()
await browser.close()
