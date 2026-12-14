'use client'

import { useEffect, useMemo, useState } from 'react'
import { useTheme } from 'next-themes'
import { Check, Copy, Download, Share2 } from 'lucide-react'
import type { DayStats } from '@/lib/calendar'
import { canvasToBlob, exportFileName, loadLogo, renderCalendarImage } from '@/lib/exportImage'
import { Modal } from '@/components/ui/Modal'
import { cn } from '@/lib/utils'

const BASE_PATH = process.env.NEXT_PUBLIC_BASE_PATH || ''

interface Props {
  view: 'month' | 'year' | 'day'
  date: Date
  byDay: Map<string, DayStats>
  accountName?: string
  onClose: () => void
}

export function ExportDialog({ view, date, byDay, accountName, onClose }: Props) {
  const { resolvedTheme } = useTheme()
  const [theme, setTheme] = useState<'dark' | 'light'>(resolvedTheme === 'light' ? 'light' : 'dark')
  const [showAccount, setShowAccount] = useState(true)
  const [showAmounts, setShowAmounts] = useState(true)
  const [logo, setLogo] = useState<HTMLImageElement | null | undefined>(undefined)
  const [status, setStatus] = useState<{ kind: 'copied' | 'error'; text: string } | null>(null)

  useEffect(() => {
    let alive = true
    loadLogo(`${BASE_PATH}/logo.png`).then((img) => alive && setLogo(img))
    return () => {
      alive = false
    }
  }, [])

  // Wait for the logo before the first draw, and for web fonts so canvas text uses Geist.
  const [fontsReady, setFontsReady] = useState(false)
  useEffect(() => {
    let alive = true
    document.fonts.ready.then(() => alive && setFontsReady(true))
    return () => {
      alive = false
    }
  }, [])

  const canvas = useMemo(() => {
    if (logo === undefined || !fontsReady) return null
    return renderCalendarImage({
      view,
      date,
      byDay,
      theme,
      accountName: showAccount ? accountName : undefined,
      showAmounts,
      logo,
    })
  }, [view, date, byDay, theme, showAccount, accountName, showAmounts, logo, fontsReady])

  const preview = useMemo(() => canvas?.toDataURL('image/png') ?? null, [canvas])
  const fileName = exportFileName({ view, date })

  const flash = (s: { kind: 'copied' | 'error'; text: string }) => {
    setStatus(s)
    setTimeout(() => setStatus(null), 1800)
  }

  const download = () => {
    if (!preview) return
    const a = document.createElement('a')
    a.href = preview
    a.download = fileName
    a.click()
  }

  const canCopy = typeof window !== 'undefined' && 'ClipboardItem' in window && !!navigator.clipboard?.write
  const copy = async () => {
    if (!canvas) return
    try {
      await navigator.clipboard.write([new ClipboardItem({ 'image/png': canvasToBlob(canvas) })])
      flash({ kind: 'copied', text: 'Copied' })
    } catch {
      flash({ kind: 'error', text: 'Copy not allowed' })
    }
  }

  // Native share sheet: phones only, and only when the browser can share files.
  const canShare = typeof navigator !== 'undefined' && typeof navigator.canShare === 'function' && /Mobi|Android|iPhone|iPad/i.test(navigator.userAgent)
  const share = async () => {
    if (!canvas) return
    try {
      const file = new File([await canvasToBlob(canvas)], fileName, { type: 'image/png' })
      if (!navigator.canShare({ files: [file] })) return download()
      await navigator.share({ files: [file], title: 'SilentOp' })
    } catch {
      /* user cancelled */
    }
  }

  return (
    <Modal
      title={`Export ${view} as image`}
      onClose={onClose}
      size="wide"
      footer={
        <>
          {status && <span className={cn('export-status', status.kind === 'error' && 'is-error')}>{status.text}</span>}
          {canCopy && (
            <button className="btn btn-outline" onClick={copy} disabled={!canvas}>
              {status?.kind === 'copied' ? <Check /> : <Copy />} Copy
            </button>
          )}
          {canShare && (
            <button className="btn btn-outline" onClick={share} disabled={!canvas}>
              <Share2 /> Share
            </button>
          )}
          <button className="btn btn-primary" onClick={download} disabled={!canvas}>
            <Download /> Download PNG
          </button>
        </>
      }
    >
      <div className="export-preview">
        {preview ? <img src={preview} alt={view === 'day' ? 'Day image preview' : 'Calendar image preview'} /> : <div className="spinner" />}
      </div>

      <div className="export-options">
        <div className="segmented" role="radiogroup" aria-label="Image theme">
          {(['dark', 'light'] as const).map((t) => (
            <button key={t} role="radio" aria-checked={theme === t} className={cn(theme === t && 'seg-active')} onClick={() => setTheme(t)}>
              {t === 'dark' ? 'Dark' : 'Light'}
            </button>
          ))}
        </div>
        <label className="check">
          <input type="checkbox" checked={showAmounts} onChange={(e) => setShowAmounts(e.target.checked)} />
          <span>Show $ amounts</span>
        </label>
        {accountName && (
          <label className="check">
            <input type="checkbox" checked={showAccount} onChange={(e) => setShowAccount(e.target.checked)} />
            <span>Show account name</span>
          </label>
        )}
      </div>
    </Modal>
  )
}
