export const SNOW = { width: 460, height: 176 }

const smooth = (t: number) => t * t * (3 - 2 * t)

/** Height of the snow at `x` pixels from the outer edge, before the rough top is added. */
export function snowHeight(x: number, scale: number) {
  const t = Math.min(1, Math.max(0, (x / scale - 40) / 165))
  return 40 * scale * (1 - smooth(t))
}

/** Phones get smaller mounds. */
export const snowScale = (pageWidth: number) => (pageWidth < 700 ? 0.6 : 1)
