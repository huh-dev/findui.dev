import { BLUE, circle, GREEN, GREY, line, moving, ORANGE, oval, PAPER, PINK, rect, roundRect, SCREEN, SCREEN_LIGHT, shade, shape, SKY, turning, WHITE, YELLOW } from '../draw'
import { face } from '../moods'
import { codeLines, windowButtons, type Icon } from './types'

export const CODE_ICONS: readonly Icon[] = [
  {
    title: 'Code editor',
    draw: (paint, { main, second }, mood) =>
      paint.body(roundRect(2, 8, 116, 98, 13), SCREEN) +
      shape('M4 26V21Q4 10 15 10H105Q116 10 116 21V26z', main) +
      windowButtons(15, 18.5) +
      shape(roundRect(48, 14, 36, 12, 4), SCREEN) +
      line('M54 20h12', 2.6, second) +
      line('M77 18l4 4M81 18l-4 4', 1.6, GREY) +
      shape('M4 26H19V104H15Q4 104 4 93z', SCREEN_LIGHT) +
      line([34, 43, 52, 61, 70, 79, 88].map((y) => `M9 ${y}h4`).join(''), 2, GREY) +
      codeLines(25, 85, [
        [
          [14, PINK],
          [20, YELLOW],
          [9, WHITE],
        ],
        [
          [8, SKY, 7],
          [26, '#7FD88F'],
          [12, ORANGE],
        ],
      ]) +
      line('M25 35h11M25 44h7M25 53h9', 3.6, SKY) +
      moving('caret', rect(92, 92, 3, 8, 1, WHITE)) +
      face(paint, mood, 75, 49, 9, { ink: WHITE, markX: 104, markY: 38 }),
  },
  {
    title: 'Terminal',
    draw: (paint, _colors, mood) =>
      paint.body(roundRect(4, 10, 112, 94, 13), '#1F2A2E') +
      shape('M6 27V22Q6 12 16 12H104Q114 12 114 22V27z', '#4A5A60') +
      windowButtons(17, 19.5) +
      line('M56 19.5h24', 3, '#9FB0B6') +
      line('M15 86l5 4l-5 4', 3.4, GREEN) +
      face(paint, mood, 59, 48, 10, { ink: '#C9FFE0', lid: '#37474D', markX: 104, markY: 40 }) +
      codeLines(27, 88, [
        [
          [8, GREEN],
          [22, WHITE],
          [14, YELLOW],
        ],
      ]) +
      moving('caret', rect(84, 85.5, 7, 9, 1, GREEN)),
  },
  {
    title: 'Curly braces',
    draw: (paint, { main, second }, mood) =>
      moving('squeeze', paint.body('M38 2V14Q26 14 26 24V42Q26 54 15 58Q26 62 26 74V94Q26 104 38 104V116Q12 116 12 96V76Q12 65 0 65V51Q12 51 12 40V22Q12 2 38 2z', main)) +
      moving(
        'squeeze right',
        paint.body('M82 2V14Q94 14 94 24V42Q94 54 105 58Q94 62 94 74V94Q94 104 82 104V116Q108 116 108 96V76Q108 65 120 65V51Q108 51 108 40V22Q108 2 82 2z', main),
      ) +
      paint.body(oval(60, 59, 29), second) +
      paint.shine('M39 52q4 -12 14 -15') +
      face(paint, mood, 60, 55, 9, { lid: shade(second, -0.22), gap: 13.5, markX: 82, markY: 28 }),
  },
  {
    title: 'Git branch',
    draw: (paint, { main, second }, mood) => {
      const lanes = 'M28 24V98M28 78Q30 56 58 56'
      paint.border(lanes, 13)
      return (
        line(lanes, 13) +
        line(lanes, 7.5, second) +
        line('M28 98V24', 2, WHITE, 'class="dash" stroke-dasharray="3 10" opacity=".8"') +
        [18, 101].map((y) => paint.body(oval(28, y, 14), second) + shape(oval(28, y, 6), PAPER)).join('') +
        paint.body(oval(80, 56, 35), main) +
        paint.shine('M54 48q5 -15 18 -19') +
        face(paint, mood, 80, 51, 10, { lid: shade(main, -0.22), gap: 15.5, markX: 108, markY: 20 })
      )
    },
  },
  {
    title: 'Bug',
    draw: (paint, { main, second }, mood) => {
      const feelers = 'M48 14Q46 0 34 -4M72 14Q74 0 86 -4'
      paint.border(`${feelers}M33 -4h1M86 -4h1`, 8)
      const leg = (side: number, y: number, bend: number, i: number) => {
        const path = `M${60 + side * 32} ${y}L${60 + side * 50} ${y + bend}L${60 + side * 57} ${y + bend + 9}`
        paint.border(path, 5.5)
        return turning(i % 2 ? 'leg back' : 'leg', 60 + side * 34, y, line(path, 5.5))
      }
      const spots = [
        [36, 78, 7],
        [84, 78, 7],
        [42, 98, 5],
        [78, 98, 5],
      ] as const
      return (
        [-1, 1].map((side) => leg(side, 58, -10, 0) + leg(side, 74, 0, 1) + leg(side, 90, 8, 2)).join('') +
        moving('wiggle', line(feelers, 4.5) + circle(33, -4, 4.5, second) + circle(87, -4, 4.5, second)) +
        paint.body('M20 66Q20 48 32 44H88Q100 48 100 66Q100 112 60 114Q20 112 20 66z', main) +
        line('M60 66V112', 3.2, shade(main, -0.45)) +
        spots.map(([x, y, r]) => circle(x, y, r, shade(main, -0.5))).join('') +
        paint.body('M26 40Q26 8 60 8T94 40Q94 64 60 64T26 40z', SCREEN_LIGHT) +
        face(paint, mood, 60, 32, 10, { ink: WHITE, lid: '#5A5368', drop: 1.55, markX: 92, markY: 8 })
      )
    },
  },
  {
    title: 'Component file',
    draw: (paint, { main }, mood) =>
      paint.body('M22 2H74L104 32V106Q104 114 96 114H22Q14 114 14 106V10Q14 2 22 2z', PAPER) +
      paint.part('M74 3V24Q74 32 82 32H103z', shade(PAPER, -0.16)) +
      codeLines(
        24,
        84,
        [
          [
            [12, BLUE],
            [22, ORANGE],
            [14, GREEN],
          ],
          [
            [10, PINK, 8],
            [30, YELLOW],
          ],
        ],
        { step: 10 },
      ) +
      line('M25 14h28M25 23h18', 3.6, '#D8C9AC') +
      face(paint, mood, 58, 47, 9.5, { lid: '#E3D3B4', markX: 92, markY: 42 }) +
      paint.body(roundRect(48, 98, 62, 20, 6), main) +
      line('M58 104l-5 4l5 4M100 104l5 4l-5 4', 2.8, WHITE) +
      line('M68 108h5M78 108h5M88 108h4', 3.2, WHITE),
  },
  {
    title: 'HTML tag',
    draw: (paint, { main }, mood) =>
      paint.body('M32 16H88Q93 16 96 20L118 54Q120 58 118 62L96 96Q93 100 88 100H32Q27 100 24 96L2 62Q0 58 2 54L24 20Q27 16 32 16z', main) +
      `<path d="M34 24H86L108 58L86 92H34L12 58z" fill="none" stroke="${shade(main, 0.45)}" stroke-width="1.8" stroke-dasharray="4 4"/>` +
      moving('squeeze', line('M27 42L15 58L27 74', 6, WHITE)) +
      moving('squeeze right', line('M93 42L105 58L93 74', 6, WHITE)) +
      face(paint, mood, 60, 52, 10.5, { lid: shade(main, -0.22), gap: 16.5, markX: 92, markY: 24 }),
  },
]
