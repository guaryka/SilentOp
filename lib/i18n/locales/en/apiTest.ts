export const apiTest = {
  title: 'Supabase REST API Explorer Test',
  desc: 'Send direct HTTP requests to Supabase REST API Endpoint ({url}/rest/v1/...).',
  presets: {
    getAccounts: 'GET /trading_accounts',
    getTrades: 'GET /trades',
    postWin: '+ POST Win Trade',
    postLoss: '+ POST Loss Trade'
  },
  targetBar: {
    label: '🌐 Supabase Target Request URL:',
    copyFullUrl: 'Copy Full URL',
    copied: 'Copied'
  },
  requestConfig: {
    title: '🛠️ Request Configuration',
    attachAccount: 'Attach to Trading Account',
    noMt5Id: 'No MT5 ID',
    autoHeadersTitle: '🔑 Auto-Attached Headers:',
    payloadLabel: 'Payload Data (Form inputs or RAW JSON)',
    switchToForm: 'Switch to Form Fields',
    switchToRawJson: 'Switch to RAW JSON Editor',
    btnExecuting: 'Executing HTTP Fetch...',
    btnExecute: 'Send HTTP Fetch Request ({method} Supabase REST API)'
  },
  fields: {
    ticket: 'Ticket',
    symbol: 'Symbol',
    direction: 'Direction',
    lots: 'Lots',
    openPrice: 'OpenPrice',
    closePrice: 'ClosePrice',
    profit: 'Profit ($)',
    commission: 'Commission ($)',
    swap: 'Swap ($)',
    openTime: 'OpenTime',
    closeTime: 'CloseTime'
  },
  responsePanel: {
    bodyPreview: '📄 Request Body Preview',
    jsonPayload: 'JSON Payload',
    title: '📡 Response from Supabase REST API',
    idlePrompt: 'Click "Send HTTP Fetch Request" to directly test the Supabase Cloud REST API.'
  },
  error: {
    jsonFormat: 'Invalid JSON format',
    fetchFailed: 'Failed to send HTTP fetch to Supabase REST API'
  }
}
