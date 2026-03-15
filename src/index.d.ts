import { ForwardRefExoticComponent, RefAttributes, RefObject } from 'react'
import { GestureResponderHandlers } from 'react-native'
import { StyleProp, ViewStyle } from 'react-native'

type GlobalCompositeOperation =
  | 'source-over'    // Default: draw the new shape over existing content.
  | 'source-in'      // Show only the overlapping part of the new shape and existing content.
  | 'source-out'     // Show only the part of the new shape outside existing content.
  | 'source-atop'    // Show the new shape only where existing content already exists.
  | 'destination-over' // Draw existing content over the new shape.
  | 'destination-in'   // Show only the overlapping part of existing content and the new shape.
  | 'destination-out'  // Show only the part of existing content outside the new shape.
  | 'destination-atop' // Show existing content only where the new shape exists.
  | 'lighter'        // Add color values in overlapping regions.
  | 'copy'           // Show only the new shape and discard existing content.
  | 'xor'            // Make overlapping regions transparent.
  // --- Extended blend modes (partially supported in browsers) ---
  | 'multiply'       // Multiply colors.
  | 'screen'         // Invert, multiply, then invert again.
  | 'overlay'        // Combine multiply and screen.
  | 'darken'         // Keep the darker color.
  | 'lighten'        // Keep the lighter color.
  | 'color-dodge'    // Brighten the destination color to reflect the source color.
  | 'color-burn'     // Darken the destination color to reflect the source color.
  | 'hard-light'     // Multiply or screen depending on source color.
  | 'soft-light'     // Softer version of hard-light.
  | 'difference'     // Take the absolute difference between colors.
  | 'exclusion'      // Lower-contrast version of difference.
  | 'hue'            // Keep the source hue and combine the other channels.
  | 'saturation'     // Keep the source saturation and combine the other channels.
  | 'color'          // Keep source hue and saturation, combine luminosity.
  | 'luminosity'     // Keep source luminosity, combine hue and saturation.

interface CanvasGradient {
  addColorStop(offset: number, color: string): void
}

interface CanvasPattern {}

export type CanvasImageSource = Image | OffscreenCanvas

export class Path2D {
  constructor(path?: Path2D | string)
  addPath(path: Path2D, transform?: { a: number, b: number, c: number, d: number, e: number, f: number } | number[]): void
  closePath(): void
  moveTo(x: number, y: number): void
  lineTo(x: number, y: number): void
  arc(x: number, y: number, radius: number, startAngle: number, endAngle: number, anticlockwise?: boolean): void
  arcTo(x1: number, y1: number, x2: number, y2: number, radius: number): void
  bezierCurveTo(cp1x: number, cp1y: number, cp2x: number, cp2y: number, x: number, y: number): void
  quadraticCurveTo(cpx: number, cpy: number, x: number, y: number): void
  rect(x: number, y: number, width: number, height: number): void
  roundRect(x: number, y: number, width: number, height: number, radii: number): void
  ellipse(x: number, y: number, radiusX: number, radiusY: number, rotation: number, startAngle: number, endAngle: number, anticlockwise?: boolean): void
}

interface CanvasContext {
  // --- State management ---
  save(): void
  restore(): void

  // --- Transform operations ---
  translate(x: number, y: number): void
  scale(x: number, y?: number): void
  rotate(angle: number): void
  transform(a: number, b: number, c: number, d: number, e: number, f: number): void
  setTransform(a: number, b: number, c: number, d: number, e: number, f: number): void
  resetTransform(): void
  getTransform(): {
    a: number
    b: number
    c: number
    d: number
    e: number
    f: number
  }

  // --- Path operations ---
  beginPath(): void
  closePath(): void
  moveTo(x: number, y: number): void
  lineTo(x: number, y: number): void
  arc(x: number, y: number, radius: number, startAngle: number, endAngle: number, anticlockwise?: boolean): void
  arcTo(x1: number, y1: number, x2: number, y2: number, radius: number): void
  bezierCurveTo(cp1x: number, cp1y: number, cp2x: number, cp2y: number, x: number, y: number): void
  quadraticCurveTo(cpx: number, cpy: number, x: number, y: number): void
  rect(x: number, y: number, width: number, height: number): void
  roundRect(x: number, y: number, width: number, height: number, radii: number): void
  ellipse(x: number, y: number, radiusX: number, radiusY: number, rotation: number, startAngle: number, endAngle: number, anticlockwise?: boolean): void

  // --- Drawing methods ---
  fill(fillRule?: 'nonzero' | 'evenodd'): void
  fill(path: Path2D, fillRule?: 'nonzero' | 'evenodd'): void
  stroke(): void
  stroke(path: Path2D): void
  clip(fillRule?: 'nonzero' | 'evenodd'): void
  clip(path: Path2D, fillRule?: 'nonzero' | 'evenodd'): void
  isPointInPath(x: number, y: number, fillRule?: 'nonzero' | 'evenodd'): boolean
  isPointInPath(path: Path2D, x: number, y: number, fillRule?: 'nonzero' | 'evenodd'): boolean

  // --- Rectangle methods ---
  fillRect(x: number, y: number, width: number, height: number): void
  strokeRect(x: number, y: number, width: number, height: number): void
  clearRect(x: number, y: number, width: number, height: number): void

  // --- Text ---
  fillText(text: string, x: number, y: number, maxWidth?: number): void
  strokeText(text: string, x: number, y: number, maxWidth?: number): void
  measureText(text: string): {
    width: number
    actualBoundingBoxLeft: number
    actualBoundingBoxRight: number
    fontBoundingBoxAscent: number
    fontBoundingBoxDescent: number
  }

  // --- Image drawing ---
  drawImage(
    image: CanvasImageSource,
    dx: number, dy: number
  ): void
  drawImage(
    image: CanvasImageSource,
    dx: number, dy: number,
    dWidth: number, dHeight: number
  ): void
  drawImage(
    image: CanvasImageSource,
    sx: number, sy: number,
    sWidth: number, sHeight: number,
    dx: number, dy: number,
    dWidth: number, dHeight: number
  ): void

  // --- Stroke styles ---
  lineWidth: number
  lineCap: 'butt' | 'round' | 'square'
  lineJoin: 'miter' | 'round' | 'bevel'
  miterLimit: number
  setLineDash(segments: number[]): void
  getLineDash(): number[]
  lineDashOffset: number

  // --- Fill and stroke styles ---
  fillStyle: string | CanvasGradient | CanvasPattern
  strokeStyle: string | CanvasGradient | CanvasPattern
  globalAlpha: number
  shadowColor: string
  shadowBlur: number
  shadowOffsetX: number
  shadowOffsetY: number

  // --- Text styles ---
  font: string
  textAlign: 'left' | 'right' | 'center' | 'start' | 'end'
  textBaseline: 'top' | 'hanging' | 'middle' | 'alphabetic' | 'ideographic' | 'bottom'
  direction: 'ltr' | 'rtl' | 'inherit'

  // --- Compositing ---
  globalCompositeOperation: GlobalCompositeOperation

  // --- Gradients ---
  createLinearGradient(x0: number, y0: number, x1: number, y1: number): CanvasGradient
  createRadialGradient(
    x0: number, y0: number, r0: number,
    x1: number, y1: number, r1: number
  ): CanvasGradient
  createPattern(image: CanvasImageSource, repetition?: 'repeat' | 'repeat-x' | 'repeat-y' | 'no-repeat'): CanvasPattern

  // --- Pixel operations ---
  getImageData(
    sx: number,
    sy: number,
    sw: number,
    sh: number
  ): {
    width: number
    height: number
    data: Uint8ClampedArray
  }

  putImageData(
    imageData: {
      width: number
      height: number
      data: Uint8ClampedArray
    },
    dx: number,
    dy: number
  ): void
}

export class Image {
  src: string | number
  onload: ((event?: { type: 'load'; target: Image; currentTarget: Image }) => void) | null
  onerror: ((event?: { type: 'error'; target: Image; currentTarget: Image; error?: Error }) => void) | null
  onabort: ((event?: { type: 'abort'; target: Image; currentTarget: Image }) => void) | null
  alt: string
  complete: boolean
  currentSrc: string
  width: number
  height: number
  decode(): Promise<void>
  addEventListener(type: 'load' | 'error' | 'abort', listener: (event?: any) => void): void
  removeEventListener(type: 'load' | 'error' | 'abort', listener: (event?: any) => void): void
}

interface CanvasElement {
  width: number
  height: number
  getContext: (type: '2d') => CanvasContext
  createImageData: (width: number, height: number) => any
  toDataURL: (type?: string, encoderOptions?: number) => string
}

export interface CanvasRef {
  getCanvas: () => Promise<{
    canvas: CanvasElement,
    size: {
      width: number
      height: number
      x: number
      y: number
    }
  }>
}

export interface ClickEvent {
  type: 'touchstart' | 'touchmove' | 'touchend' | 'touchcancel' | 'click' | 'longpress'
  timeStamp: number
  nativeEvent: any
  pageX: number
  pageY: number
  clientX: number
  clientY: number
  target: {
    id: any
    dataset: Record<string, any>
  }
  currentTarget: {
    id: any
    dataset: Record<string, any>
  }
  detail: {
    x: number
    y: number
  }
  touches: Array<{
    identifier: number
    pageX: number
    pageY: number
    clientX: number
    clientY: number
    x: number
    y: number
  }>
  targetTouches: Array<{
    identifier: number
    pageX: number
    pageY: number
    clientX: number
    clientY: number
    x: number
    y: number
  }>
  changedTouches: Array<{
    identifier: number
    pageX: number
    pageY: number
    clientX: number
    clientY: number
    x: number
    y: number
  }>
  preventDefault(): void
  stopPropagation(): void
}

export interface UseClickableOptions {
  onClick?: (event: ClickEvent) => void
  onLongPress?: (event: ClickEvent) => void
  onTouchStart?: (event: ClickEvent) => void
  onTouchMove?: (event: ClickEvent) => void
  onTouchEnd?: (event: ClickEvent) => void
  onTouchCancel?: (event: ClickEvent) => void
  [key: string]: any
}

export const useCanvasRef: () => RefObject<CanvasRef | null>
export const useClickable: <T extends UseClickableOptions>(options: T) => Omit<T, 'onClick' | 'onLongPress' | 'onTouchStart' | 'onTouchMove' | 'onTouchCancel' | 'onTouchEnd'> & GestureResponderHandlers
export const defineCanvas: (canvas?: CanvasElement) => CanvasElement

export const defineCanvasContext: (ctx?: CanvasContext) => CanvasContext

interface CanvasProps {
  /**
   * Size change event.
   * Listen to this event and redraw your content inside the callback.
   * On React Native this can respond to any layout size change.
   * On mini program / H5 builds this is usually driven by window resize events.
   * It is not triggered on the initial layout, only on later layout updates.
   */
  onLayout?: (size: {
    width: number
    height: number
    x: number
    y: number
  }) => void

  /**
   * Enable SkiaPictureView rendering on React Native for better performance.
   * A fresh canvas is used after each synchronous render, so transform state
   * and drawing state are not preserved between renders.
   * Use this mode when:
   * 1. You always redraw the full frame instead of partial updates.
   * 2. All transforms are recalculated on every render.
   * 3. You do not rely on `clearRect()` preserving erase semantics, because
   *    picture mode always starts from a fresh canvas.
   */
  picture?: boolean

  style?: StyleProp<ViewStyle>
}

export const Canvas: ForwardRefExoticComponent<CanvasProps & RefAttributes<CanvasRef>>

export class OffscreenCanvas {
  constructor(width: number, height: number)
  width: number
  height: number
  getContext(type: '2d'): any
  createImageData: (width: number, height: number) => any
  toDataURL: (type?: string, encoderOptions?: number) => string
}
