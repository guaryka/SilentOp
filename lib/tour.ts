import { driver, type DriveStep } from 'driver.js'
import 'driver.js/dist/driver.css'

/** 'done' | 'dismissed' once the user has answered the tour prompt. */
export const TOUR_KEY = 'silentop_tour'
/** Set before navigating to /calendar so the tour starts there. */
export const TOUR_PENDING_KEY = 'silentop_tour_pending'

const STEPS: DriveStep[] = [
  {
    element: '[data-tour="accounts-link"]',
    popover: {
      title: 'Your accounts',
      description:
        'Add each prop-firm account here. Every account gets a private Account ID that your EA uses to send closed trades.',
      side: 'right',
    },
  },
  {
    element: '[data-tour="cal-nav"]',
    popover: {
      title: 'Move through time',
      description: 'Step back and forward, click the title to jump to any month or year, or hit Today.',
      side: 'bottom',
      align: 'start',
    },
  },
  {
    element: '[data-tour="account-select"]',
    popover: {
      title: 'Switch account',
      description: 'The calendar shows one account at a time. Pick which one here.',
      side: 'bottom',
      align: 'end',
    },
  },
  {
    element: '[data-tour="cal-export"]',
    popover: {
      title: 'Share your month',
      description: 'Export the month or year as a clean PNG: dark or light, with or without dollar amounts.',
      side: 'bottom',
      align: 'end',
    },
  },
  {
    element: '[data-tour="cal-view"]',
    popover: {
      title: 'Month or year',
      description: 'Switch to Year to see all twelve months at once. Stronger colour means a bigger day.',
      side: 'bottom',
      align: 'end',
    },
  },
  {
    element: '[data-tour="cal-stats"]',
    popover: {
      title: 'Period stats',
      description: 'Net P&L, green vs red days, day win rate, averages and your best and worst day.',
      side: 'bottom',
    },
  },
  {
    element: '[data-tour="cal-grid"]',
    popover: {
      title: 'Your trading days',
      description:
        'Green days made money, red days lost it. P&L, trade count and win rate sit in the corner; weekly totals are on the right. Click any day to see its trades.',
      side: 'top',
    },
  },
  {
    element: '[data-tour="tour-btn"]',
    popover: {
      title: 'That’s it',
      description: 'You can replay this tour from here at any time.',
      side: 'right',
    },
  },
]

export function startTour() {
  // Only include steps whose target is on screen (e.g. no account select before the first account exists).
  const steps = STEPS.filter((s) => {
    const el = typeof s.element === 'string' ? document.querySelector<HTMLElement>(s.element) : null
    return el && el.offsetParent !== null
  })
  if (!steps.length) return

  const tour = driver({
    steps,
    showProgress: true,
    progressText: '{{current}} of {{total}}',
    nextBtnText: 'Next',
    prevBtnText: 'Back',
    doneBtnText: 'Done',
    popoverClass: 'so-tour',
    overlayColor: '#000',
    overlayOpacity: 0.55,
    stagePadding: 6,
    stageRadius: 10,
    onDestroyed: () => localStorage.setItem(TOUR_KEY, 'done'),
  })
  tour.drive()
}
