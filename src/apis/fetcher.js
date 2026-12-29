import axios from 'axios';

import { forceLogout } from 'src/utils/force-logout';

// const fetcher = axios.create({
//   baseURL: 'http://10.1.49.30:8168/api',
//   withCredentials: true,
// });

const fetcher = axios.create({
  baseURL: 'https://api.benthanhtsc.com/api',
  withCredentials: true,
});

// const fetcher = axios.create({
//   baseURL: 'http://10.1.52.16:8168/api',
//   withCredentials: true,
// });

// const fetcher = axios.create({
//   baseURL: 'http://localhost:8168/api',
//   withCredentials: true,
// });

fetcher.interceptors.request.use((config) => {
  const token = localStorage.getItem('accessToken');

  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// Các mã lỗi 401 nghĩa là phiên này không dùng được nữa
const MA_DANG_XUAT = ['QUYEN_THAY_DOI', 'TOKEN_INVALID', 'TOKEN_MISSING', 'TOKEN_INVALID_FORMAT'];

// Xin access token mới bằng cookie refreshToken. Nhiều nơi gọi cùng lúc thì dùng chung một lượt.
let dangLamMoi = null;

export const lamMoiToken = () => {
  dangLamMoi ??= fetcher
    .post('/auth/refresh-token')
    .then((res) => {
      localStorage.setItem('accessToken', res.data.token);
      return res.data.token;
    })
    .finally(() => {
      dangLamMoi = null;
    });
  return dangLamMoi;
};

fetcher.interceptors.response.use(
  (res) => res,
  async (error) => {
    const originalRequest = error.config;
    const code = error.response?.data?.code;

    // Quyền bị đổi hoặc token hỏng: đăng xuất ngay, không thử refresh
    if (MA_DANG_XUAT.includes(code)) {
      forceLogout(error.response?.data?.message);
      return Promise.reject(error);
    }

    if (
      code === 'TOKEN_EXPIRED' &&
      !originalRequest._retry &&
      !originalRequest.url.includes('/refresh-token')
    ) {
      originalRequest._retry = true;

      try {
        const newToken = await lamMoiToken();

        originalRequest.headers.Authorization = `Bearer ${newToken}`;

        return fetcher(originalRequest);
      } catch (refreshError) {
        forceLogout('Phiên đăng nhập đã hết hạn, vui lòng đăng nhập lại');
        return Promise.reject(refreshError);
      }
    }

    return Promise.reject(error);
  }
);

export default fetcher;
