'use client'

// このリポジトリ独自: 確認の窓はすべてこれを使う（見出し・説明・中身・ボタンの並びをそろえる）。
// ブラウザ標準の confirm は使わない。
import type { ReactNode } from 'react'
import { Button } from '@cloudflare/kumo/components/button'
import { Dialog } from '@cloudflare/kumo/components/dialog'

export default function ConfirmDialog({
  open,
  title,
  description,
  children,
  confirmLabel,
  cancelLabel = 'やめる',
  tone = 'danger',
  loading = false,
  confirmDisabled = false,
  onConfirm,
  onClose,
}: {
  open: boolean
  title: ReactNode
  description?: ReactNode
  /** 説明の下に出す中身（対象の名前・件数など） */
  children?: ReactNode
  confirmLabel: ReactNode
  cancelLabel?: ReactNode
  /** danger = 消す・取り消すなど戻せない操作（赤いボタン）。primary = それ以外 */
  tone?: 'danger' | 'primary'
  loading?: boolean
  confirmDisabled?: boolean
  onConfirm: () => void
  onClose: () => void
}) {
  return (
    <Dialog.Root role="alertdialog" open={open} onOpenChange={(next) => { if (!next && !loading) onClose() }}>
      <Dialog size="base" className="p-6">
        <Dialog.Title className="text-lg font-semibold text-kumo-strong">{title}</Dialog.Title>
        {description && <Dialog.Description className="mt-1 text-sm text-kumo-subtle">{description}</Dialog.Description>}
        {children ? <div className="my-4 text-sm">{children}</div> : <div className="h-6" />}
        <div className="flex justify-end gap-2">
          <Button type="button" variant="secondary" onClick={onClose} disabled={loading}>{cancelLabel}</Button>
          <Button
            type="button"
            variant={tone === 'danger' ? 'destructive' : 'primary'}
            onClick={onConfirm}
            loading={loading}
            disabled={confirmDisabled}
          >
            {confirmLabel}
          </Button>
        </div>
      </Dialog>
    </Dialog.Root>
  )
}
