export const calendar = {
  title: 'Lịch Giao Dịch',
  viewModes: {
    calendar: 'Dạng Lịch',
    list: 'Dạng Danh Sách'
  },
  header: {
    title: 'Lịch Giao Dịch',
    desc: 'Báo cáo chi tiết về hiệu suất hàng ngày, khối lượng và các chỉ số.'
  },
  days: {
    sun: 'CN',
    mon: 'T2',
    tue: 'T3',
    wed: 'T4',
    thu: 'T5',
    fri: 'T6',
    sat: 'T7',
    weeklySummary: 'Tổng kết tuần'
  },
  cell: {
    trade: 'Lệnh',
    trades: 'Lệnh',
    total: 'Tổng',
    avg: 'TB'
  },
  summary: {
    trades: '{count} lệnh',
    noTrades: 'Không có lệnh',
    winRate: 'Tỷ lệ thắng: {rate}',
    volume: 'Khối lượng: {lots} lots'
  },
  details: {
    viewDetails: 'Xem chi tiết',
    tradesForDate: 'Danh sách lệnh ngày {date}',
    buy: 'Mua',
    sell: 'Bán',
    volume: 'Khối lượng',
    vol: 'KL',
    entry: 'Giá vào',
    close: 'Giá đóng',
    noDateSelected: 'Chưa chọn ngày.',
    noDateSelectedDesc: 'Nhấp hoặc chuột phải vào một ngày để xem chi tiết.'
  },
  monthlySummary: {
    title: 'Tổng kết chỉ số hàng tháng',
    desc: 'Tính toán lịch sử cho {month}',
    daysTraded: 'SỐ NGÀY GIAO DỊCH:',
    avgPnL: 'PNL TRUNG BÌNH:',
    totalPnL: 'TỔNG PNL:',
    winRateTag: '(Tỷ lệ thắng {rate}%)',
    tradedAvgPnL: 'PNL TB NGÀY GIAO DỊCH:',
    totalPnLByWeek: 'TỔNG PNL THEO TUẦN',
    avgPnLByWeek: 'PNL TRUNG BÌNH THEO TUẦN',
    weekNumber: 'TUẦN {num}:'
  },
  controls: {
    today: 'Hôm nay',
    hideWeekends: 'Ẩn cuối tuần',
    showWeekends: 'Hiện cuối tuần',
    startMon: 'Bắt đầu từ Thứ Hai',
    startSun: 'Bắt đầu từ Chủ Nhật'
  }
}
