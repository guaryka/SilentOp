import { driver, type DriveStep } from 'driver.js'
import 'driver.js/dist/driver.css'

/** 'done' | 'dismissed' once the user has answered the tour prompt. */
export const TOUR_KEY = 'silentop_tour'
/** Set to the phase to run ('calendar' | 'accounts') before navigating; the page starts it on arrival. */
export const TOUR_PENDING_KEY = 'silentop_tour_pending'

export type TourPhase = 'calendar' | 'accounts'
type GoTo = (path: string) => void

const isMobile = () => window.matchMedia('(max-width: 768px)').matches

/** Part 1, on /calendar. Its last step hands over to the Accounts page. */
function calendarSteps(goTo: GoTo, handOff: () => void): DriveStep[] {
  const mobile = isMobile()
  const yearView = !!document.querySelector('.year-grid[data-tour="cal-grid"]')

  return [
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
      element: '[data-tour="accounts-link"]',
      popover: {
        title: 'Next: your accounts',
        description: 'Trades come in per account. Let’s open the Accounts page and see how to set one up.',
        side: mobile ? 'bottom' : 'right',
        nextBtnText: 'Go to Accounts →',
        doneBtnText: 'Go to Accounts →',
        onNextClick: () => {
          sessionStorage.setItem(TOUR_PENDING_KEY, 'accounts')
          handOff()
          goTo('/accounts')
        },
      },
    },
  ]
}

/** Part 2, on /accounts. */
function accountsSteps(): DriveStep[] {
  const mobile = isMobile()
  const hasAccounts = !!document.querySelector('[data-tour="acct-row"]')

  return [
    {
      element: '[data-tour="acct-add"]',
      popover: {
        title: hasAccounts ? 'Add an account' : 'Add your first account',
        description:
          'Give it a name, pick the prop firm (The5ers or FTMO) and the starting balance. A unique Account ID is created for you.',
        side: 'bottom',
        align: 'end',
      },
    },
    {
      element: '[data-tour="acct-row"]',
      popover: {
        title: 'Your accounts',
        description: 'Each row shows the account, its prop firm and starting balance. Active accounts are listed first.',
        side: 'bottom',
      },
    },
    {
      element: '[data-tour="acct-id"]',
      popover: {
        title: 'Account ID',
        description:
          'Click to copy it, then paste it into your EA so its closed trades land on this account. Keep it private: anyone with it can send trades here.',
        side: 'bottom',
      },
    },
    {
      element: '[data-tour="acct-action"]',
      popover: {
        title: 'Edit, close or delete',
        description:
          'Rename the account or change its details. When an account is blown, Close it: it stays read-only with its full history and stops accepting trades. Delete removes it and all its trades.',
        side: mobile ? 'bottom' : 'left',
        align: 'start',
      },
    },
    {
      element: '[data-tour="acct-closed"]',
      popover: {
        title: 'Closed accounts',
        description: 'Closed accounts are marked like this and listed last. Open one with View to see its details or delete it.',
        side: 'bottom',
      },
    },
    {
      element: '[data-tour="tour-btn"]',
      popover: {
        title: 'That’s it',
        description: mobile
          ? 'Replay this tour from here any time. Next to it you can switch between light and dark theme.'
          : 'Replay this tour from here any time. Below it: light / dark theme. Hover the sidebar edge to collapse it.',
        side: mobile ? 'bottom' : 'right',
        align: mobile ? 'end' : 'start',
      },
    },
  ]
}

const visible = (s: DriveStep) => {
  const el = typeof s.element === 'string' ? document.querySelector<HTMLElement>(s.element) : null
  return !!el && el.offsetParent !== null
}

export function startTour(goTo: GoTo, phase: TourPhase = 'calendar') {
  let handingOff = false
  const handOff = () => {
    handingOff = true
    tour.destroy()
  }

  // Only include steps whose target is on screen (e.g. no account select before the first account exists).
  const steps = (phase === 'calendar' ? calendarSteps(goTo, handOff) : accountsSteps()).filter(visible)
  if (!steps.length) return

  const tour = driver({
    steps,
    showProgress: true,
    progressText: `${phase === 'calendar' ? 'Calendar' : 'Accounts'} · {{current}} of {{total}}`,
    nextBtnText: 'Next',
    prevBtnText: 'Back',
    doneBtnText: 'Done',
    popoverClass: 'so-tour',
    overlayColor: '#000',
    overlayOpacity: 0.55,
    stagePadding: 6,
    stageRadius: 10,
    onDestroyed: () => {
      if (!handingOff) localStorage.setItem(TOUR_KEY, 'done')
    },
  })
  tour.drive()
}

/** Start a phase once its page has rendered the first target (data may still be loading). */
export function startTourWhenReady(goTo: GoTo, phase: TourPhase) {
  const anchor = phase === 'calendar' ? '[data-tour="cal-nav"]' : '[data-tour="acct-add"]'
  const started = Date.now()
  const tick = () => {
    if (document.querySelector(anchor) || Date.now() - started > 4000) {
      // A short pause so loading spinners settle before highlighting.
      setTimeout(() => startTour(goTo, phase), 350)
      return
    }
    setTimeout(tick, 100)
  }
  tick()
}
