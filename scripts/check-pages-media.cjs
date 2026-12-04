const assert = require('node:assert/strict')
const { readdirSync } = require('node:fs')
const { join } = require('node:path')

const photoFiles = readdirSync(join(__dirname, '../public/media')).filter(name => /\.webp$/i.test(name))
const viewports = [
  { name: 'Escritorio', width: 1440, height: 900, cover: 'costa-pacifico.webp' },
  { name: 'Móvil', width: 390, height: 844, cover: 'costa-movil.webp' },
]

async function loadHome(page, url, cover) {
  const attempts = 8
  for (let attempt = 1; attempt <= attempts; attempt++) {
    try {
      const response = await page.goto(url, { waitUntil: 'domcontentloaded', timeout: 15000 })
      assert.ok(response?.ok(), `La portada respondió con HTTP ${response?.status()}`)
      const image = page.locator('.hero-landscape img')
      await image.waitFor({ timeout: 8000 })
      await page.waitForFunction(expected => {
        const hero = document.querySelector('.hero-landscape img')
        return hero?.naturalWidth > 0 && hero.currentSrc.endsWith('/' + expected)
      }, cover, { timeout: 8000 })
      return
    } catch (error) {
      if (attempt === attempts) throw error
      await new Promise(resolve => setTimeout(resolve, 4000))
    }
  }
}

async function verifyMedia(browser, url, route) {
  assert.ok(photoFiles.length, 'Hay fotografías WebP en public/media')
  const base = new URL(url.endsWith('/') ? url : url + '/')
  for (const viewport of viewports) {
    const mobile = viewport.width < 600
    const context = await browser.newContext({
      viewport: { width: viewport.width, height: viewport.height },
      isMobile: mobile,
      hasTouch: mobile,
      deviceScaleFactor: 1,
      reducedMotion: 'reduce',
    })
    try {
      await route?.(context)
      const page = await context.newPage()
      await loadHome(page, base.href, viewport.cover)
      const errors = await page.evaluate(async ({ photos, prefix }) => {
        const failures = []
        for (let start = 0; start < photos.length; start += 5) {
          await Promise.all(photos.slice(start, start + 5).map(async name => {
            try {
              const result = await fetch(new URL('media/' + name, prefix))
              if (!result.ok) throw new Error('HTTP ' + result.status)
              if (!result.headers.get('content-type')?.startsWith('image/webp')) throw new Error('tipo de archivo incorrecto')
              const image = await createImageBitmap(await result.blob())
              image.close()
            } catch (error) {
              failures.push(name + ' ' + error.message)
            }
          }))
        }
        return failures
      }, { photos: photoFiles, prefix: base.href })
      assert.deepEqual(errors, [])
      await page.goto(new URL('#album/fotos-de-la-demostracion', base).href)
      await page.getByRole('heading', { name: 'Fotos de la demostración', level: 1, exact: true }).waitFor()
      const thumbnails = page.locator('.memory-mosaic .media-cover img')
      await thumbnails.last().scrollIntoViewIfNeeded()
      await thumbnails.last().waitFor()
      assert.equal(await thumbnails.count(), 3)
      assert.deepEqual(await thumbnails.evaluateAll(images => images.map(img => new URL(img.src).pathname.split('/').pop())), [
        'tarde-de-colores-mini.webp', 'manana-en-la-playa-mini.webp', 'noche-estrellada-mini.webp',
      ])
      for (const image of await thumbnails.all()) {
        await image.scrollIntoViewIfNeeded()
        await image.evaluate(img => img.decode())
      }
      await page.getByRole('button', { name: 'Abrir Del cielo estrellado a la cumbre' }).click()
      const viewer = page.locator('.viewer-visual img')
      for (const file of ['noche-estrellada', 'sendero-con-linterna', 'amanecer-en-los-cerros', 'grupo-en-la-cumbre']) {
        if (file !== 'noche-estrellada') {
          await page.locator('.viewer-thumbnails button').nth(['noche-estrellada', 'sendero-con-linterna', 'amanecer-en-los-cerros', 'grupo-en-la-cumbre'].indexOf(file)).click()
        }
        await page.waitForFunction(name => {
          const image = document.querySelector('.viewer-visual img')
          return image?.naturalWidth > 0 && image.src.endsWith('/' + name + '.webp')
        }, file)
        await viewer.waitFor()
      }
      assert.equal(await page.evaluate(() => document.documentElement.scrollWidth), viewport.width)
      console.log(`${viewport.name} · ${viewport.width} px · ${photoFiles.length} WebP, portada, miniaturas y visor.`)
    } finally {
      await context.close()
    }
  }
}

module.exports = { verifyMedia }

if (require.main === module) {
  const { chromium } = require('playwright')
  ;(async () => {
    const browser = await chromium.launch()
    try {
      await verifyMedia(browser, process.argv[2])
    } finally {
      await browser.close()
    }
  })().catch(error => {
    console.error(error)
    process.exitCode = 1
  })
}
