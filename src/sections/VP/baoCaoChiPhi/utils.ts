import type { DinhMuc } from './dinh-muc-nam';
import type { ChiPhi } from './view/bao-cao-chi-phi-view';

// ----------------------------------------------------------------------

// Năm của hoá đơn; hoá đơn không có ngày thì trả 0
const namHd = (x: ChiPhi) => Number(x.ngayHd.slice(0, 4)) || 0;

// Tổng tiền đã chi trong năm, theo mã phí. boPhanId = 0 là cộng mọi bộ phận
export function tinhDaChi(chiPhi: ChiPhi[], nam: number, boPhanId: number) {
  const kq = new Map<number, number>();
  chiPhi.forEach((x) => {
    if (x.maPhiSo != null && namHd(x) === nam && (!boPhanId || x.boPhanId === boPhanId))
      kq.set(x.maPhiSo, (kq.get(x.maPhiSo) ?? 0) + x.tongTien);
  });
  return kq;
}

// Định mức theo mã phí. boPhanId = 0 là cộng mọi bộ phận
export function tinhDinhMuc(dinhMuc: DinhMuc['dinhMuc'], boPhanId: number) {
  const kq = new Map<number, number>();
  dinhMuc.forEach((x) => {
    if (!boPhanId || x.boPhanId === boPhanId) kq.set(x.maPhi, (kq.get(x.maPhi) ?? 0) + x.soTien);
  });
  return kq;
}

// Các năm tự sinh: năm hiện tại, năm có hoá đơn, năm đã nhập định mức (mới nhất trước)
export const layCacNam = (chiPhi: ChiPhi[], namCoDinhMuc: number[], them: number[] = []) =>
  [
    ...new Set([
      new Date().getFullYear(),
      ...chiPhi.map(namHd).filter(Boolean),
      ...namCoDinhMuc,
      ...them,
    ]),
  ].sort((a, b) => b - a);
