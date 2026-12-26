'use client';

/*! @license MIT
 * Sortino’s Glass. Copyright (c) 2026 Joshua Sortino. https://sortino.co
 * Like the glass? Star https://github.com/sortino/glass
 */
import { createElement, forwardRef, useEffect, useImperativeHandle, useLayoutEffect, useRef } from 'react';
import { liquidGlass } from './liquid-glass.min.js';

const useClientLayoutEffect = typeof document === 'undefined' ? useEffect : useLayoutEffect;
const stageStyle = {
  position: 'relative', overflow: 'hidden', minHeight: '16rem',
  display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '12px'
};
const cover = {
  position: 'absolute', inset: 0, width: '100%', height: '100%',
  objectFit: 'cover', objectPosition: 'center', pointerEvents: 'none'
};

// The renderer takes a snapshot of the source and controls when it starts.
// Keep it through state and label changes, including changes inside a child
// component. Rebind only when the set of elements or their gestures changes.
function mount(host) {
  let glass, settings, source;
  let controls = [];
  let paused = false;
  function sync() {
    const nextSource = host.querySelector('[data-glass-source]');
    const next = Array.from(host.querySelectorAll('[data-glass-control]'), el => ({
      el, drag: settings.draggable || el.hasAttribute('data-glass-draggable')
    }));
    if (source === nextSource && next.length === controls.length &&
        next.every(({ el, drag }, i) => controls[i].el === el && controls[i].drag === drag)) return;
    glass?.destroy();
    source = nextSource;
    controls = next;
    glass = source && controls.length ? liquidGlass(host, settings) : null;
    if (paused) glass?.pause();
  }
  const observer = new MutationObserver(sync);
  observer.observe(host, {
    subtree: true, childList: true,
    attributeFilter: ['data-glass-source', 'data-glass-control', 'data-glass-draggable']
  });
  return {
    update(next) {
      const gesturesChanged = !settings || next.draggable !== settings.draggable;
      settings = next;
      if (gesturesChanged) sync();
      glass?.set(next);
    },
    refresh() { glass?.refresh(); },
    reset() { glass?.reset(); },
    pause() { paused = true; glass?.pause(); },
    play() { paused = false; glass?.play(); },
    destroy() { observer.disconnect(); glass?.destroy(); }
  };
}

export const Glass = forwardRef(function Glass({
  src, alt = '', crossOrigin, finish = 'clear', color = 'blue', optics = 'touch',
  frost = 0, tint = 0, draggable = false, children, style, ...props
}, ref) {
  const host = useRef(null);
  const stage = useRef(null);
  useClientLayoutEffect(() => {
    stage.current = mount(host.current);
    return () => {
      stage.current.destroy();
      stage.current = null;
    };
  }, []);
  useClientLayoutEffect(() => {
    stage.current.update({ finish, color, optics, frost, tint, draggable });
  }, [finish, color, optics, frost, tint, draggable]);
  useImperativeHandle(ref, () => ({
    get element() { return host.current; },
    refresh() { stage.current?.refresh(); },
    reset() { stage.current?.reset(); },
    pause() { stage.current?.pause(); },
    play() { stage.current?.play(); }
  }), []);
  return createElement('div', { ...props, ref: host, style: { ...stageStyle, ...style } },
    src ? createElement('img', {
      'data-glass-source': '', alt, crossOrigin, src, draggable: false, style: cover
    }) : null,
    children
  );
});

const buttonStyle = {
  position: 'relative', appearance: 'none', border: 0, background: '#232323', color: 'white',
  font: 'inherit', lineHeight: 1.25, fontWeight: 500,
  padding: '.75em calc(1em + .2146 * (.75em + .5lh))',
  borderRadius: 'calc(.75em + .5lh)'
};

export const GlassButton = forwardRef(function GlassButton({
  type = 'button', draggable = false, style, ...props
}, ref) {
  return createElement('button', {
    ...props, ref, type,
    'data-glass-control': '',
    'data-glass-draggable': draggable ? '' : undefined,
    style: { ...buttonStyle, cursor: props.disabled ? 'default' : 'pointer', ...style }
  });
});
