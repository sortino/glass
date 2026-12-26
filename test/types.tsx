import { createRef } from 'react';
import { Glass, GlassButton, type GlassHandle, type GlassOptions } from 'sortino-glass';
import { liquidGlass } from 'sortino-glass/vanilla';

const stage = createRef<GlassHandle>();
const button = createRef<HTMLButtonElement>();
const options = { finish: 'color', optics: 'mac', color: 'teal' } satisfies GlassOptions;

<Glass ref={stage} src="/photo.webp" alt="Kyoto" draggable {...options}>
  <GlassButton ref={button} onClick={event => event.currentTarget.focus()}>Save</GlassButton>
</Glass>;
stage.current?.refresh();
button.current?.click();
const renderer = liquidGlass(document.body, { ...options, draggable: true });
renderer.set({ frost: 15 });
renderer.destroy();

// @ts-expect-error Unsupported finishes are caught before rendering.
<Glass finish="matte" />;
// @ts-expect-error Only the six pigments in the renderer are supported.
<Glass color="pink" />;
