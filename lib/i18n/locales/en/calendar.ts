export const calendar = {
  title: 'Trading Calendar',
  viewModes: {
    calendar: 'Calendar View',
    list: 'List View'
  },
  header: {
    title: 'Trading Calendar',
    desc: 'Detailed breakdown of daily performance, volumes, and metrics.'
  },
  days: {
    sun: 'Sun',
    mon: 'Mon',
    tue: 'Tue',
    wed: 'Wed',
    thu: 'Thu',
    fri: 'Fri',
    sat: 'Sat',
    weeklySummary: 'Weekly Summary'
  },
  cell: {
    trade: 'Trade',
    trades: 'Trades',
    total: 'Total',
    avg: 'Avg'
  },
  summary: {
    trades: '{count} trades',
    noTrades: 'No trades',
    winRate: 'Win Rate: {rate}',
    volume: 'Vol: {lots} lots'
  },
  details: {
    viewDetails: 'View Details',
    tradesForDate: 'Trades for {date}',
    buy: 'Buy',
    sell: 'Sell',
    volume: 'Volume',
    vol: 'Vol',
    entry: 'Entry',
    close: 'Close',
    noDateSelected: 'No date selected.',
    noDateSelectedDesc: 'Click on a day in the calendar to view details.'
  },
  monthlySummary: {
    title: 'Monthly Metrics Summary',
    desc: 'Historical calculations for {month}',
    daysTraded: 'DAYS TRADED:',
    avgPnL: 'AVG PNL:',
    totalPnL: 'TOTAL PNL:',
    winRateTag: '({rate}% Win Rate)',
    tradedAvgPnL: 'TRADED AVG PNL:',
    totalPnLByWeek: 'TOTAL PNL BY WEEK',
    avgPnLByWeek: 'AVERAGE PNL BY WEEK',
    weekNumber: 'WEEK {num}:'
  },
  controls: {
    today: 'Today',
    hideWeekends: 'Hide Weekends',
    showWeekends: 'Show Weekends',
    startMon: 'Start on Monday',
    startSun: 'Start on Sunday'
  }
}
