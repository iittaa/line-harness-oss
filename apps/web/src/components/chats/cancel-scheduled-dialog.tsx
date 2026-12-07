'use client'

// このリポジトリ独自: 予約送信の取り消しの確認。個別チャットと予約メッセージの一覧で共有する
import ConfirmDialog from '@/components/ui/confirm-dialog'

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
    <ConfirmDialog
      open
      title="この予約を取り消しますか？"
      description="取り消すと元に戻せません。送るときは、もう一度予約し直してください。"
      confirmLabel="取り消す"
      onConfirm={onConfirm}
      onClose={onClose}
    >
      <dl className="space-y-2">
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
    </ConfirmDialog>
  )
}
