import { BLUE, circle, ellipse, f, GREEN, INK, line, moving, ORANGE, oval, PAPER, PINK, rect, roundRect, shade, shape, SKY, STEEL, turning, WHITE, YELLOW } from '../draw'
import { face } from '../moods'
import type { Icon } from './types'

const SELECTION = '#1E7BFF'
const WOOD = '#E2AE72'
const HUES = [ORANGE, '#FF9A2E', YELLOW, '#8FD14F', GREEN, SKY, BLUE, '#8D7BF0', PINK]

const wedge = (i: number, x: number, y: number, r: number) => {
  const point = (at: number) => {
    const angle = (at / HUES.length) * Math.PI * 2 - Math.PI / 2
    return `${f(x + Math.cos(angle) * r)} ${f(y + Math.sin(angle) * r)}`
  }
  return `M${x} ${y}L${point(i)}A${r} ${r} 0 0 1 ${point(i + 1)}z`
}

export const DESIGN_ICONS: readonly Icon[] = [
  {
    title: 'Pen tool',
    draw: (paint, { main, second }, mood) =>
      line('M8 104C22 60 98 128 114 78', 4, second, 'class="dash" stroke-dasharray="7 6"') +
      paint.body('M60 -4C70 14 100 34 98 58Q96 70 84 82H36Q24 70 22 58C20 34 50 14 60 -4z', main) +
      line('M60 2V17', 3, shade(main, -0.5)) +
      paint.part(oval(60, 21, 4.5), PAPER) +
      paint.body(roundRect(32, 80, 56, 20, 6), second) +
      line('M44 86v8M54 86v8M66 86v8M76 86v8', 2.4, shade(second, -0.35)) +
      paint.part(roundRect(2, 98, 13, 13, 2), WHITE, { bordered: true }) +
      paint.part(roundRect(107, 71, 13, 13, 2), WHITE, { bordered: true }) +
      paint.shine('M31 58Q32 42 44 30') +
      face(paint, mood, 60, 49, 8.5, { lid: shade(main, -0.22), drop: 1.6, markX: 90, markY: 26 }),
  },
  {
    title: 'Palette',
    draw: (paint, _colors, mood) => {
      const blobs = [
        [27, 42, ORANGE],
        [44, 24, YELLOW],
        [68, 20, GREEN],
        [91, 33, BLUE],
        [22, 64, PINK],
      ] as const
      return (
        paint.body('M60 8C92 8 116 30 114 60C112 80 94 78 86 84C78 92 90 108 62 110C28 112 6 88 6 58C6 30 30 8 60 8z', WOOD) +
        line('M22 82q8 12 22 17M98 32q7 8 8 18', 2.6, '#B97F43') +
        blobs
          .map(([x, y, color], i) =>
            moving('blob', paint.part(`M${x - 9} ${y}q-1 -9 8 -9q10 -2 10 8q1 9 -9 10q-9 0 -9 -9z`, color) + ellipse(x - 3, y - 4, 2.6, 1.6, WHITE, -30), i),
          )
          .join('') +
        circle(76, 95, 6.5, shade(WOOD, -0.5)) +
        face(paint, mood, 62, 55, 9.5, { lid: shade(WOOD, -0.2) })
      )
    },
  },
  {
    title: 'Selected frame',
    draw: (paint, { main, second }, mood) => {
      const handles = [8, 104].flatMap((y) => [8, 58, 108].map((x) => ({ x, y: y === 8 ? 10 : y })))
      return (
        paint.body(roundRect(16, 18, 84, 78, 6), main) +
        paint.part(roundRect(23, 25, 70, 12, 3), shade(main, 0.5)) +
        shape(roundRect(27, 29.5, 26, 3.5, 1.7), shade(main, -0.35)) +
        `<path d="M8 10H108V104H8z" fill="none" stroke="${SELECTION}" stroke-width="2.6"/>` +
        handles.map(({ x, y }) => paint.part(roundRect(x - 4.5, y - 4.5, 9, 9, 1.5), WHITE, { bordered: true })).join('') +
        rect(36, 108, 44, 11, 3, SELECTION) +
        line('M43 113.5h9M57 113.5h2M64 113.5h9', 2.6, WHITE) +
        face(paint, mood, 58, 59, 10, { lid: shade(main, -0.22), markX: 92, markY: 44 }) +
        moving('cursor', paint.part('M92 78L118 90L106 94L101 106z', second, { bordered: true }))
      )
    },
  },
  {
    title: 'Text',
    draw: (paint, { main, second }, mood) =>
      paint.body(roundRect(8, 8, 104, 100, 16), main) +
      line('M16 40H104M16 87H104', 1.8, shade(main, -0.32), 'stroke-dasharray="4 4"') +
      paint.part('M22 15H98V35H88Q87 27 78 27H71V36H49V27H42Q33 27 32 35H22z', PAPER) +
      paint.part('M50 88H70V93Q71 98 79 98V102H41V98Q49 98 50 93z', PAPER) +
      face(paint, mood, 59, 58, 8.2, { lid: shade(main, -0.22), gap: 18, markX: 98, markY: 52 }) +
      moving('caret', rect(101, 18, 3.6, 70, 1.8, second)),
  },
  {
    title: 'Pencil',
    draw: (paint, { main, second }, mood) =>
      line('M8 108q14 -10 26 0t26 0t24 -2', 3.6, second, 'class="scribble" pathLength="100"') +
      paint.transformed('rotate(18 60 56)', () =>
        [
          paint.body('M36 78L60 112L84 78z', '#F1CF9C'),
          shape('M52 101L60 112L68 101Q60 97 52 101z', INK),
          paint.body(roundRect(36, 14, 48, 67, 2), main),
          line('M50 66V79M70 66V79', 2, shade(main, -0.35)),
          paint.part(roundRect(34, 4, 52, 13, 3), STEEL, { bordered: true }),
          line('M44 7v7M54 7v7M65 7v7M76 7v7', 2, '#7D8598'),
          paint.part('M37 5V-3Q37 -11 46 -11H74Q83 -11 83 -3V5z', PINK, { bordered: true }),
          paint.shine('M42 22V58', 3.4),
          face(paint, mood, 60, 42, 8.6, { lid: shade(main, -0.22), gap: 13 }),
        ].join(''),
      ),
  },
  {
    title: 'Layers',
    draw: (paint, { main, second }, mood) =>
      moving('lift later', paint.body('M60 60L112 84L60 110L8 84z', shade(second, -0.1))) +
      moving('lift', paint.body('M60 42L112 66L60 92L8 66z', second) + line('M30 66l9 4M81 70l9 -4', 3, shade(second, 0.5))) +
      paint.body('M60 0L114 26V42L60 70L6 42V26z', main) +
      shape('M60 4L107 26L60 50L13 26z', shade(main, 0.2)) +
      face(paint, mood, 60, 29, 9, { lid: shade(main, -0.2), drop: 1.5, markX: 100, markY: 8 }),
  },
  {
    title: 'Color picker',
    draw: (paint, { main, second }, mood) =>
      paint.body(oval(60, 60, 54), main) +
      turning('spin', 60, 60, HUES.map((hue, i) => shape(wedge(i, 60, 60, 52), hue)).join('')) +
      '<circle cx="60" cy="60" r="52" fill="none" stroke="#000" stroke-width="4" opacity=".12"/>' +
      paint.part(oval(60, 60, 36), PAPER) +
      face(paint, mood, 60, 55, 9.5, { lid: '#E2D3B6' }) +
      moving(
        'cursor',
        `<circle cx="98" cy="28" r="9" fill="${second}" stroke="${WHITE}" stroke-width="4.5"/><circle cx="98" cy="28" r="11.5" fill="none" stroke="${INK}" stroke-width="1.6" opacity=".5"/>`,
      ),
  },
  {
    title: 'Swatches',
    draw: (paint, { main, second }, mood) => {
      const behind = (tilt: number, color: string) =>
        paint.transformed(
          `rotate(${tilt} 34 100)`,
          () => paint.body(roundRect(14, 4, 50, 106, 7), PAPER) + shape(roundRect(18, 8, 42, 66, 4), color) + line('M22 84h26M22 92h16', 3, '#B8AD9A'),
        )
      const front = () =>
        paint.body(roundRect(6, 0, 62, 110, 8), PAPER) +
        paint.part(roundRect(11, 5, 52, 74, 5), main) +
        line('M15 88h30M15 97h19', 3.6, '#9D9383') +
        shape(oval(56, 101, 3), STEEL) +
        face(paint, mood, 37, 34, 8.4, { lid: shade(main, -0.22), gap: 13, markX: 62, markY: 10 })
      return behind(34, shade(second, -0.2)) + behind(17, second) + paint.transformed('rotate(-6 34 100)', front)
    },
  },
]
