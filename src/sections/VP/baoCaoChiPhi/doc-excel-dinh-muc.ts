import * as XLSX from 'xlsx';

// ----------------------------------------------------------------------

export type KetQuaExcel = {
  /** mã phí -> định mức */
  dinhMuc: Record<number, number>;
  /** Các dòng bị bỏ qua, kèm lý do */
  loi: string[];
};

const chuan = (v: unknown) =>
  String(v ?? '')
    .normalize('NFC')
    .trim()
    .toLowerCase()
    .replace(/\s+/g, ' ');

// Số thật, hoặc chữ dạng "1.000.000" / "1,000,000" / "1000000 đ". Không hiểu thì trả null
const docTien = (v: unknown): number | null => {
  if (typeof v === 'number') return v >= 0 && v < 1e15 ? Math.round(v) : null;
  const t = String(v ?? '').replace(/\s|đồng|vnđ|vnd|đ/gi, '');
  if (!/^(\d+|\d{1,3}(\.\d{3})+|\d{1,3}(,\d{3})+)$/.test(t)) return null;
  const so = Number(t.replace(/[.,]/g, ''));
  return so < 1e15 ? so : null;
};

// File cần có dòng tiêu đề chứa cột "Mã phí" và cột "Định mức".
// Có thêm cột "Bộ phận" thì chỉ nhận dòng đúng bộ phận đang nhập, để không import nhầm file
export function docExcelDinhMuc(
  buffer: ArrayBuffer,
  maPhiHopLe: Set<number>,
  tenBoPhan: string
): KetQuaExcel {
  const wb = XLSX.read(buffer, { type: 'array' });
  const sheet = wb.Sheets[wb.SheetNames[0]];
  const rows: unknown[][] = XLSX.utils.sheet_to_json(sheet, {
    header: 1,
    defval: '',
    blankrows: true,
  });
  // Sheet có thể không bắt đầu từ dòng 1
  const dongDau = sheet?.['!ref'] ? XLSX.utils.decode_range(sheet['!ref']).s.r : 0;

  let cotMa = -1;
  let cotTien = -1;
  const tieuDe = rows.findIndex((r) => {
    cotMa = r.findIndex((c) => chuan(c) === 'mã phí');
    cotTien = r.findIndex((c) => chuan(c).startsWith('định mức'));
    return cotMa >= 0 && cotTien >= 0;
  });
  if (tieuDe < 0) throw new Error('File phải có cột "Mã phí" và cột "Định mức"');

  const cotBoPhan = rows[tieuDe].findIndex((c) => chuan(c) === 'bộ phận');

  const dinhMuc: Record<number, number> = {};
  const loi: string[] = [];

  rows.slice(tieuDe + 1).forEach((r, i) => {
    const o = r[cotMa];
    const t = r[cotTien];
    // Để trống mã phí hoặc định mức: không đổi gì
    if (chuan(o) === '' || chuan(t) === '') return;

    const dong = `Dòng ${dongDau + tieuDe + i + 2}`;
    const bp = cotBoPhan >= 0 ? r[cotBoPhan] : '';
    if (chuan(bp) !== '' && chuan(bp) !== chuan(tenBoPhan)) {
      loi.push(`${dong}: thuộc bộ phận "${bp}", không phải "${tenBoPhan}"`);
      return;
    }
    // "101" hoặc "101 - Tên mã phí"
    const ma = Number(/^(\d+)(?=\s*(-|$))/.exec(String(o).trim())?.[1] ?? NaN);
    if (!maPhiHopLe.has(ma)) {
      loi.push(`${dong}: mã phí "${o}" không có trong danh mục`);
      return;
    }
    if (ma in dinhMuc) {
      loi.push(`${dong}: mã phí ${ma} bị lặp, giữ dòng đầu tiên`);
      return;
    }
    const so = docTien(t);
    if (so === null) {
      loi.push(`${dong}: định mức "${t}" không hợp lệ`);
      return;
    }
    dinhMuc[ma] = so;
  });

  return { dinhMuc, loi };
}
