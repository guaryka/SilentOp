export const dashboard = {
  header: {
    welcome: 'Chào mừng trở lại, {name}',
    desc: '{account} — {count} lệnh',
    title: 'Tổng quan',
    subtitle: 'Hiệu suất giao dịch của bạn trong nháy mắt',
    allAccounts: 'Tất cả tài khoản'
  },
  stats: {
    netProfit: 'Lợi nhuận ròng',
    winRate: 'Tỷ lệ thắng',
    winsLosses: '{wins} thắng · {losses} thua',
    profitFactor: 'Hệ số lợi nhuận',
    volumeCount: 'Khối lượng / Số lệnh',
    avgWinLoss: 'Trung bình Thắng / Thua',
    lots: '{count} Lots',
    tradesCount: 'Trên tổng số {count} lệnh',
    volumeSub: 'Khối lượng: {count} Lots',
    totalTrades: 'Tổng số lệnh',
    totalProfitLoss: 'Tổng: {profit} / -{loss}',
    streakWins: 'Chuỗi thắng: +{count}',
    streakLosses: 'Chuỗi thua: {count}',
    noStreak: 'Không có chuỗi thắng/thua',
    riskRewardGood: 'Tỷ lệ Lợi nhuận/Rủi ro tốt',
    riskRewardImprove: 'Cần cải thiện thêm'
  },
  filters: {
    allAccounts: 'Tất cả tài khoản ({count} lệnh)',
    accountFilter: 'Lọc tài khoản',
    direction: 'Hướng lệnh',
    allDirections: 'Tất cả',
    buy: 'Mua (Buy)',
    sell: 'Bán (Sell)',
    searchPlaceholder: 'Tìm kiếm Symbol / Ticket'
  },
  charts: {
    equityCurve: 'Biểu đồ vốn (P&L)',
    balance: 'Số dư',
    accumulatedDesc: 'Tăng trưởng tích lũy bắt đầu từ số dư {balance}',
    noTrades: 'Chưa có dữ liệu giao dịch.',
    importPrompt: 'Nhập tệp CSV để tạo biểu đồ tài khoản.'
  },
  metrics: {
    title: 'Chỉ số hiệu suất',
    subtitle: 'Phân tích tỷ lệ và các mức cực trị lịch sử',
    avgWin: 'Lợi nhuận TB',
    avgLoss: 'Thua lỗ TB',
    bestTrade: 'Lệnh thắng lớn nhất',
    worstTrade: 'Lệnh thua lớn nhất',
    maxDrawdown: 'Sụt giảm tài khoản lớn nhất',
    tipProfitability: 'Lợi nhuận trung bình lớn hơn thua lỗ trung bình. Điều này giúp duy trì lợi nhuận.'
  },
  table: {
    recentTrades: 'Các lệnh gần đây',
    recentDesc: 'Các giao dịch mới nhất',
    viewAll: 'Xem tất cả',
    symbol: 'Sản phẩm',
    type: 'Loại',
    lots: 'Khối lượng',
    openPrice: 'Giá mở',
    closePrice: 'Giá đóng',
    closeTime: 'Thời gian đóng',
    profit: 'Lợi nhuận',
    ticket: 'Ticket',
    noTrades: 'Không tìm thấy lịch sử lệnh.'
  }
}
