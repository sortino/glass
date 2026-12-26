# Sortino’s Glass

The most accurate Liquid Glass for the browser. Use it with React or plain JavaScript.

Drag a button across a photo and watch the image bend at the rim. The label stays sharp because the button is HTML.

[![Three glass controls over moving light](https://raw.githubusercontent.com/sortino/glass/main/preview.jpg)](https://sortino.co/writing/liquid-glass-on-the-web#react)

[Try the React example](https://sortino.co/writing/liquid-glass-on-the-web#react) · [Try all three finishes](https://sortino.co/ai/#liquid-glass) · [Read the benchmarks](https://sortino.co/writing/liquid-glass-on-the-web)

Sortino’s Glass came closest to Apple in all 3,256 comparisons. The average color match was 99.63% across 2,376 Mac controls and 98.64% across 880 iPhone controls.

## React

Install the tagged release from GitHub in a React 18 or 19 web app. The package includes TypeScript declarations and uses your app’s copy of React.

```sh
npm i github:sortino/glass#v1.0.1
```

Save this as `Photo.jsx`. Render `<Photo src="/kyoto.webp" />` with an image from your site.

```jsx
'use client'

import { useState } from 'react'
import { Glass, GlassButton } from 'sortino-glass'

export default function Photo({ src }) {
  const [saved, setSaved] = useState(false)

  return (
    <Glass src={src} draggable
      finish={saved ? 'color' : 'clear'}>
      <GlassButton
        aria-pressed={saved}
        onClick={() => setSaved(!saved)}>
        {saved ? 'Saved' : 'Save'}
      </GlassButton>
    </Glass>
  )
}
```

Drag Save, then click it. The finish changes from Clear to blue without resetting the button’s position. This example keeps the saved state in memory. Connect the click handler to your app to keep it after a reload.

## Props

`Glass` renders a div. Each `GlassButton` renders a native button with `type="button"` by default. Pass through button props like `disabled`, `onClick`, `aria-label`, `className` and `style`. The button ref points to the HTML button.

| Prop on `Glass` | Default | What it does |
| --- | --- | --- |
| `src` | No image | Fills the stage with a centered, cover-sized image. Omit it when providing your own source below. |
| `alt` | `""` | Describes the image if it conveys information. |
| `crossOrigin` | Unset | Use `"anonymous"` for an image hosted on another origin that allows CORS. |
| `finish` | `"clear"` | Choose `"regular"` for softer detail, `"clear"` for a gentle blur or `"color"` for tinted glass. |
| `color` | `"blue"` | Choose `"blue"`, `"teal"`, `"green"`, `"orange"`, `"red"` or `"purple"` for the Color finish. |
| `optics` | `"touch"` | Switch to `"mac"` for the Mac rim and system appearance. |
| `frost` | `0` | Adjust the blur from −100 to 100. |
| `tint` | `0` | Adjust the neutral tint from 0 to 100. |
| `draggable` | `false` | Let all the controls move. Set it on one `GlassButton` instead to move just that button. |

Put several controls in the same `Glass` to share a WebGL 2 canvas. You can use your own button or link with `data-glass-control`. Keep controls in a single layer with room to move. The renderer samples one image or canvas. It cannot sample arbitrary HTML behind a button.

The stage centers its children and starts at a minimum height of 16rem. Use `style` to change the layout, spacing, padding and corner radius. Leave the button’s background, text color and drag transform to the renderer. Use `currentColor` for icons.

### Canvas and refs

For a custom background, omit `src` and place an `<img data-glass-source />` or `<canvas data-glass-source />` before the controls. Set its style to `{ position: 'absolute', inset: 0, width: '100%', height: '100%', objectFit: 'cover' }`. After drawing, call `stage.current?.refresh()`.

Pass `ref={stage}` to `Glass`. In TypeScript, import `type GlassHandle` from `sortino-glass` and create the ref with `useRef<GlassHandle>(null)`. The handle exposes `element`, `refresh()`, `reset()`, `pause()` and `play()`. React handles setup and cleanup. Adding or removing controls or changing which ones can move rebuilds the stage and resets their positions.

## Plain JavaScript

[Download the library and offline example](https://sortino.co/ai/components/sortinos-glass.zip). If you already installed the package, use `import { liquidGlass } from 'sortino-glass/vanilla'`. That entry works without React.

Open `example.html` in a browser to try Regular, Clear and Color. Drag the button, use the arrow keys or press Home to return it to the center. Tap the heart to toggle it. The example embeds the renderer so it works offline. For a standalone page, copy `liquid-glass.js` or its production build, `liquid-glass.min.js`. Keep the comment at the top of the file.

### Add a control

Place the module beside your page and serve both over HTTP. Replace `photo.jpg` with your own image.

```html
<style>
  .photo { position: relative; display: grid; place-items: center; min-height: 360px }
  .photo img { position: absolute; inset: 0; width: 100%; height: 100%; object-fit: cover }
  .photo button { font: 500 20px system-ui; line-height: 1.25; padding: .75em calc(1em + .2146 * (.75em + .5lh)); border: 0; border-radius: calc(.75em + .5lh); cursor: pointer }
  .photo button:focus-visible { outline: 2px solid currentColor; outline-offset: 4px }
</style>
<div class="photo">
  <img data-glass-source src="photo.jpg" alt="">
  <button data-glass-control type="button" aria-pressed="false">Favorite</button>
</div>
<script type="module">
  import { liquidGlass } from './liquid-glass.js'
  const photo = document.querySelector('.photo')
  const glass = liquidGlass(photo, { finish: 'clear', draggable: true })
  const button = photo.querySelector('button')
  button.onclick = () => {
    const saved = button.getAttribute('aria-pressed') !== 'true'
    button.setAttribute('aria-pressed', String(saved))
    button.textContent = saved ? 'Saved' : 'Favorite'
  }
</script>
```

## Drag and release

Set `draggable: true` when you create the stage, or add `data-glass-draggable` to individual glass buttons. Leave it off for controls that should stay in place or use their own gestures. Other controls keep their usual gestures. Keep them in a single layer with room to move. Avoid CSS transforms and transitions on the buttons themselves. Put animations on a child element.

Drag to move a control. It stretches with the stroke and settles where you let go. Arrow keys move it by 10 pixels. Hold Shift for a larger step. Home returns it to its layout position if the space is free. A drag leaves the button’s action alone. Click, tap, Space and Enter still activate it.

With reduced motion enabled, controls move directly without stretching or bouncing. `glass.reset()` returns all controls to their layout positions and keeps the finish and color. `glass.destroy()` removes the listeners and restores the original styles.

## Adjust the glass

- `glass.set({ optics: 'mac', finish: 'regular' })` uses the Mac rim and follows the system appearance. Pass `optics: 'mac'` at setup to start there. Switch back with `glass.set({ optics: 'touch' })`. Touch is the default.
- `glass.set({ finish: 'regular' })` bends a faint image along the rim over a softer field of color. In Touch mode, the shader samples fine parallel lines at a higher resolution to keep the blur even as the glass moves. Regular glass diffuses nearby colors across larger surfaces. In dark mode, bright text behind the glass comes through with less contrast. Use `'clear'` for a fine highlight and gentle blur. The image bends further around panel corners while the outline follows your CSS radius. In Touch mode Regular follows the system appearance and Clear chooses light or dark lettering for each background. Use currentColor for icons and let the button inherit its ink from the renderer.
- `glass.set({ finish: 'color', color: 'teal' })` keeps the background visible even at full tint. Choose blue, teal, green, orange, red or purple.
- `glass.set({ frost: 15, tint: 10 })` adjusts frost from −100 to 100 and tint from 0 to 100. Both start at 0.
- `glass.refresh()` updates the sampled pixels after you redraw a canvas or reposition a control. The renderer handles image loads and resizes.
- `glass.pause()` and `glass.play()` suspend and resume updates. Call `glass.destroy()` before removing the stage.

Keep text and icons in real HTML controls. Give the stage a centered, cover-sized image or canvas. All its controls share a WebGL 2 layer. For a remote image, set `crossorigin="anonymous"` and serve the image with CORS enabled. If WebGL 2 cannot sample the image, Color uses a translucent fill and the other finishes use solid fills. Reduced transparency, increased contrast and forced colors keep the solid fallback.

[Component and updates](https://sortino.co/ai/#liquid-glass) · [How I tested it](https://sortino.co/writing/liquid-glass-on-the-web)

## License

MIT. Use Sortino’s Glass in anything, and keep the license comment in bundled and minified copies. The comment names Joshua Sortino and links to [sortino.co](https://sortino.co).

If Sortino’s Glass is useful to you, star the repository on [GitHub](https://github.com/sortino/glass). Stars help other people find the glass.

Liquid Glass is Apple’s design language. Sortino’s Glass is an independent project and is not affiliated with Apple.

© 2026 Joshua Sortino
