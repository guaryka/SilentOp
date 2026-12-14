'use client'

import { useEffect, useState } from 'react'
import { usePathname, useRouter } from 'next/navigation'
import { Compass, X } from 'lucide-react'
import { startTour, startTourWhenReady, TOUR_KEY, TOUR_PENDING_KEY, type TourPhase } from '@/lib/tour'

/**
 * First visit: a small card asks whether to take the tour; the answer is remembered.
 * Also starts the tour after "Take the tour" navigated here from another page.
 */
export function TourPrompt() {
  const router = useRouter()
  const pathname = (usePathname() || '').replace(/\/$/, '')
  const onCalendar = pathname.endsWith('/calendar')
  const page: TourPhase | null = onCalendar ? 'calendar' : pathname.endsWith('/accounts') ? 'accounts' : null
  // Rendered only after the client-side auth check, so localStorage is available here.
  const [answered, setAnswered] = useState(() => localStorage.getItem(TOUR_KEY) !== null)

  // Continue a tour that navigated here (calendar → accounts, or "Take the tour" from another page).
  useEffect(() => {
    if (!page || sessionStorage.getItem(TOUR_PENDING_KEY) !== page) return
    sessionStorage.removeItem(TOUR_PENDING_KEY)
    startTourWhenReady((path) => router.push(path), page)
  }, [page, router])

  if (answered || !onCalendar) return null

  const dismiss = () => {
    localStorage.setItem(TOUR_KEY, 'dismissed')
    setAnswered(true)
  }

  const start = () => {
    setAnswered(true)
    startTour((path) => router.push(path))
  }

  return (
    <div className="tour-prompt" role="dialog" aria-labelledby="tour-prompt-title">
      <button className="tour-prompt-close" onClick={dismiss} aria-label="Dismiss">
        <X />
      </button>
      <div className="tour-prompt-icon">
        <Compass />
      </div>
      <div className="tour-prompt-body">
        <div id="tour-prompt-title" className="tour-prompt-title">
          New to SilentOp?
        </div>
        <p>Take a quick tour of the calendar and accounts. It takes about a minute.</p>
        <div className="tour-prompt-actions">
          <button className="btn btn-ghost btn-sm" onClick={dismiss}>
            No thanks
          </button>
          <button className="btn btn-sm tour-start-btn" onClick={start}>
            Start tour
          </button>
        </div>
      </div>
    </div>
  )
}
