import { Payment } from './aceternity'
import { Booking } from './animal-island'
import { Invoices, Steps } from './antd'
import { Storage } from './carbon'
import { Chat, Likes } from './daisy'
import { Radar, Visitors } from './evilcharts'
import { Alerts, Calendar } from './heroui'
import { Distance, Weather } from './liquid-glass'
import { EmptyBin } from './macos'
import { News, Terminal } from './magic'
import { Theme } from './mantine'
import { Song, Time } from './material'
import { Price, Questions } from './neobrutalism'
import { Power, SaveGame } from './nes'
import { Notes, Todo } from './paper'
import { Labels } from './primer'
import { Controls } from './react-bits'
import { CopyWindow } from './seven'
import { Code, Orders } from './shadcn'
import { Pricing } from './smoothui'
import { Team } from './untitled'
import { Monitor } from './webtui'

/**
 * Every file here is drawn in the look of one library in the catalog, with made-up contents. They are drawings: none of the
 * libraries is installed, because together they would be far too heavy for the front page.
 */
export const PARTS = {
  alerts: Alerts,
  booking: Booking,
  calendar: Calendar,
  chat: Chat,
  code: Code,
  controls: Controls,
  copyWindow: CopyWindow,
  distance: Distance,
  emptyBin: EmptyBin,
  invoices: Invoices,
  labels: Labels,
  likes: Likes,
  monitor: Monitor,
  news: News,
  notes: Notes,
  orders: Orders,
  payment: Payment,
  power: Power,
  price: Price,
  pricing: Pricing,
  questions: Questions,
  radar: Radar,
  saveGame: SaveGame,
  song: Song,
  steps: Steps,
  storage: Storage,
  team: Team,
  terminal: Terminal,
  theme: Theme,
  time: Time,
  todo: Todo,
  visitors: Visitors,
  weather: Weather,
} as const

export type PartName = keyof typeof PARTS
