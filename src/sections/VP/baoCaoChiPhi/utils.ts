import type { ChiPhi } from './view/bao-cao-chi-phi-view';

// ----------------------------------------------------------------------

// Năm của hoá đơn; hoá đơn không có ngày thì trả 0
const namHd = (x: ChiPhi) => Number(x.ngayHd.slice(0, 4)) || 0;

// Tổng tiền đã chi trong năm, theo mã phí
export function tinhDaChi(chiPhi: ChiPhi[], nam: number) {
  const kq = new Map<number, number>();
  chiPhi.forEach((x) => {
    if (x.maPhiSo != null && namHd(x) === nam)
      kq.set(x.maPhiSo, (kq.get(x.maPhiSo) ?? 0) + x.tongTien);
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
