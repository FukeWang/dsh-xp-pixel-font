/**
 * Host half of the XP pixel font bundle.
 *
 * Serves the bundled Fusion Pixel 12px font and its OFL license from the plugin
 * package so the Client half can load it as a webfont from the same origin.
 * The font is a public asset; it carries no user data.
 */
import { readFile } from 'node:fs/promises'
import { fileURLToPath } from 'node:url'

export const name = 'xp-pixel-font'

const FONT_ROUTE = '/plugin/xp-pixel-font/font.woff2'
const LICENSE_ROUTE = '/plugin/xp-pixel-font/license'

export function apply(ctx) {
  const fontFile = fileURLToPath(new URL('./font.woff2', import.meta.url))
  const licenseFile = fileURLToPath(new URL('./LICENSE-OFL.txt', import.meta.url))
  let fontBuffer
  let licenseText

  const loadFont = async () => {
    fontBuffer ??= await readFile(fontFile)
    return fontBuffer
  }
  const loadLicense = async () => {
    licenseText ??= await readFile(licenseFile, 'utf8')
    return licenseText
  }

  // The route waits for the Web carrier, which may activate after this plugin
  // on a cold boot; resolving it once here would silently skip the route.
  ctx.inject(['webServer'], (webCtx) => {
    const webServer = webCtx.webServer

    webCtx.effect(
      () =>
        webServer.register({
          kind: 'exact',
          path: FONT_ROUTE,
          async handler(req, res) {
            if (req.method !== 'GET' && req.method !== 'HEAD') {
              res.writeHead(405, { 'content-type': 'text/plain; charset=utf-8' })
              res.end('method not allowed')
              return
            }
            try {
              const body = await loadFont()
              res.writeHead(200, {
                'content-type': 'font/woff2',
                'content-length': body.length,
                'cache-control': 'public, max-age=604800',
              })
              res.end(req.method === 'HEAD' ? undefined : body)
            } catch (error) {
              console.warn('[xp-pixel-font] could not read the bundled font:', error?.message ?? error)
              res.writeHead(500, { 'content-type': 'text/plain; charset=utf-8' })
              res.end('font unavailable')
            }
          },
        }),
      'xp-pixel-font: font route',
    )

    webCtx.effect(
      () =>
        webServer.register({
          kind: 'exact',
          path: LICENSE_ROUTE,
          async handler(req, res) {
            if (req.method !== 'GET' && req.method !== 'HEAD') {
              res.writeHead(405, { 'content-type': 'text/plain; charset=utf-8' })
              res.end('method not allowed')
              return
            }
            try {
              const text = await loadLicense()
              res.writeHead(200, {
                'content-type': 'text/plain; charset=utf-8',
                'content-length': Buffer.byteLength(text),
                'cache-control': 'public, max-age=604800',
              })
              res.end(req.method === 'HEAD' ? undefined : text)
            } catch (error) {
              console.warn('[xp-pixel-font] could not read the license:', error?.message ?? error)
              res.writeHead(500, { 'content-type': 'text/plain; charset=utf-8' })
              res.end('license unavailable')
            }
          },
        }),
      'xp-pixel-font: license route',
    )
  })
}
