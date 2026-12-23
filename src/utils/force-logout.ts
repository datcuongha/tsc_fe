// → src/utils/force-logout.ts
// Xoá phiên đăng nhập và đưa về trang đăng nhập. Dùng chung cho:
//  - sự kiện socket 'force-logout'
//  - fetcher khi nhận 401 có code QUYEN_THAY_DOI
//  - màn hình phân quyền khi người sửa tự đổi quyền của chính mình

const AUTH_KEYS = ['accessToken', 'token', 'refreshToken', 'user'];

export const LOGOUT_REASON_KEY = 'logoutReason';

export function forceLogout(message = 'Phiên đăng nhập đã kết thúc, vui lòng đăng nhập lại') {
  AUTH_KEYS.forEach((key) => localStorage.removeItem(key));

  try {
    // Trang đăng nhập có thể đọc và hiện lý do này (không bắt buộc)
    sessionStorage.setItem(LOGOUT_REASON_KEY, message);
  } catch {
    // bỏ qua nếu trình duyệt chặn sessionStorage
  }

  if (window.location.pathname !== '/sign-in') {
    window.location.replace('/sign-in');
  }
}
