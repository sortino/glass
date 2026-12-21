# Sortino’s Glass

Liquid Glass for the web in a single file. Sortino’s Glass came closest to Apple on all 2,376 Mac controls I tested, with a 99.63% average color match.

[![Three glass controls over moving light](preview.jpg)](https://sortino.co/writing/liquid-glass-on-the-web)

[Try the glass](https://sortino.co/ai/#liquid-glass) · [How I tested the glass](https://sortino.co/writing/liquid-glass-on-the-web)

## Try the example

Open `example.html` in a browser to try Regular, Clear and Color. Drag the button, use the arrow keys or press Home to return it to the center. Tap the heart to toggle it. The example embeds the renderer so it works offline. Your project only needs `liquid-glass.js`. `liquid-glass.min.js` is the same module, minified for production. Keep the license comment at the top of the file.

## Add a control

Place the module beside your page and serve both over HTTP. Replace `photo.jpg` with your own image.

```html
<style>
  .photo { position: relative; display: grid; place-items: center; min-height: 360px }
  .photo img { position: absolute; inset: 0; width: 100%; height: 100%; object-fit: cover }
  .photo button { font: 500 20px system-ui; padding: 16px 28px; border: 0; border-radius: 999px; cursor: pointer }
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

Sortino’s Glass is free to use and modify under the [Sortino’s Glass License](LICENSE). Each product that uses the glass shows the credit “Sortino’s Glass by Joshua Sortino” with a link to [github.com/sortino/glass](https://github.com/sortino/glass). A footer, a credits page or an acknowledgments screen works.

The same terms apply when an AI agent or coding tool copies the file for you. [AGENTS.md](AGENTS.md) tells the tool what to do.

If Sortino’s Glass is useful to you, star the repository on GitHub. A star is welcome and never required.

Liquid Glass is Apple’s design language. Sortino’s Glass is an independent project and is not affiliated with Apple.

© 2026 Joshua Sortino
