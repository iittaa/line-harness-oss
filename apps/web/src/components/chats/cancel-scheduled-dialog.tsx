'use client'

// このリポジトリ独自: 予約送信の取り消しの確認。個別チャットと予約メッセージの一覧で共有する
import { Button } from '@cloudflare/kumo/components/button'
import { Dialog } from '@cloudflare/kumo/components/dialog'

export type ScheduledMessage = { id: string; messageType: string; content: string; scheduledAt: string }

export function formatScheduledAt(iso: string): string {
  return new Date(iso).toLocaleString('ja-JP', { month: 'numeric', day: 'numeric', weekday: 'short', hour: '2-digit', minute: '2-digit' })
}

export default function CancelScheduledDialog({ target, onConfirm, onClose }: {
  target: ScheduledMessage
  onConfirm: () => void
  onClose: () => void
}) {
  return (
    <Dialog.Root role="alertdialog" open onOpenChange={(open) => { if (!open) onClose() }}>
      <Dialog size="base" className="p-6">
        <Dialog.Title className="text-lg font-semibold text-kumo-strong">この予約を取り消しますか？</Dialog.Title>
        <Dialog.Description className="mt-1 text-sm text-kumo-subtle">取り消すと元に戻せません。送るときは、もう一度予約し直してください。</Dialog.Description>
        <dl className="my-4 space-y-2 text-sm">
          <div className="flex justify-between">
            <dt className="text-kumo-subtle">送信予定</dt>
            <dd className="font-medium text-kumo-strong">{formatScheduledAt(target.scheduledAt)}</dd>
          </div>
          <div>
            <dt className="text-kumo-subtle">本文</dt>
            <dd className="mt-1 line-clamp-3 whitespace-pre-wrap text-kumo-default">
              {target.messageType === 'image' ? '[画像]' : target.content}
            </dd>
          </div>
        </dl>
        <div className="flex justify-end gap-2">
          <Button type="button" variant="secondary" onClick={onClose}>やめる</Button>
          <Button type="button" variant="destructive" onClick={onConfirm}>取り消す</Button>
        </div>
      </Dialog>
    </Dialog.Root>
  )
}
