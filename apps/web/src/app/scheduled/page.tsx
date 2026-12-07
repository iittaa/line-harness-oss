'use client'

// このリポジトリ独自: 個別チャットの予約送信を、全員分まとめて見るページ
import { useCallback, useEffect, useState } from 'react'
import Link from 'next/link'
import { api, type ScheduledMessageRow } from '@/lib/api'
import { useAccount } from '@/contexts/account-context'
import { UNANSWERED_REFRESH_EVENT } from '@/lib/events'
import Header from '@/components/layout/header'
import CancelScheduledDialog, { formatScheduledAt } from '@/components/chats/cancel-scheduled-dialog'
import { Banner } from '@cloudflare/kumo/components/banner'
import { Button } from '@cloudflare/kumo/components/button'
import { Empty } from '@cloudflare/kumo/components/empty'
import { Loader } from '@cloudflare/kumo/components/loader'

export default function ScheduledPage() {
  const { selectedAccountId } = useAccount()
  const [items, setItems] = useState<ScheduledMessageRow[] | null>(null)
  const [error, setError] = useState('')
  const [open, setOpen] = useState<Set<string>>(new Set())
  const [cancelTarget, setCancelTarget] = useState<ScheduledMessageRow | null>(null)

  const load = useCallback(async () => {
    try {
      const res = await api.chats.scheduledAll(selectedAccountId || undefined)
      setItems(res.success ? res.data : [])
    } catch {
      setError('予約の一覧を読み込めませんでした。')
      setItems([])
    }
  }, [selectedAccountId])

  useEffect(() => {
    setItems(null)
    load()
  }, [load])

  const toggle = (id: string) =>
    setOpen((prev) => {
      const next = new Set(prev)
      if (next.has(id)) next.delete(id)
      else next.add(id)
      return next
    })

  return (
    <div>
      <Header title="予約メッセージ" description="個別チャットで予約した、まだ送っていないメッセージです。5分ごとに送るので、数分ずれます。" />
      {error && <Banner variant="error" className="mb-4">{error}</Banner>}
      {items === null ? (
        <div className="flex justify-center py-12"><Loader /></div>
      ) : items.length === 0 ? (
        <Empty title="予約はありません" description="個別チャットの時計のボタンから予約できます。" />
      ) : (
        <ul className="space-y-3">
          {items.map((m) => {
            const expanded = open.has(m.id)
            return (
              <li key={m.id} className="rounded-lg border border-gray-200 bg-white p-4">
                <div className="mb-2 flex flex-wrap items-center gap-x-3 gap-y-1">
                  <span className="font-semibold text-gray-900">{formatScheduledAt(m.scheduledAt)}</span>
                  {m.status === 'failed' && (
                    <span className="rounded bg-red-100 px-2 py-0.5 text-xs font-medium text-red-700">送れませんでした</span>
                  )}
                  <Link href={`/chats?friend=${m.friendId}`} className="flex items-center gap-2 text-sm text-gray-700 hover:underline">
                    {m.friendPictureUrl
                      ? <img src={m.friendPictureUrl} alt="" className="h-6 w-6 rounded-full" />
                      : <span className="h-6 w-6 rounded-full bg-gray-300" />}
                    {m.friendName || '名前なし'}
                  </Link>
                  {!selectedAccountId && m.accountName && <span className="text-xs text-gray-400">{m.accountName}</span>}
                  {m.status === 'pending' && (
                    <Button type="button" size="xs" variant="secondary-destructive" className="ml-auto" onClick={() => setCancelTarget(m)}>
                      取り消す
                    </Button>
                  )}
                </div>
                {m.messageType === 'image' ? (
                  <p className="text-sm text-gray-500">[画像]</p>
                ) : (
                  <>
                    <p className={`whitespace-pre-wrap break-words text-sm text-gray-800 ${expanded ? '' : 'line-clamp-4'}`}>{m.content}</p>
                    <button type="button" className="mt-1 text-xs text-gray-500 underline" onClick={() => toggle(m.id)}>
                      {expanded ? '閉じる' : '全文を見る'}
                    </button>
                  </>
                )}
                {m.status === 'failed' && m.error && <p className="mt-2 text-xs text-red-600">{m.error}</p>}
              </li>
            )
          })}
        </ul>
      )}
      {cancelTarget && (
        <CancelScheduledDialog
          target={cancelTarget}
          onClose={() => setCancelTarget(null)}
          onConfirm={async () => {
            const target = cancelTarget
            setCancelTarget(null)
            try {
              await api.chats.cancelScheduled(target.id)
            } catch {
              setError('予約の取り消しに失敗しました（もう送られた可能性があります）。')
            }
            await load()
            window.dispatchEvent(new Event(UNANSWERED_REFRESH_EVENT))
          }}
        />
      )}
    </div>
  )
}
