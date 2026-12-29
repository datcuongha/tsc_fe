// Lưu thông báo "phiếu được duyệt / bị trả lại" trong trình duyệt, tách riêng theo từng user.
// Phiếu CHỜ DUYỆT không lưu ở đây, chuông lấy trực tiếp từ API để luôn đúng.
import { useMemo, useSyncExternalStore } from 'react';

// ----------------------------------------------------------------------

export type ThongBao = {
  id: string;
  type: 'APPROVED' | 'REJECT';
  maPhieu: string;
  lyDo?: string;
  thoiGian: number;
  daDoc: boolean;
};

const TOI_DA = 30;
const EVENT = 'thong-bao-thay-doi';

const getKey = (userId: number) => `thongBao_${userId}`;

const parse = (raw: string | null): ThongBao[] => {
  try {
    const list = JSON.parse(raw ?? '[]');
    return Array.isArray(list) ? list : [];
  } catch {
    return [];
  }
};

const doc = (userId: number) => parse(localStorage.getItem(getKey(userId)));

const ghi = (userId: number, list: ThongBao[]) => {
  localStorage.setItem(getKey(userId), JSON.stringify(list.slice(0, TOI_DA)));
  window.dispatchEvent(new Event(EVENT));
};

// ----------------------------------------------------------------------

export const themThongBao = (
  userId: number,
  item: Omit<ThongBao, 'id' | 'thoiGian' | 'daDoc'> & { phieuId: number }
) => {
  const { phieuId, ...rest } = item;
  const id = `${item.type}-${phieuId}`;

  // Mở nhiều tab thì tab nào cũng nhận được, nên bỏ bản trùng id
  const conLai = doc(userId).filter((x) => x.id !== id);

  ghi(userId, [{ ...rest, id, thoiGian: Date.now(), daDoc: false }, ...conLai]);
};

export const danhDauDaDoc = (userId: number) =>
  ghi(
    userId,
    doc(userId).map((x) => ({ ...x, daDoc: true }))
  );

// ----------------------------------------------------------------------

const subscribe = (callback: () => void) => {
  window.addEventListener(EVENT, callback); // tab hiện tại
  window.addEventListener('storage', callback); // các tab khác

  return () => {
    window.removeEventListener(EVENT, callback);
    window.removeEventListener('storage', callback);
  };
};

export const useThongBao = (userId?: number): ThongBao[] => {
  const raw = useSyncExternalStore(subscribe, () =>
    userId ? localStorage.getItem(getKey(userId)) : null
  );

  return useMemo(() => parse(raw), [raw]);
};
