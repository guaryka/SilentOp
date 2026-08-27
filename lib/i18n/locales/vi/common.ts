export const common = {
  nav: {
    dashboard: 'Tổng quan',
    calendar: 'Lịch',
    history: 'Lịch sử',
    overview: 'Tổng quan',
    calendarFull: 'Lịch Giao Dịch',
    analytics: 'Phân tích',
    trades: 'Lịch sử lệnh',
    journal: 'Nhật ký',
    import: 'Nhập CSV',
    'api-test': 'Kiểm thử API',
    settings: 'Cài đặt',
    main: 'Chính',
    configuration: 'Cấu hình'
  },
  calendar: {
    title: 'Lịch Giao Dịch',
    viewModes: {
      calendar: 'Dạng Lịch',
      list: 'Dạng Danh Sách'
    }
  },
  actions: {
    save: 'Lưu',
    cancel: 'Hủy',
    delete: 'Xóa',
    edit: 'Sửa',
    create: 'Tạo',
    clear: 'Làm sạch',
    back: 'Quay lại',
    close: 'Đóng',
    backToOverview: 'Quay lại Tổng quan',
    confirmDelete: 'Bạn có chắc chắn muốn xóa không?',
    signOut: 'Đăng xuất'
  },
  accounts: {
    manage: 'Quản lý tài khoản',
    manageSubtitle: 'Quản lý danh sách Ví giao dịch và cấu hình đồng bộ EA',
    add: 'Thêm tài khoản',
    addNew: 'Thêm tài khoản giao dịch mới',
    editAccount: 'Sửa tài khoản',
    name: 'Tên tài khoản',
    balance: 'Số dư ban đầu',
    initialBalance: 'Số dư ban đầu: {balance}',
    platform: 'Nền tảng',
    noAccounts: 'Chưa có tài khoản giao dịch nào.',
    createFirst: 'Tạo một tài khoản để bắt đầu.',
    createSuccess: 'Đã tạo tài khoản "{name}" thành công',
    createWalletSuccess: 'Đã tạo thành công ví "{name}"!',
    updateSuccess: 'Đã cập nhật tài khoản thành công',
    deleteSuccess: 'Đã xóa ví giao dịch và toàn bộ lịch sử lệnh đi kèm thành công!',
    deleteConfirm: 'Bạn có chắc chắn muốn xóa ví giao dịch này không? TOÀN BỘ LỊCH SỬ LỆNH đi kèm với ví này cũng sẽ bị xóa vĩnh viễn!',
    nameRequired: 'Vui lòng nhập Tên tài khoản!',
    guideButton: '📖 Hướng dẫn cấu hình kết nối Bot EA MT5',
    guideTitle: 'Các bước cài đặt phần mềm MT5:',
    step1Title: '1. Mở cửa sổ Cấu hình MT5:',
    step1Desc: 'Mở MT5 &rarr; Chọn <strong>Tools</strong> &rarr; <strong>Options</strong> (hoặc nhấn tổ hợp phím <code>Ctrl + O</code>) &rarr; Chuyển sang thẻ <strong>Expert Advisors</strong>.',
    step2Title: '2. Bật WebRequest & Thêm URL Server:',
    step2Desc: 'Tích chọn ô <strong>"Allow WebRequest for listed URL:"</strong> và thêm đường dẫn URL bên dưới vào danh sách:',
    step3Title: '3. Bật Algo Trading:',
    step3Desc: 'Tích chọn <strong>"Allow Algo Trading"</strong> và đảm bảo nút <strong>Algo Trading</strong> trên thanh công cụ MT5 đang bật màu xanh 🟢.',
    step4Title: '4. Điền AccountId cho EA:',
    step4Desc: 'Kéo EA <strong>SilentOp.mq5</strong> vào Biểu đồ MT5. Trong phần <strong>Inputs</strong>, copy mã <strong>Account ID (UID)</strong> của Ví tương ứng phía dưới và dán vào tham số <code>AccountId</code>.',
    uidLabel: 'Account ID (UID):',
    copyIdTooltip: 'Copy Account ID để dán vào Bot MT5 hoặc Import CSV',
    copyUrlTooltip: 'Copy URL WebRequest',
    copied: 'Đã copy',
    copyId: 'Copy ID',
    newWalletName: 'Tên Ví / Tài Khoản (* Bắt buộc)',
    newWalletPlaceholder: 'Ví dụ: The5ers 100k Challenge, Live Account...',
    newWalletBalance: 'Số dư ban đầu ($)',
    createNewWalletBtn: 'Tạo Ví Giao Dịch Mới'
  },
  platforms: {
    csv: 'CSV (Mẫu tùy chỉnh)',
    mt5: 'MetaTrader 5 (MT5)',
    topstep: 'Topstep',
    the5er_mt5: 'The5ers MT5',
    other: 'Nền tảng khác'
  },
  notifications: {
    title: 'Thông báo',
    noUpdates: 'Chưa có cập nhật'
  },
  development: {
    comingSoon: 'Đang chờ phát triển',
    description: 'Tính năng này đang trong quá trình thiết kế và phát triển. Vui lòng quay lại sau.',
    analyticsDesc: 'Trang phân tích chuyên sâu các chỉ số giao dịch đang chờ phát triển. Chúng tôi sẽ cập nhật sớm nhất có thể!',
    journalDesc: 'Nhật ký giao dịch ghi chép cảm xúc và kế hoạch đang chờ phát triển. Tính năng này sẽ sớm ra mắt!',
    settingsDesc: 'Trang cài đặt tài khoản và cấu hình hệ thống đang chờ phát triển. Cảm ơn sự kiên nhẫn của bạn!'
  },
  themes: {
    light: 'Chế độ sáng',
    dark: 'Chế độ tối',
    switchToLight: 'Chuyển sang Chế độ sáng',
    switchToDark: 'Chuyển sang Chế độ tối'
  },
  copyright: '© {year} Guaryka Ltd. Bảo lưu mọi quyền.'
}
