import type {
  ButtonHTMLAttributes, ForwardRefExoticComponent, HTMLAttributes,
  ImgHTMLAttributes, RefAttributes
} from 'react';
import type { GlassActions, GlassOptions } from './vanilla.js';

export type { GlassOptions } from './vanilla.js';
export interface GlassHandle extends GlassActions {
  readonly element: HTMLDivElement | null;
}

export interface GlassProps extends Omit<HTMLAttributes<HTMLDivElement>, 'color' | 'draggable'>, GlassOptions {
  /** Omit when supplying an image or canvas with data-glass-source. */
  src?: string;
  alt?: string;
  crossOrigin?: ImgHTMLAttributes<HTMLImageElement>['crossOrigin'];
  /** Allow all controls to move with the pointer or keyboard. */
  draggable?: boolean;
}

export interface GlassButtonProps extends Omit<ButtonHTMLAttributes<HTMLButtonElement>, 'draggable'> {
  /** Allow this button to move with the pointer or keyboard. */
  draggable?: boolean;
}

export const Glass: ForwardRefExoticComponent<GlassProps & RefAttributes<GlassHandle>>;
export const GlassButton: ForwardRefExoticComponent<GlassButtonProps & RefAttributes<HTMLButtonElement>>;
