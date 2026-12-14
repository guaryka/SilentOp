import { driver, type DriveStep } from 'driver.js'
import 'driver.js/dist/driver.css'

/** 'done' | 'dismissed' once the user has answered the tour prompt. */
export const TOUR_KEY = 'silentop_tour'
/** Set before navigating to /calendar so the tour starts there. */
export const TOUR_PENDING_KEY = 'silentop_tour_pending'

/**
 * Steps are built when the tour starts, so the text matches what is on screen:
 * phone vs desktop (sidebar is a top bar, no week column, no keyboard) and Month vs Year view.
 */
function buildSteps(): DriveStep[] {
  const mobile = window.matchMedia('(max-width: 768px)').matches
  const yearView = !!document.querySelector('.year-grid[data-tour="cal-grid"]')
  const nav = mobile ? 'bottom' : 'right'

  return [
    {
      element: '[data-tour="accounts-link"]',
      popover: {
        title: 'Your accounts',
        description:
          'Add each prop-firm account here (The5ers or FTMO). Every account gets a private Account ID that your EA uses to send closed trades. Blown an account? Close it to keep its history read-only.',
        side: nav,
      },
    },
    {
      element: '[data-tour="cal-nav"]',
      popover: {
        title: 'Move through time',
        description: yearView
          ? 'Step to the previous or next year.'
          : 'Step back and forward, or tap the month to pick any month and year. “Jump to today” is at the bottom of that picker.',
        side: 'bottom',
        align: mobile ? 'center' : 'start',
      },
    },
    {
      element: '[data-tour="account-select"]',
      popover: {
        title: 'Switch account',
        description: 'The calendar shows one account at a time. Closed accounts are marked “Closed”.',
        side: 'bottom',
        align: mobile ? 'start' : 'end',
      },
    },
    {
      element: '[data-tour="cal-more"]',
      popover: {
        title: 'More options',
        description: mobile
          ? 'Switch between Month and Year, jump to today, or export the calendar as an image to save or share.'
          : 'Switch between Month and Year, jump to today, or export the calendar as an image. Shortcuts: ← → move, T today, M / Y view, E export.',
        side: 'bottom',
        align: 'end',
      },
    },
    {
      element: '[data-tour="cal-stats"]',
      popover: {
        title: yearView ? 'Year at a glance' : 'Month at a glance',
        description: 'Net P&L, green vs red days, day win rate, average green / red day and your best and worst day.',
        side: 'bottom',
      },
    },
    {
      element: '[data-tour="cal-grid"]',
      popover: yearView
        ? {
            title: 'Your year',
            description:
              'Every trading day of the year. Green made money, red lost it; the stronger the colour, the bigger the day. Click a month to open it.',
            side: 'top',
          }
        : {
            title: 'Your trading days',
            description: mobile
              ? 'Green days made money, red days lost it, with the day’s P&L in the corner. Tap a day to see its trades.'
              : 'Green days made money, red days lost it. P&L, trade count and win rate sit in the corner; weekly totals are on the right. Click a day to see its trades.',
            side: 'top',
          },
    },
    {
      element: '[data-tour="tour-btn"]',
      popover: {
        title: 'That’s it',
        description: mobile
          ? 'Replay this tour from here any time. Next to it you can switch between light and dark theme.'
          : 'Replay this tour from here any time. Below it: light / dark theme. Hover the sidebar edge to collapse it.',
        side: nav,
        align: mobile ? 'end' : 'start',
      },
    },
  ]
}

export function startTour() {
  // Only include steps whose target is on screen (e.g. no account select before the first account exists).
  const steps = buildSteps().filter((s) => {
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
