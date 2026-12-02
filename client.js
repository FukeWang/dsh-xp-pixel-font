/**
 * Client half of the XP pixel font bundle.
 *
 * The XP Luna theme only lists system font families (Tahoma, SimSun, WenQuanYi
 * Zen Hei Sharp, ...). On Linux that stack lands on a bitmap face, but Windows
 * renders Tahoma/SimSun with ClearType outlines, so the XP text look silently
 * disappears there. This plugin bundles a real 12 px pixel font and takes over
 * the host text stack while the XP Luna theme is actually mounted (its style
 * element is present), so every platform shows the same pixel text. Removing
 * the theme, or switching the host to dark mode (the theme removes its style),
 * immediately restores the host fonts.
 */
window.__ModuleLoader__.load({
  id: 'dsh-xp-pixel-font',
  factory(require) {
    const React = require('react')
    const h = React.createElement

    const FONT_FAMILY = 'XP Pixel'
    const FONT_URL = '/plugin/xp-pixel-font/font.woff2?v=1'
    const THEME_MARKER = 'style[data-xp-luna], style[data-plugin="dsh-xp-luna"]'

    const CSS = `
@font-face {
  font-family: '${FONT_FAMILY}';
  src: url('${FONT_URL}') format('woff2');
  font-weight: 400;
  font-style: normal;
  font-display: swap;
}

/* The XP Luna theme sets this token on body without !important. This rule is
   rendered only while that theme's own style element exists, and it keeps the
   theme's remaining fallbacks after the bundled face. */
body {
  --dsh-font-family-text: '${FONT_FAMILY}', 'Fusion Pixel 12px Proportional zh_hans',
    Tahoma, 'MS Sans Serif', 'Microsoft Sans Serif', 'WenQuanYi Zen Hei Sharp',
    '宋体', SimSun, 'Songti SC', 'PingFang SC' !important;
}
`

    function themeIsActive() {
      return typeof document !== 'undefined' && document.querySelector(THEME_MARKER) !== null
    }

    function PixelFontStyle() {
      const [active, setActive] = React.useState(themeIsActive)

      React.useEffect(() => {
        const sync = () => setActive(themeIsActive())
        sync()
        const observer = new MutationObserver(sync)
        observer.observe(document.head, { childList: true })
        // The theme reacts to light/dark changes by adding or removing its own
        // style in <head>; childList covers both. A focus refresh covers any
        // mutation that happened while the page was hidden.
        window.addEventListener('focus', sync)
        return () => {
          observer.disconnect()
          window.removeEventListener('focus', sync)
        }
      }, [])

      if (!active) return null
      return h('style', { key: 'xp-pixel-font', 'data-xp-pixel-font': '' }, CSS)
    }

    return {
      inject: ['slots'],
      apply(ctx) {
        ctx.slots.inject('shell.overlay', () =>
          ctx.slots.register(
            { name: 'shell.overlay', id: 'xp-pixel-font', order: -20 },
            PixelFontStyle,
          ),
        )
      },
    }
  },
})
