export const dashboard = {
  header: {
    welcome: 'Welcome back, {name}',
    desc: '{account} — {count} trades',
    title: 'Overview',
    subtitle: 'Your trading performance at a glance',
    allAccounts: 'All Accounts'
  },
  stats: {
    netProfit: 'Net P&L',
    winRate: 'Win Rate',
    winsLosses: '{wins} wins · {losses} losses',
    profitFactor: 'Profit Factor',
    volumeCount: 'Volume / Count',
    avgWinLoss: 'Avg Win / Loss',
    lots: '{count} Lots',
    tradesCount: 'Across {count} trades',
    volumeSub: 'Volume: {count} Lots',
    totalTrades: 'Total Trades',
    totalProfitLoss: 'Total: {profit} / -{loss}',
    streakWins: 'Streak: +{count} Wins',
    streakLosses: 'Streak: {count} Losses',
    noStreak: 'No active streak',
    riskRewardGood: 'Excellent risk reward',
    riskRewardImprove: 'Room to improve'
  },
  filters: {
    allAccounts: 'All Accounts ({count} trades)',
    accountFilter: 'Account Filter',
    direction: 'Direction',
    allDirections: 'All',
    buy: 'Buy',
    sell: 'Sell',
    searchPlaceholder: 'Search Symbol / Ticket'
  },
  charts: {
    equityCurve: 'Equity Curve (P&L)',
    balance: 'Balance',
    accumulatedDesc: 'Accumulated growth starting from {balance} balance',
    noTrades: 'No trades imported yet.',
    importPrompt: 'Import a CSV file to generate your equity curve.'
  },
  metrics: {
    title: 'Performance Metrics',
    subtitle: 'Historical extremes and ratio analytics',
    avgWin: 'Average Win',
    avgLoss: 'Average Loss',
    bestTrade: 'Best Trade',
    worstTrade: 'Worst Trade',
    maxDrawdown: 'Max Drawdown',
    tipProfitability: 'Avg win size is greater than avg loss. This maintains profitability.'
  },
  table: {
    recentTrades: 'Recent Trades',
    recentDesc: 'Latest trading records',
    viewAll: 'View All',
    symbol: 'Symbol',
    type: 'Type',
    lots: 'Lots',
    openPrice: 'Open Price',
    closePrice: 'Close Price',
    closeTime: 'Close Time',
    profit: 'Profit',
    ticket: 'Ticket',
    noTrades: 'No trade history found.'
  }
}
