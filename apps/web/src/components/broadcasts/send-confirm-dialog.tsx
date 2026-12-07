'use client'

import { useState, useEffect } from 'react'
import ConfirmDialog from '@/components/ui/confirm-dialog'
import { Loader } from '@cloudflare/kumo/components/loader'

interface PerAccountBreakdown {
  accountId: string
  accountName: string
  sendCount: number
}

interface SendConfirmDialogProps {
  title: string
  targetCount: number
  accountName: string
  /** true で multi-account 配信としてレンダリングする (perAccount=[] でも単アカ表示にしない). */
  isMultiAccount?: boolean
  perAccount?: PerAccountBreakdown[]
  onConfirm: () => void
  onCancel: () => void
}

export default function SendConfirmDialog({ title, targetCount, accountName, isMultiAccount, perAccount, onConfirm, onCancel }: SendConfirmDialogProps) {
  const [countdown, setCountdown] = useState(3)

  useEffect(() => {
    if (countdown <= 0) return
    const timer = setTimeout(() => setCountdown(c => c - 1), 1000)
    return () => clearTimeout(timer)
  }, [countdown])

  const showBreakdown = isMultiAccount === true

  return (
    <ConfirmDialog
      open
      title="配信を送信しますか？"
      description="送信後は取り消せません。対象とアカウントを確認してください。"
      confirmLabel={countdown > 0 ? `送信する (${countdown})` : '送信する'}
      tone="primary"
      confirmDisabled={countdown > 0}
      onConfirm={onConfirm}
      onClose={onCancel}
    >
      <dl className="space-y-2">
        <div className="flex justify-between">
          <dt className="text-kumo-subtle">タイトル</dt>
          <dd className="font-medium text-kumo-strong">{title}</dd>
        </div>
        <div className="flex justify-between">
          <dt className="text-kumo-subtle">対象</dt>
          <dd className="font-medium text-kumo-strong">{targetCount.toLocaleString('ja-JP')}人</dd>
        </div>
        {showBreakdown ? (
          <div>
            <dt className="mb-1 text-kumo-subtle">配信先</dt>
            <dd className="mt-1 space-y-1 border-t border-kumo-line pt-2">
              {perAccount === undefined ? (
                // データ未取得 (preview-count 読み込み中 or 失敗)。"全アカウント無効" と
                // 誤表示しないように loading 表示にする。
                <p className="flex items-center gap-2 text-xs text-kumo-subtle"><Loader size="sm" />読み込み中</p>
              ) : perAccount.length > 0 ? (
                perAccount.map((p) => (
                  <div key={p.accountId} className="flex justify-between text-xs">
                    <span className="text-kumo-default">{p.accountName}</span>
                    <span className="font-medium text-kumo-strong">{p.sendCount.toLocaleString('ja-JP')}通</span>
                  </div>
                ))
              ) : (
                <p className="text-xs text-kumo-warning">送信可能なアカウントがありません（全アカウント無効）</p>
              )}
            </dd>
          </div>
        ) : (
          <div className="flex justify-between">
            <dt className="text-kumo-subtle">アカウント</dt>
            <dd className="font-medium text-kumo-strong">{accountName}</dd>
          </div>
        )}
      </dl>
    </ConfirmDialog>
  )
}
