export const apiTest = {
  title: 'Kiểm Thử Supabase REST API Explorer',
  desc: 'Gửi HTTP request trực tiếp tới Supabase REST API Endpoint ({url}/rest/v1/...).',
  presets: {
    getAccounts: 'GET /trading_accounts',
    getTrades: 'GET /trades',
    postWin: '+ POST Lệnh Thắng',
    postLoss: '+ POST Lệnh Thua'
  },
  targetBar: {
    label: '🌐 Supabase Target Request URL:',
    copyFullUrl: 'Copy Full URL',
    copied: 'Đã copy'
  },
  requestConfig: {
    title: '🛠️ Cấu hình Request',
    attachAccount: 'Gắn với Tài khoản Giao dịch (Trading Account)',
    noMt5Id: 'Không có số MT5',
    autoHeadersTitle: '🔑 Headers Tự Động Đính Kèm:',
    payloadLabel: 'Payload Data (Mẫu nhập hoặc RAW JSON)',
    switchToForm: 'Chuyển sang Nhập Form',
    switchToRawJson: 'Chuyển sang Trình soạn RAW JSON',
    btnExecuting: 'Đang thực thi HTTP Fetch...',
    btnExecute: 'Gửi Request HTTP Fetch ({method} Supabase REST API)'
  },
  fields: {
    ticket: 'Ticket',
    symbol: 'Symbol',
    direction: 'Hướng lệnh',
    lots: 'Khối lượng',
    openPrice: 'Giá mở',
    closePrice: 'Giá đóng',
    profit: 'Lợi nhuận ($)',
    commission: 'Hoa hồng ($)',
    swap: 'Phí Swap ($)',
    openTime: 'Thời gian mở',
    closeTime: 'Thời gian đóng'
  },
  responsePanel: {
    bodyPreview: '📄 Xem trước Request Body',
    jsonPayload: 'JSON Payload',
    title: '📡 Phản Hồi Từ Supabase REST API',
    idlePrompt: 'Bấm "Gửi Request HTTP Fetch" để kiểm thử trực tiếp REST API Supabase Cloud.'
  },
  error: {
    jsonFormat: 'Lỗi định dạng JSON',
    fetchFailed: 'Lỗi gửi HTTP fetch đến Supabase REST API'
  }
}
