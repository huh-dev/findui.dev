import { circle, f, GREEN, INK, line, moving, ORANGE, oval, PAPER, PINK, roundRect, SCREEN, SCREEN_LIGHT, shade, shape, SKY, STEEL, turning, WHITE, YELLOW } from '../draw'
import { face } from '../moods'
import { codeLines, type Icon } from './types'

const range = (length: number) => Array.from({ length }, (_, i) => i)

/** The outline of a gear, tooth by tooth. */
function gear(x: number, y: number, teeth: number, inner: number, outer: number) {
  const turn = (Math.PI * 2) / teeth
  const point = (angle: number, r: number) => `${f(x + Math.cos(angle) * r)} ${f(y + Math.sin(angle) * r)}`
  const tooth = (i: number) => {
    const at = i * turn
    return `${point(at - 0.24, inner)}L${point(at - 0.17, outer)}L${point(at + 0.17, outer)}L${point(at + 0.24, inner)}A${inner} ${inner} 0 0 1 ${point(at + turn - 0.24, inner)}`
  }
  return `M${range(teeth).map(tooth).join('L')}z`
}

export const DEVELOPER_ICONS: readonly Icon[] = [
  {
    title: 'Laptop',
    draw: (paint, { main }, mood) => {
      const key = (row: number, i: number) => roundRect(15 - row * 1.5 + i * (8.3 + row * 0.27), 85 + row * 4.6, 6.2, 3.2, 1)
      const keys = range(3).flatMap((row) => range(11).map((i) => key(row, i)))
      return (
        paint.body(roundRect(12, 8, 96, 74, 9), STEEL) +
        shape(roundRect(18, 14, 84, 60, 4), SCREEN) +
        circle(60, 11, 1.4, INK) +
        codeLines(
          24,
          66,
          [
            [
              [12, PINK],
              [18, '#7FD88F'],
              [10, YELLOW],
            ],
          ],
          { height: 3.8 },
        ) +
        line('M24 21h9M24 28h5', 3, SKY) +
        face(paint, mood, 62, 37, 8, { ink: WHITE, markX: 94, markY: 26 }) +
        paint.body('M10 82H110L120 102Q120 108 113 108H7Q0 108 0 102z', shade(STEEL, 0.25)) +
        shape(keys.join(''), SCREEN_LIGHT) +
        shape(key(1, 5), main) +
        shape(roundRect(44, 99.5, 32, 6, 2), shade(STEEL, -0.12))
      )
    },
  },
  {
    title: 'Keyboard',
    draw: (paint, { main, second }, mood) => {
      const keyColor = (row: number, i: number) => (row === 0 && i === 0 ? ORANGE : (i + row) % 4 === 2 ? second : PAPER)
      const keys = range(2).flatMap((row) =>
        range(7).map((i) => moving('key', paint.part(roundRect(7 + i * 15.4, row ? 80 : 27, 13, 14, 3.5), keyColor(row, i)), (i * 5 + row * 3) % 9)),
      )
      const cable = 'M60 20Q60 6 74 6T88 -8'
      paint.border(cable, 4)
      return (
        line(cable, 4) +
        paint.body(roundRect(0, 20, 120, 82, 12), SCREEN_LIGHT) +
        keys.join('') +
        paint.part(roundRect(7, 44, 106, 33, 7), main) +
        face(paint, mood, 60, 54, 7.4, { lid: shade(main, -0.22), gap: 16, drop: 1.35, markX: 100, markY: 14 })
      )
    },
  },
  {
    title: 'Coffee',
    draw: (paint, { main }, mood) => {
      const handle = 'M90 46Q118 42 116 66T86 88'
      paint.border(handle, 17)
      return (
        [38, 56, 74].map((x, i) => moving('steam', line(`M${x} 18q-7 -8 0 -15t0 -15`, 4.5, '#B9B4C2'), i)).join('') +
        line(handle, 17) +
        line(handle, 10.5, shade(main, -0.12)) +
        paint.body('M16 30H96V84Q96 110 72 110H40Q16 110 16 84z', main) +
        paint.part(oval(56, 30, 40, 10), shade(main, 0.35)) +
        shape(oval(56, 31.5, 34, 7), '#5B321D') +
        shape('M36 31q10 -5 18 0t18 -1q-6 6 -18 5t-18 -4z', '#C99A6B') +
        paint.shine('M24 50V80') +
        face(paint, mood, 56, 64, 10.5, { lid: shade(main, -0.22), markX: 92, markY: 20 }) +
        line('M36 101h40', 3, shade(main, -0.35))
      )
    },
  },
  {
    title: 'Server',
    draw: (paint, { main }, mood) => {
      const unit = (y: number, row: number) =>
        [GREEN, YELLOW, ORANGE].map((color, i) => moving('led', circle(26 + i * 9, y, 3, color), (i * 2 + row * 3) % 5)).join('') +
        line([58, 65, 72, 79, 86, 93].map((x) => `M${x} ${y - 5}v10`).join(''), 2.6, '#5D566B')
      const screws = [6, 110].flatMap((y) => [14, 106].map((x) => circle(x, y, 1.5, SCREEN)))
      return (
        paint.body(roundRect(10, 2, 100, 112, 11), '#6E7A92') +
        paint.part(roundRect(17, 9, 86, 22, 5), SCREEN) +
        paint.part(roundRect(17, 35, 86, 46, 6), main) +
        paint.part(roundRect(17, 85, 86, 22, 5), SCREEN) +
        unit(20, 0) +
        unit(96, 1) +
        screws.join('') +
        face(paint, mood, 60, 51, 8.4, { lid: shade(main, -0.22), drop: 1.5, markX: 98, markY: -2 })
      )
    },
  },
  {
    title: 'Database',
    draw: (paint, { main }, mood) => {
      const drum = 'M12 22V94Q12 112 60 112T108 94V22z'
      const rings = [44, 86].map((y) => line(`M12 ${y}Q14 ${y + 15} 60 ${y + 15}T108 ${y}`, 3, shade(main, -0.4)))
      return (
        paint.body(drum, main) +
        `<g clip-path="${paint.clip(drum)}">${rings.join('')}</g>` +
        paint.part(oval(60, 22, 48, 16), shade(main, 0.32), { bordered: true }) +
        shape(oval(60, 22, 34, 10), shade(main, -0.1)) +
        line('M40 22h14M60 22h20', 3, shade(main, 0.6)) +
        moving('led', circle(95, 43, 3, '#7FF0A8'), 0) +
        moving('led', circle(95, 86, 3, YELLOW), 2) +
        paint.shine('M21 44V80') +
        face(paint, mood, 58, 66, 10.5, { lid: shade(main, -0.22), drop: 1.55, markX: 104, markY: 10 })
      )
    },
  },
  {
    title: 'Settings gear',
    draw: (paint, { main, second }, mood) => {
      // The teeth turn, so the white border is a circle around them.
      paint.border(oval(60, 58, 55))
      const bolts = range(6).map((i) => circle(60 + Math.cos((i * Math.PI) / 3) * 40, 58 + Math.sin((i * Math.PI) / 3) * 40, 2.4, shade(main, -0.45)))
      return (
        turning('spin', 60, 58, paint.body(gear(60, 58, 9, 45, 58), main, { bordered: false }) + bolts.join('')) +
        paint.body(oval(60, 58, 33), second) +
        paint.shine('M36 50q5 -13 16 -17') +
        face(paint, mood, 60, 53, 10, { lid: shade(second, -0.22), gap: 15, markX: 94, markY: 14 })
      )
    },
  },
  {
    title: 'Processor',
    draw: (paint, { main }, mood) => {
      const pins = () => [36, 52, 68, 84].map((x) => paint.part(roundRect(x - 4, -3, 8, 18, 2), '#E9C46A', { bordered: true })).join('')
      return (
        [0, 90, 180, 270].map((angle) => paint.transformed(`rotate(${angle} 60 58)`, pins)).join('') +
        paint.body(roundRect(12, 10, 96, 96, 10), '#2F6B52') +
        line('M20 30H30V24M20 86h12v12M100 30H90V24M100 86H88v12M20 58h8M92 58h8', 2.4, '#7FD8A8') +
        paint.part(roundRect(26, 24, 68, 68, 7), main) +
        circle(34, 32, 3, shade(main, -0.4)) +
        moving('led', circle(86, 32, 3, YELLOW), 1) +
        face(paint, mood, 60, 54, 10, { lid: shade(main, -0.22), markX: 98, markY: 12 })
      )
    },
  },
  {
    title: 'Rocket',
    draw: (paint, { main, second }, mood) =>
      paint.transformed('rotate(16 60 60)', () =>
        [
          moving('flame', shape('M42 92Q60 142 78 92z', ORANGE) + shape('M49 92Q60 124 71 92z', YELLOW) + shape('M55 92Q60 108 65 92z', PAPER)),
          paint.body('M36 58Q10 72 14 102L40 88z', second),
          paint.body('M84 58Q110 72 106 102L80 88z', second),
          paint.body('M60 -10C88 10 94 48 84 92H36C26 48 32 10 60 -10z', PAPER),
          paint.part('M60 -9C72 0 80 11 83 24H37C40 11 48 0 60 -9z', main),
          paint.part(roundRect(37, 84, 46, 11, 3), main),
          circle(42, 78, 2, '#B8AD9A'),
          circle(78, 78, 2, '#B8AD9A'),
          paint.shine('M38 40Q36 56 40 72', 3.4),
          face(paint, mood, 60, 49, 9.5, { lid: '#E3D3B4', gap: 13.5, markX: 88, markY: 20 }),
        ].join(''),
      ),
  },
  {
    title: 'Save disk',
    draw: (paint, { main, second }, mood) =>
      paint.body('M16 6H92L112 26V100Q112 110 102 110H18Q8 110 8 100V14Q8 6 16 6z', main) +
      paint.part(roundRect(32, 7, 52, 28, 3), STEEL) +
      moving('slide', shape(roundRect(66, 11, 11, 20, 2), SCREEN)) +
      paint.part(roundRect(20, 76, 80, 33, 4), PAPER) +
      line('M30 87h46M30 97h30', 3.4, '#C4B79C') +
      shape(roundRect(84, 92, 10, 9, 2), second) +
      circle(15, 101, 2.6, shade(main, -0.45)) +
      face(paint, mood, 60, 51, 8.8, { lid: shade(main, -0.22), drop: 1.4, gap: 17, markX: 104, markY: 36 }),
  },
  {
    title: 'Cloud',
    draw: (paint, _colors, mood) =>
      moving('rise', paint.part('M60 86L78 106H67V123H53V106H42z', GREEN, { bordered: true })) +
      paint.body('M30 92Q4 92 4 68Q4 46 28 44Q32 12 62 12Q90 12 96 40Q118 42 118 66Q118 92 92 92z', '#CFE6FA') +
      line('M20 72q-4 -12 8 -16M96 52q8 2 9 9', 3, '#9CC3E6') +
      paint.shine('M40 34q6 -12 18 -13') +
      face(paint, mood, 62, 54, 9.6, { lid: '#A9CBE8', markX: 104, markY: 24 }) +
      moving('led', circle(28, 82, 2.8, GREEN), 2) +
      circle(38, 82, 2.8, '#8FB6DA') +
      circle(48, 82, 2.8, '#8FB6DA'),
  },
]
