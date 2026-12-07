'use client'

// このリポジトリ独自: ブラウザ標準の alert / prompt の代わり。どの画面からも
//   const dialogs = useDialogs()
//   await dialogs.alert('保存しました')
//   const reason = await dialogs.prompt({ title: '理由を入力' })   // やめたら null
//   await dialogs.copy({ title: 'URL', value: url })
// のように呼ぶと、画面内の窓が出る。見た目は ConfirmDialog とそろえる。
import { createContext, useContext, useEffect, useState, type ReactNode } from 'react'
import { Button } from '@cloudflare/kumo/components/button'
import { Dialog } from '@cloudflare/kumo/components/dialog'
import { Input } from '@cloudflare/kumo/components/input'

type AlertOptions = { title?: string; tone?: 'info' | 'error' }
type PromptOptions = { title: string; description?: string; defaultValue?: string; placeholder?: string; confirmLabel?: string }
type CopyOptions = { title?: string; description?: string; value: string }

type Request =
  | { kind: 'alert'; message: string; opts: AlertOptions; resolve: () => void }
  | { kind: 'prompt'; opts: PromptOptions; resolve: (v: string | null) => void }
  | { kind: 'copy'; opts: CopyOptions; resolve: () => void }

type Dialogs = {
  alert: (message: string, opts?: AlertOptions) => Promise<void>
  prompt: (opts: PromptOptions) => Promise<string | null>
  copy: (opts: CopyOptions) => Promise<void>
}

const DialogsContext = createContext<Dialogs | null>(null)

export function useDialogs(): Dialogs {
  const ctx = useContext(DialogsContext)
  if (!ctx) throw new Error('useDialogs must be used inside DialogProvider')
  return ctx
}

export default function DialogProvider({ children }: { children: ReactNode }) {
  const [queue, setQueue] = useState<Request[]>([])
  const [text, setText] = useState('')
  const [copied, setCopied] = useState(false)
  const current = queue[0] ?? null

  // 出ている窓が替わったら、入力欄とコピー済みの印を初期化する
  useEffect(() => {
    setText(current?.kind === 'prompt' ? current.opts.defaultValue ?? '' : '')
    setCopied(false)
  }, [current])

  const finish = (value?: string | null) => {
    if (!current) return
    if (current.kind === 'prompt') current.resolve(value ?? null)
    else current.resolve()
    setQueue((q) => q.slice(1))
  }

  const [api] = useState<Dialogs>(() => {
    const push = (req: Request) => setQueue((q) => [...q, req])
    return {
    alert: (message, opts = {}) => new Promise<void>((resolve) => push({ kind: 'alert', message, opts, resolve })),
    prompt: (opts) => new Promise<string | null>((resolve) => push({ kind: 'prompt', opts, resolve })),
    copy: (opts) => new Promise<void>((resolve) => push({ kind: 'copy', opts, resolve })),
    }
  })

  const title =
    current?.kind === 'alert' ? current.opts.title ?? (current.opts.tone === 'error' ? 'うまくいきませんでした' : 'お知らせ')
    : current?.kind === 'prompt' ? current.opts.title
    : current?.kind === 'copy' ? current.opts.title ?? 'コピーしてください'
    : ''

  return (
    <DialogsContext.Provider value={api}>
      {children}
      <Dialog.Root
        role={current?.kind === 'alert' ? 'alertdialog' : 'dialog'}
        open={current !== null}
        onOpenChange={(open) => { if (!open) finish(null) }}
      >
        <Dialog size="base" className="p-6">
          <Dialog.Title className="text-lg font-semibold text-kumo-strong">{title}</Dialog.Title>
          {current?.kind === 'alert' && (
            <Dialog.Description className="mt-1 whitespace-pre-wrap break-words text-sm text-kumo-subtle">{current.message}</Dialog.Description>
          )}
          {(current?.kind === 'prompt' || current?.kind === 'copy') && current.opts.description && (
            <Dialog.Description className="mt-1 whitespace-pre-wrap break-words text-sm text-kumo-subtle">{current.opts.description}</Dialog.Description>
          )}
          {current?.kind === 'prompt' && (
            <form className="my-4" onSubmit={(e) => { e.preventDefault(); finish(text) }}>
              <Input aria-label={current.opts.title} value={text} placeholder={current.opts.placeholder} onChange={(e) => setText(e.target.value)} autoFocus className="w-full" />
            </form>
          )}
          {current?.kind === 'copy' && (
            <div className="my-4">
              <Input aria-label={title} value={current.opts.value} readOnly onFocus={(e) => e.target.select()} className="w-full" />
            </div>
          )}
          {current?.kind === 'alert' && <div className="h-6" />}
          <div className="flex justify-end gap-2">
            {current?.kind === 'alert' && <Button type="button" variant="primary" onClick={() => finish()}>OK</Button>}
            {current?.kind === 'prompt' && (
              <>
                <Button type="button" variant="secondary" onClick={() => finish(null)}>やめる</Button>
                <Button type="button" variant="primary" onClick={() => finish(text)}>{current.opts.confirmLabel ?? 'OK'}</Button>
              </>
            )}
            {current?.kind === 'copy' && (
              <>
                <Button type="button" variant="secondary" onClick={() => finish()}>閉じる</Button>
                <Button
                  type="button"
                  variant="primary"
                  onClick={async () => {
                    try {
                      await navigator.clipboard.writeText(current.opts.value)
                      setCopied(true)
                    } catch {
                      setCopied(false)
                    }
                  }}
                >
                  {copied ? 'コピーしました' : 'コピー'}
                </Button>
              </>
            )}
          </div>
        </Dialog>
      </Dialog.Root>
    </DialogsContext.Provider>
  )
}
