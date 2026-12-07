'use client'

// 直近30日の友だち追加（初回）とブロックの日別グラフ。選んだ垢だけ、未選択なら全垢の合計。
// 見た目は Kumo の TimeseriesChart（Cloudflare の管理画面と同じ部品）に任せる
import { useEffect, useState } from 'react'
import * as echarts from 'echarts/core'
import { BarChart } from 'echarts/charts'
import { BrushComponent, GridComponent, ToolboxComponent, TooltipComponent } from 'echarts/components'
import { CanvasRenderer } from 'echarts/renderers'
import { ChartLegend, ChartPalette, TimeseriesChart } from '@cloudflare/kumo/components/chart'
import { LayerCard } from '@cloudflare/kumo/components/layer-card'
import { api } from '@/lib/api'
import { useAccount } from '@/contexts/account-context'

echarts.use([BarChart, GridComponent, TooltipComponent, BrushComponent, ToolboxComponent, CanvasRenderer])

type Row = { date: string; added: number; blocked: number }

// 画面のダーク切り替え（html の data-sw-theme）に合わせる
function useDark() {
  const [dark, setDark] = useState(false)
  useEffect(() => {
    const el = document.documentElement
    const read = () => setDark(el.getAttribute('data-sw-theme') === 'dark')
    read()
    const ob = new MutationObserver(read)
    ob.observe(el, { attributes: true, attributeFilter: ['data-sw-theme'] })
    return () => ob.disconnect()
  }, [])
  return dark
}

export default function FriendsDailyChart() {
  const { selectedAccountId } = useAccount()
  const dark = useDark()
  const [rows, setRows] = useState<Row[] | null>(null)

  useEffect(() => {
    let cancelled = false
    setRows(null)
    api.friends.daily({ accountId: selectedAccountId ?? undefined })
      .then((res) => { if (!cancelled) setRows(res.success ? res.data : []) })
      .catch(() => { if (!cancelled) setRows([]) })
    return () => { cancelled = true }
  }, [selectedAccountId])

  const series = (key: keyof Omit<Row, 'date'>) =>
    (rows ?? []).map((r): [number, number] => [Date.parse(`${r.date}T00:00:00+09:00`), r[key]])
  const sum = (key: keyof Omit<Row, 'date'>) => (rows ?? []).reduce((n, r) => n + r[key], 0)
  const added = { name: '追加', color: ChartPalette.categorical(0, dark), data: series('added') }
  const blocked = { name: 'ブロック', color: ChartPalette.semantic('Attention', dark), data: series('blocked') }

  return (
    <LayerCard className="mb-6 p-4">
      <h2 className="mb-3 text-sm font-semibold text-kumo-strong">友だち追加の推移（直近30日）</h2>
      {rows?.length === 0 ? (
        <p className="text-sm text-kumo-subtle">読み込めませんでした</p>
      ) : (
        <>
          <div className="mb-2 flex gap-8">
            <ChartLegend.LargeItem name={added.name} color={added.color} value={String(sum('added'))} unit="人" loading={rows === null} />
            <ChartLegend.LargeItem name={blocked.name} color={blocked.color} value={String(sum('blocked'))} unit="人" loading={rows === null} />
          </div>
          <TimeseriesChart
            echarts={echarts}
            type="bar"
            data={[added, blocked]}
            height={240}
            isDarkMode={dark}
            loading={rows === null}
            xAxisTickFormat={(ts) => { const d = new Date(ts + 9 * 3600_000); return `${d.getUTCMonth() + 1}/${d.getUTCDate()}` }}
            yAxisTickFormat={(v) => (Number.isInteger(v) ? String(v) : '')}
            tooltipValueFormat={(v) => `${v}人`}
          />
        </>
      )}
    </LayerCard>
  )
}
