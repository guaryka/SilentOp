import { driver, type DriveStep } from 'driver.js'
import 'driver.js/dist/driver.css'

/** 'done' | 'dismissed' once the user has answered the tour prompt. */
export const TOUR_KEY = 'silentop_tour'
/** Set to the phase to run before navigating; the page starts it on arrival. */
export const TOUR_PENDING_KEY = 'silentop_tour_pending'

/** The tour's parts, in order. Each one runs on the page of the same name. */
export const TOUR_PHASES = ['calendar', 'news', 'accounts'] as const
export type TourPhase = (typeof TOUR_PHASES)[number]
type GoTo = (path: string) => void
/** Ends this part and continues the tour on the page of the next one. */
type Continue = (next: TourPhase) => void

const LABEL: Record<TourPhase, string> = { calendar: 'Calendar', news: 'News', accounts: 'Accounts' }
/** What must be on the page before its part can start. */
const ANCHOR: Record<TourPhase, string> = { calendar: 'cal-nav', news: 'news-nav', accounts: 'acct-add' }

const isMobile = () => window.matchMedia('(max-width: 768px)').matches

/** The size slider hides off-screen until the pointer nears the edge; pin it open while its step shows. */
const SIZE_PIN = 'tourSize'
const pinSize = (on: boolean) => {
  if (on) document.documentElement.dataset[SIZE_PIN] = ''
  else delete document.documentElement.dataset[SIZE_PIN]
}

// The steps below clean up with `signal`, which ends together with the step. onDeselected would miss
// people who click on before the highlight has finished moving.

/** The size slider, on the calendar and on the news page. */
function sizeStep(title: string, description: string): DriveStep {
  return {
    element: '[data-tour="size"]',
    popover: { title, description, side: 'left', align: 'center' },
    onHighlightStarted: (_slider, _step, { signal }) => {
      pinSize(true)
      signal?.addEventListener('abort', () => pinSize(false))
    },
  }
}

/** Last step of a part: points at the next page in the menu and continues the tour there. */
function nextPage(next: TourPhase, onContinue: Continue, title: string, description: string): DriveStep {
  const button = `Go to ${LABEL[next]} →`
  const go = () => onContinue(next)
  return {
    element: `[data-tour="${next}-link"]`,
    popover: {
      title,
      description,
      side: isMobile() ? 'bottom' : 'right',
      nextBtnText: button,
      doneBtnText: button,
      onNextClick: go,
    },
    // Clicking the highlighted link itself continues the tour too
    onHighlightStarted: (link, _step, { signal }) => link?.addEventListener('click', go, { signal }),
  }
}

/** Part 1, on /calendar. */
function calendarSteps(onContinue: Continue): DriveStep[] {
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
        description: 'Net P&L, green vs red days, win rate across all trades, average green / red day and your best and worst day.',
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
              : 'Green days made money, red days lost it. P&L, trade count and win rate sit in the corner; weekly totals are on the right. Right-click a day to see its trades or export that day as an image.',
            side: 'top',
          },
    },
    sizeStep(
      'Calendar size',
      'Move your pointer to the right edge of the screen to bring up this slider. Drag it, or use + and −, to make the calendar bigger or smaller; click the % to reset to 100%. Your size is remembered on this device.'
    ),
    nextPage(
      'news',
      onContinue,
      'Next: economic news',
      'Big releases can swing the market while you are in a trade. Let’s open the News page and see what is coming up this week.'
    ),
  ]
}

/** Part 2, on /news. */
function newsSteps(onContinue: Continue): DriveStep[] {
  return [
    {
      element: '[data-tour="news-list"]',
      popover: {
        title: 'This week’s releases',
        description:
          'The next release is highlighted with a countdown. Red is high impact, orange medium, yellow low; gray is a bank holiday.',
        side: 'top',
      },
    },
    {
      element: '[data-tour="news-zone"]',
      popover: {
        title: 'Your time zone',
        description: 'Times follow this device until you pick another time zone here. You can search by city, country or GMT offset.',
        side: 'bottom',
        align: 'start',
      },
      // The list would open underneath the tour's dark overlay
      disableActiveInteraction: true,
    },
    {
      element: '[data-tour="news-filter"]',
      popover: {
        title: 'Pick what you see',
        description: 'Open this to tick the impact, event types and currencies you want to see. Your choice is remembered on this device.',
        side: 'bottom',
        align: 'end',
      },
      disableActiveInteraction: true,
    },
    {
      element: '[data-tour="news-nav"]',
      popover: {
        title: 'Other weeks',
        description: 'Every week is saved, so you can step back to earlier ones. Next week appears here on Sunday.',
        side: 'bottom',
        align: isMobile() ? 'center' : 'end',
      },
    },
    sizeStep(
      'News size',
      'The same slider as on the calendar: move your pointer to the right edge of the screen to bring it up. The news list keeps its own size.'
    ),
    nextPage(
      'accounts',
      onContinue,
      'Next: your accounts',
      'Trades come in per account. Let’s open the Accounts page and see how to set one up.'
    ),
  ]
}

/** Part 3, on /accounts. */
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

// getClientRects() instead of offsetParent: fixed elements (the size slider) have no offsetParent.
const visible = (s: DriveStep) => {
  const el = typeof s.element === 'string' ? document.querySelector<HTMLElement>(s.element) : null
  return !!el && el.getClientRects().length > 0
}

export function startTour(goTo: GoTo, phase: TourPhase = 'calendar') {
  let handingOff = false
  const onContinue: Continue = (next) => {
    sessionStorage.setItem(TOUR_PENDING_KEY, next)
    handingOff = true
    tour.destroy()
    goTo(`/${next}`)
  }

  // Only include steps whose target is on screen (e.g. no account select before the first account exists).
  const build = { calendar: calendarSteps, news: newsSteps, accounts: accountsSteps }[phase]
  const steps = build(onContinue).filter(visible)
  if (!steps.length) return

  const tour = driver({
    steps,
    showProgress: true,
    progressText: `${LABEL[phase]} · {{current}} of {{total}}`,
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

/** Start a phase once its page has loaded, or after 4 seconds if the data takes longer. */
export function startTourWhenReady(goTo: GoTo, phase: TourPhase) {
  const anchor = `[data-tour="${ANCHOR[phase]}"]`
  const started = Date.now()
  const tick = () => {
    const loaded = document.querySelector(anchor) && !document.querySelector('.spinner')
    if (loaded || Date.now() - started > 4000) {
      // A short pause so the layout settles before highlighting.
      setTimeout(() => startTour(goTo, phase), 350)
      return
    }
    setTimeout(tick, 100)
  }
  tick()
}
