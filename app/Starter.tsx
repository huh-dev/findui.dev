'use client'

import type { ReactNode } from 'react'
import { BorderBeam } from 'border-beam'
import { useTheme } from 'next-themes'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/arc/tabs/tabs'
import { Tooltip } from '@/components/arc/tooltip/tooltip'
import { SearchField } from '@/components/base/search-field/search-field'
import { Like } from '@/components/bencho/like/Like'
import { EvilAreaChart } from '@/components/evilcharts/charts/recharts-area-chart'
import type { ChartConfig } from '@/components/evilcharts/ui/recharts-chart'
import { SplitFlap } from '@/components/motion/split-flap'
import { useToast } from '@/components/ToastProvider'
import { CopyCheck, useReceipt } from '@/components/ui/copy-check'
import { useMounted } from '@/lib/hooks/use-mounted'

const config = { value: { label: 'Example', colors: { light: ['#111113'], dark: ['#ededee'] } } } satisfies ChartConfig
const data = [4, 7, 6, 10, 9, 14].map((value, i) => ({ step: `${i + 1}`, value }))

function Row({ name, from, children }: { name: string; from: string; children: ReactNode }) {
  return (
    <section className="grid gap-4 border-t border-border py-8 sm:grid-cols-[160px_minmax(0,1fr)]">
      <div>
        <h2 className="text-sm font-medium">{name}</h2>
        <p className="font-mono text-xs text-muted-foreground">{from}</p>
      </div>
      <div className="min-w-0">{children}</div>
    </section>
  )
}

function CopyButton({ text }: { text: string }) {
  const [copied, showCopied] = useReceipt()
  const toast = useToast()
  const copy = () =>
    navigator.clipboard.writeText(text).then(showCopied, () => toast('Could not copy', 'The browser blocked the clipboard.'))
  return (
    <button type="button" className="btn font-mono" aria-label={`Copy ${text}`} onClick={copy}>
      {text}
      <CopyCheck copied={copied} />
    </button>
  )
}

/** Shows that every library works and follows the theme. Not part of the product. */
export function Starter() {
  const toast = useToast()
  const { resolvedTheme } = useTheme()
  // The theme is only known in the browser, so the first render has to match the server's.
  const dark = useMounted() && resolvedTheme === 'dark'
  return (
    <div className="mt-12">
      <Row name="uiarc" from="components/arc">
        <Tabs defaultValue="one">
          <TabsList aria-label="Example tabs">
            <TabsTrigger value="one">Toast</TabsTrigger>
            <TabsTrigger value="two">Tooltip</TabsTrigger>
          </TabsList>
          <TabsContent value="one">
            <button type="button" className="btn btn-fill" onClick={() => toast('It works', 'The toast comes from uiarc.')}>
              Show a toast
            </button>
          </TabsContent>
          <TabsContent value="two">
            <Tooltip content="The tooltip comes from uiarc">
              <button type="button" className="btn">
                Hover or focus me
              </button>
            </Tooltip>
          </TabsContent>
        </Tabs>
      </Row>
      <Row name="boardui" from="components/base">
        <SearchField aria-label="Example search" placeholder="Search" />
      </Row>
      <Row name="bencho" from="components/bencho">
        <Like start={41} />
      </Row>
      <Row name="beui" from="components/motion">
        <SplitFlap value="FINDUI" initialValue="      " />
      </Row>
      <Row name="evilcharts" from="components/evilcharts">
        <EvilAreaChart data={data} config={config} curveType="monotone" xDataKey="step" className="aspect-auto h-40 w-full">
          <EvilAreaChart.Grid />
          <EvilAreaChart.XAxis dataKey="step" />
          <EvilAreaChart.Area dataKey="value" variant="gradient" strokeVariant="solid" strokeWidth={2} />
          <EvilAreaChart.Tooltip roundness="md" />
        </EvilAreaChart>
      </Row>
      <Row name="kobra" from="components/ui">
        <CopyButton text="pnpm dev" />
      </Row>
      <Row name="border-beam" from="npm package">
        <BorderBeam theme={dark ? 'dark' : 'light'} colorVariant="mono">
          <div className="rounded-xl border border-border p-5 text-sm">A card with a moving border</div>
        </BorderBeam>
      </Row>
    </div>
  )
}
