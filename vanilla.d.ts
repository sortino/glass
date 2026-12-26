export interface GlassOptions {
  finish?: 'regular' | 'clear' | 'color';
  color?: 'blue' | 'teal' | 'green' | 'orange' | 'red' | 'purple';
  optics?: 'touch' | 'mac';
  /** From -100 to 100. */
  frost?: number;
  /** From 0 to 100. */
  tint?: number;
}

export interface GlassActions {
  refresh(): void;
  reset(): void;
  pause(): void;
  play(): void;
}

export interface GlassRenderer extends GlassActions {
  set(options: GlassOptions): void;
  destroy(): void;
}

export function liquidGlass(host: HTMLElement, options?: GlassOptions & {
  source?: HTMLImageElement | HTMLCanvasElement;
  draggable?: boolean;
}): GlassRenderer;
