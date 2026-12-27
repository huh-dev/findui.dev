import { ArrowUp, ChevronDown, ChevronLeft, ChevronRight, CircleCheck, Copy, FileText, Globe, Minus, Paperclip, Pause, Pencil, Play, Plus, Search, Share, Star, Trash2, type LucideIcon } from 'lucide-react'
import { useState, type ComponentProps, type CSSProperties, type ReactNode } from 'react'
import { cn } from '@/lib/utils'
import s from './parts.module.css'

/* Drawn for this page with made-up numbers. They are not from one of the libraries. */

/** Something to press that the keyboard skips. See Wall. */
const Press = (props: ComponentProps<'button'>) => <button type="button" tabIndex={-1} {...props} />

const Card = ({ className, children }: { className?: string; children: ReactNode }) => <div className={cn(s.part, className)}>{children}</div>

function Figure({ title, value, change, bad }: { title: string; value: string; change: string; bad?: boolean }) {
  return (
    <>
      <span className={s.title}>{title}</span>
      <span className={s.between}>
        <span className={s.value}>{value}</span>
        <span className={bad ? s.bad : s.good}>{change}</span>
      </span>
    </>
  )
}

const Average = () => (
  <Card>
    <Figure title="Average order" value="$37.55" change="+2.1%" />
  </Card>
)

const Customers = () => (
  <Card>
    <Figure title="New customers" value="312" change="+18" />
  </Card>
)

const Tickets = () => (
  <Card>
    <Figure title="Open tickets" value="27" change="+4" bad />
  </Card>
)

const REVENUE = [80, 74, 66, 62, 50, 44, 30, 22]

/** A smooth line through the heights, spread over a width of 300. */
const LINE = REVENUE.reduce((path, y, i) => {
  if (i === 0) return `M0 ${y}`
  const step = 300 / (REVENUE.length - 1)
  const middle = ((i - 0.5) * step).toFixed(1)
  return `${path}C${middle} ${REVENUE[i - 1]} ${middle} ${y} ${(i * step).toFixed(1)} ${y}`
}, '')

const Revenue = () => (
  <Card className={s.revenue}>
    <Figure title="Revenue" value="$48,210" change="+8.2%" />
    <svg className={s.chart} viewBox="0 0 300 100" preserveAspectRatio="none">
      <path d={`${LINE}V100H0z`} className={s.area} />
      <path d={LINE} className={s.line} vectorEffect="non-scaling-stroke" />
    </svg>
  </Card>
)

const ORDERS = [0.45, 0.6, 0.38, 0.72, 1, 0.66, 0.5]

function Orders() {
  const [day, setDay] = useState(4)
  return (
    <Card className={s.orders}>
      <span className={s.title}>Orders this week</span>
      <span className={s.value}>1,284</span>
      <span className={s.bars}>
        {ORDERS.map((share, i) => (
          <Press key={i} data-on={i === day || undefined} style={{ height: `${share * 100}%` }} onClick={() => setDay(i)} />
        ))}
      </span>
    </Card>
  )
}

const TRAFFIC = [
  { name: 'Search', share: 46, color: 'var(--accent)' },
  { name: 'Direct', share: 30, color: 'color-mix(in srgb, var(--accent) 55%, var(--card))' },
  { name: 'Social', share: 24, color: 'color-mix(in srgb, var(--accent) 24%, var(--card))' },
] as const

const Traffic = () => (
  <Card className={s.traffic}>
    <span className={s.title}>Traffic</span>
    <span className={s.split}>
      <svg viewBox="0 0 100 100" width="96" height="96">
        <g fill="none" strokeWidth="13" transform="rotate(-90 50 50)">
          {TRAFFIC.map(({ name, share, color }, i) => {
            const before = TRAFFIC.slice(0, i).reduce((sum, part) => sum + part.share, 0)
            return <circle key={name} cx="50" cy="50" r="38" pathLength="100" stroke={color} strokeDasharray={`${share - 1.3} 100`} strokeDashoffset={-before} />
          })}
        </g>
        <text x="50" y="56" textAnchor="middle" className={s.share}>
          46%
        </text>
      </svg>
      <span className={s.legend}>
        {TRAFFIC.map(({ name, share, color }) => (
          <span key={name}>
            <i style={{ background: color }} />
            {name}
            <span className={s.quiet}>{share}%</span>
          </span>
        ))}
      </span>
    </span>
  </Card>
)

const Check = ({ on, round, onPress, children }: { on: boolean; round?: boolean; onPress: () => void; children: ReactNode }) => (
  <Press className={cn(s.check, round && s.round)} data-on={on || undefined} onClick={onPress}>
    {children}
  </Press>
)

const TASKS = ['Send the invoice', 'Review pull request', 'Book the flight'] as const

function Todo() {
  const [done, setDone] = useState<readonly string[]>([TASKS[0]])
  return (
    <Card className={cn(s.list, s.todo)}>
      {TASKS.map((task) => (
        <Check key={task} on={done.includes(task)} onPress={() => setDone(done.includes(task) ? done.filter((other) => other !== task) : [...done, task])}>
          {task}
        </Check>
      ))}
    </Card>
  )
}

function Plan() {
  const [plan, setPlan] = useState('Yearly')
  return (
    <Card className={s.list}>
      {['Monthly', 'Yearly', 'Lifetime'].map((name) => (
        <Check key={name} round on={name === plan} onPress={() => setPlan(name)}>
          {name}
        </Check>
      ))}
    </Card>
  )
}

function Alerts() {
  const [on, setOn] = useState(true)
  return (
    <Card className={s.field}>
      Email alerts
      <Press className={s.switch} data-on={on || undefined} onClick={() => setOn(!on)} />
    </Card>
  )
}

const WEEKDAYS = ['Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa', 'Su'] as const

/** December 2026 starts on a Tuesday. */
function Calendar() {
  const [day, setDay] = useState(18)
  return (
    <Card>
      <span className={s.between}>
        <span className={s.strong}>December</span>
        <span className={s.arrows}>
          <ChevronLeft size={16} />
          <ChevronRight size={16} />
        </span>
      </span>
      <span className={s.days}>
        {WEEKDAYS.map((name) => (
          <span key={name} className={s.quiet}>
            {name}
          </span>
        ))}
        <span />
        {Array.from({ length: 31 }, (_, i) => i + 1).map((date) => (
          <Press key={date} data-on={date === day || undefined} onClick={() => setDay(date)}>
            {date}
          </Press>
        ))}
      </span>
    </Card>
  )
}

const Ask = () => (
  <Card className={s.spread}>
    <span className={s.quiet}>Ask anything</span>
    <span className={s.between}>
      <span className={s.tools}>
        <Paperclip size={17} />
        <Globe size={17} />
      </span>
      <Press className={s.send}>
        <ArrowUp size={16} />
      </Press>
    </span>
  </Card>
)

function Stars() {
  const [stars, setStars] = useState(4)
  return (
    <Card className={s.stars}>
      {[1, 2, 3, 4, 5].map((count) => (
        <Press key={count} data-on={count <= stars || undefined} onClick={() => setStars(count)}>
          <Star size={20} fill="currentColor" />
        </Press>
      ))}
    </Card>
  )
}

const SHADES = [0.1, 0.28, 0.55, 1] as const

const Activity = () => (
  <Card className={s.activity}>
    <span className={s.title}>Activity</span>
    <span className={s.heat}>
      {Array.from({ length: 70 }, (_, i) => (
        <i key={i} style={{ opacity: SHADES[(i * 7 + ((i * i) >> 2)) % SHADES.length] }} />
      ))}
    </span>
  </Card>
)

const INVOICES = [
  { id: '#2041', status: 'Paid', tone: s.good, amount: '$320.00' },
  { id: '#2042', status: 'Pending', tone: s.wait, amount: '$84.50' },
  { id: '#2043', status: 'Overdue', tone: s.bad, amount: '$1,190.00' },
] as const

const Invoices = () => (
  <Card>
    <span className={s.table}>
      <span className={s.quiet}>
        <span>Invoice</span>
        <span>Status</span>
        <span>Amount</span>
      </span>
      {INVOICES.map(({ id, status, tone, amount }) => (
        <span key={id}>
          <span>{id}</span>
          <span className={tone}>{status}</span>
          <span>{amount}</span>
        </span>
      ))}
    </span>
  </Card>
)

function Volume() {
  const [volume, setVolume] = useState(60)
  const style: CSSProperties & { '--value': string } = { '--value': `${volume}%` }
  return (
    <Card className={s.spread}>
      <span className={s.between}>
        <span className={s.strong}>Volume</span>
        <span className={s.quiet}>{volume}%</span>
      </span>
      <input type="range" tabIndex={-1} aria-label="Volume" className={s.slider} style={style} value={volume} onChange={(event) => setVolume(event.currentTarget.valueAsNumber)} />
    </Card>
  )
}

const Track = ({ value }: { value: number }) => (
  <span className={s.track}>
    <i style={{ width: `${value}%` }} />
  </span>
)

const Storage = () => (
  <Card className={s.spread}>
    <span className={s.between}>
      <span className={s.strong}>Storage</span>
      <span className={s.quiet}>64 of 100 GB</span>
    </span>
    <Track value={64} />
  </Card>
)

function Period() {
  const [period, setPeriod] = useState('Week')
  return (
    <Card className={s.period}>
      {['Day', 'Week', 'Month'].map((name) => (
        <Press key={name} data-on={name === period || undefined} onClick={() => setPeriod(name)}>
          {name}
        </Press>
      ))}
    </Card>
  )
}

const ACTIONS: readonly { name: string; Icon: LucideIcon; bad?: boolean }[] = [
  { name: 'Rename', Icon: Pencil },
  { name: 'Duplicate', Icon: Copy },
  { name: 'Share', Icon: Share },
  { name: 'Delete', Icon: Trash2, bad: true },
]

const Menu = () => (
  <Card className={s.menu}>
    {ACTIONS.map(({ name, Icon, bad }) => (
      <Press key={name} className={bad ? s.bad : undefined}>
        <Icon size={16} />
        {name}
      </Press>
    ))}
  </Card>
)

const SearchBox = () => (
  <Card className={s.field}>
    <Search size={16} />
    <span className={s.quiet}>Search</span>
    <kbd>⌘K</kbd>
  </Card>
)

const Code = () => (
  <Card className={s.spread}>
    <span className={s.title}>Enter the code</span>
    <span className={s.code}>
      {['4', '8', '2', '', '', ''].map((digit, i) => (
        <span key={i} data-on={i === 3 || undefined}>
          {digit}
        </span>
      ))}
    </span>
  </Card>
)

function Tags() {
  const [chosen, setChosen] = useState<readonly string[]>(['Design', 'Support'])
  return (
    <Card className={s.tags}>
      {['Design', 'Sales', 'Support', 'Legal'].map((name) => {
        const on = chosen.includes(name)
        return (
          <Press key={name} data-on={on || undefined} onClick={() => setChosen(on ? chosen.filter((other) => other !== name) : [...chosen, name])}>
            {name}
          </Press>
        )
      })}
    </Card>
  )
}

const HALF_RING = 'M10 54a44 44 0 0 1 88 0'

const Goal = () => (
  <Card className={s.goal}>
    <span className={s.title}>Monthly goal</span>
    <svg viewBox="0 0 108 62" fill="none" strokeWidth="10" strokeLinecap="round">
      <path d={HALF_RING} stroke="var(--well)" />
      <path d={HALF_RING} stroke="var(--accent)" pathLength="100" strokeDasharray="72 200" />
      <text x="54" y="54" textAnchor="middle" className={s.share}>
        72%
      </text>
    </svg>
  </Card>
)

const Upload = () => (
  <Card className={s.spread}>
    <span className={s.between}>
      <span className={s.file}>
        <FileText size={16} />
        report.pdf
      </span>
      <span className={s.quiet}>82%</span>
    </span>
    <Track value={82} />
  </Card>
)

const EVENTS = [
  { time: '09:30', name: 'Standup' },
  { time: '11:00', name: 'Design review' },
  { time: '14:15', name: 'Customer call' },
] as const

const Schedule = () => (
  <Card className={s.schedule}>
    <span className={s.strong}>Today</span>
    {EVENTS.map(({ time, name }) => (
      <span key={time}>
        <span className={s.quiet}>{time}</span>
        {name}
      </span>
    ))}
  </Card>
)

function Seats() {
  const [seats, setSeats] = useState(3)
  return (
    <Card className={s.field}>
      Seats
      <span className={s.amount}>
        <Press onClick={() => setSeats(Math.max(1, seats - 1))}>
          <Minus size={14} />
        </Press>
        <span>{seats}</span>
        <Press onClick={() => setSeats(Math.min(99, seats + 1))}>
          <Plus size={14} />
        </Press>
      </span>
    </Card>
  )
}

const Saved = () => (
  <Card className={s.field}>
    <CircleCheck size={17} className={s.good} />
    Changes saved
    <Press className={s.link}>Undo</Press>
  </Card>
)

const COUNTRIES = [
  { name: 'Germany', share: 42 },
  { name: 'Canada', share: 31 },
  { name: 'Japan', share: 18 },
] as const

const Countries = () => (
  <Card className={s.countries}>
    <span className={s.title}>Top countries</span>
    {COUNTRIES.map(({ name, share }) => (
      <span key={name} className={s.between}>
        <i style={{ width: `${share * 1.7}%` }} />
        {name}
        <span className={s.quiet}>{share}%</span>
      </span>
    ))}
  </Card>
)

const Chat = () => (
  <Card className={s.chat}>
    <span>Is the new version live?</span>
    <span>Yes, since noon</span>
    <span>Great, thanks!</span>
  </Card>
)

function Pages() {
  const [page, setPage] = useState(2)
  return (
    <Card className={s.pages}>
      <Press onClick={() => setPage(Math.max(1, page - 1))}>
        <ChevronLeft size={16} />
      </Press>
      {[1, 2, 3, 4].map((number) => (
        <Press key={number} data-on={number === page || undefined} onClick={() => setPage(number)}>
          {number}
        </Press>
      ))}
      <Press onClick={() => setPage(Math.min(4, page + 1))}>
        <ChevronRight size={16} />
      </Press>
    </Card>
  )
}

const Payment = () => (
  <Card className={s.payment}>
    <span className={s.title}>Business card</span>
    <span className={s.number}>•••• 4821</span>
    <span className={s.between}>
      <span className={s.title}>Expires</span>
      09/29
    </span>
  </Card>
)

const QUESTIONS = [
  { question: 'Can I cancel?', answer: 'Yes, at any time.' },
  { question: 'Is there a trial?', answer: 'Yes, for 14 days.' },
] as const

/** One answer is always open, so the card keeps its height. The reel measures it only once. */
function Questions() {
  const [open, setOpen] = useState(0)
  return (
    <Card className={s.questions}>
      {QUESTIONS.map(({ question, answer }, i) => (
        <Press key={question} data-on={i === open || undefined} onClick={() => setOpen(i)}>
          <span className={s.between}>
            {question}
            <ChevronDown size={15} />
          </span>
          {i === open && <span className={s.quiet}>{answer}</span>}
        </Press>
      ))}
    </Card>
  )
}

function Player() {
  const [playing, setPlaying] = useState(false)
  const Icon = playing ? Pause : Play
  return (
    <Card className={s.spread}>
      <span className={s.between}>
        <span>
          <span className={s.strong}>Night drive</span>
          <span className={s.time}>1:24 of 3:40</span>
        </span>
        <Press className={s.send} onClick={() => setPlaying(!playing)}>
          <Icon size={14} fill="currentColor" />
        </Press>
      </span>
      <Track value={38} />
    </Card>
  )
}

const SWATCHES = ['#2563eb', '#0d9488', '#65a30d', '#f59e0b', '#e11d48'] as const

function Swatches() {
  const [chosen, setChosen] = useState<string>(SWATCHES[1])
  return (
    <Card className={s.spread}>
      <span className={s.title}>Colour</span>
      <span className={s.swatches}>
        {SWATCHES.map((color) => (
          <Press key={color} data-on={color === chosen || undefined} style={{ color }} onClick={() => setChosen(color)} />
        ))}
      </span>
    </Card>
  )
}

const Uptime = () => (
  <Card className={s.spread}>
    <span className={s.between}>
      <span className={s.strong}>Uptime</span>
      <span className={s.good}>99.98%</span>
    </span>
    <span className={s.uptime}>
      {Array.from({ length: 28 }, (_, i) => (
        <i key={i} data-slow={i === 17 || undefined} />
      ))}
    </span>
  </Card>
)

const Confirm = () => (
  <Card className={s.confirm}>
    <span className={s.strong}>Delete this project?</span>
    <span className={s.quiet}>You can’t undo this.</span>
    <span className={s.answers}>
      <Press>Cancel</Press>
      <Press>Delete</Press>
    </span>
  </Card>
)

export const PARTS = {
  activity: Activity,
  alerts: Alerts,
  ask: Ask,
  average: Average,
  calendar: Calendar,
  chat: Chat,
  code: Code,
  confirm: Confirm,
  countries: Countries,
  customers: Customers,
  goal: Goal,
  invoices: Invoices,
  menu: Menu,
  orders: Orders,
  pages: Pages,
  payment: Payment,
  period: Period,
  plan: Plan,
  player: Player,
  questions: Questions,
  revenue: Revenue,
  saved: Saved,
  schedule: Schedule,
  search: SearchBox,
  seats: Seats,
  stars: Stars,
  storage: Storage,
  swatches: Swatches,
  tags: Tags,
  tickets: Tickets,
  todo: Todo,
  traffic: Traffic,
  upload: Upload,
  uptime: Uptime,
  volume: Volume,
} as const

export type PartName = keyof typeof PARTS
