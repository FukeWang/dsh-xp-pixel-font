# XP pixel font

Keeps the Windows XP text look identical on every operating system by bundling a real 12 px pixel font and using it while the XP Luna theme is active.

## Why the theme's text differs between machines

The XP Luna theme does not ship a font. It only prepends names to the host's text stack:

```
Tahoma, "MS Sans Serif", "Microsoft Sans Serif", "WenQuanYi Zen Hei Sharp", "宋体", SimSun, ...
```

Whichever name exists on the machine wins:

- **Linux** usually resolves to *WenQuanYi Zen Hei Sharp* (文泉驿点阵正黑), a font with embedded bitmap strikes, so text looks like the old 点阵 bitmap.
- **Windows** has Tahoma and SimSun, and Edge renders both with ClearType outlines. `-webkit-font-smoothing: none` is ignored outside macOS, so the text looks smooth and modern instead of bitmap-like.

The same page therefore looks different depending on the installed fonts, which is exactly the mismatch this plugin removes.

## What it does

- Bundles **Fusion Pixel 12px Proportional** (OFL-1.1) and serves it from the Harness server at `/plugin/xp-pixel-font/font.woff2`.
- Injects an `@font-face` and puts that face first in `--dsh-font-family-text`, only while the XP Luna theme's own `<style data-xp-luna>` element is present.
- When the theme is disabled, or the host switches to dark mode (the theme removes its stylesheet), the override and the `@font-face` disappear immediately; the host fonts return. Other themes are never affected.
- Code blocks and the terminal keep their own font variables; only the UI text stack changes.

## Font license

Fusion Pixel Font, Copyright (c) 2022 TakWolf (<https://takwolf.com>), licensed under the SIL Open Font License 1.1. The complete license ships with the plugin as `LICENSE-OFL.txt` and is served at `/plugin/xp-pixel-font/license`. The font is based on <https://github.com/TakWolf/fusion-pixel-font> and was packaged through `@fontsource/fusion-pixel-12px-proportional-sc`.

## Limits

- The bundled face is designed on a 12 px grid. Text rendered at other sizes still looks pixel-styled, but only the exact 12 px sizes stay perfectly crisp; the XP theme uses 12 px for most chrome, so the important parts are sharp.
- The override is tied to the XP Luna theme's `data-xp-luna` style marker. If that theme renames its marker, the plugin stops overriding (text falls back to the theme's system stack) instead of breaking anything.
- This plugin changes the text face only. It does not change font sizes, spacing or the XP theme's other visuals.
