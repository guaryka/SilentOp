export const auth = {
  login: {
    title: 'Đăng nhập',
    subtitle: 'Truy cập trang tổng quan giao dịch của bạn',
    welcomeBack: 'Chào mừng quay trở lại SilentOp',
    welcomeDesc: 'Truy cập phân tích giao dịch, viết nhật ký hàng ngày và theo dõi hiệu suất quỹ của bạn.'
  },
  register: {
    title: 'Tạo tài khoản',
    subtitle: 'Tham gia vào hệ sinh thái giao dịch của chúng tôi',
    welcomeTitle: 'Bắt đầu nhật ký giao dịch của bạn',
    welcomeDesc: 'Ghi lại các setup giao dịch, phát hiện thói quen xấu và xây dựng hồ sơ hiệu suất chuẩn quỹ ngay hôm nay.'
  },
  fields: {
    email: 'Email',
    emailPlaceholder: 'trader@example.com',
    password: 'Mật khẩu',
    passwordPlaceholder: '••••••••',
    confirmPassword: 'Xác nhận mật khẩu',
    displayName: 'Tên hiển thị',
    displayNamePlaceholder: 'John Trader',
    forgotPassword: 'Quên mật khẩu?',
    agreeTerms: 'Tôi đồng ý với',
    termsAndConditions: 'Điều khoản & Điều kiện'
  },
  actions: {
    signingIn: 'Đang đăng nhập...',
    creatingAccount: 'Đang đăng ký...'
  },
  forgotPassword: {
    title: 'Đặt lại mật khẩu',
    subtitle: 'Nhập email của bạn để nhận liên kết đặt lại mật khẩu',
    emailSentTitle: 'Đã gửi email!',
    emailSentDesc: 'Vui lòng kiểm tra hộp thư của bạn để lấy liên kết đặt lại mật khẩu.',
    btnSend: 'Gửi liên kết đặt lại',
    btnSending: 'Đang gửi...',
    backToSignIn: 'Quay lại Đăng nhập'
  },
  validation: {
    emailRequired: 'Email là bắt buộc',
    emailInvalid: 'Địa chỉ email không hợp lệ',
    passwordRequired: 'Mật khẩu là bắt buộc',
    passwordMinLength: 'Mật khẩu phải dài ít nhất 6 ký tự',
    displayNameRequired: 'Tên hiển thị là bắt buộc',
    displayNameMinLength: 'Tên phải dài ít nhất 2 ký tự',
    passwordMismatch: 'Mật khẩu xác nhận không khớp',
    termsRequired: 'Bạn phải đồng ý với Điều khoản & Điều kiện'
  },
  success: {
    title: 'Kiểm tra hộp thư của bạn!',
    desc: 'Chúng tôi đã gửi liên kết kích hoạt đến <strong style="color: var(--text)">{email}</strong>. Vui lòng nhấp vào liên kết để xác minh tài khoản.',
    backToLogin: 'Quay lại Đăng nhập'
  },
  error: {
    failed: 'Xác thực thất bại. Vui lòng thử lại.'
  }
}
