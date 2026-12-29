import { XMLParser } from 'fast-xml-parser';
import { useRef, useState, useEffect, type ChangeEvent } from 'react';

import {
  Box,
  Chip,
  Table,
  Alert,
  Button,
  TableRow,
  TableBody,
  TableCell,
  TableHead,
  Typography,
  DialogTitle,
  DialogActions,
  DialogContent,
} from '@mui/material';

import { kiemTraXmlSoHoa } from 'src/apis/soHoa';

import { showAlert } from 'src/components/alert';

// ----------------------------------------------------------------------

// Modal chỉ để CHỌN các file XML hoá đơn của phiếu đề xuất đang tạo.
// Chưa lưu gì: các file được giữ ở form Tạo và gửi lên sau khi bấm "Tạo".
type Props = {
  handleClose: () => void;
  /** Các file đã chọn trước đó (mở lại modal vẫn thấy) */
  files?: File[];
  /** Xác nhận: trả về danh sách file XML hợp lệ */
  onConfirm: (files: File[]) => void;
  /** Tên nút lưu của form đang mở modal này */
  nutLuu?: string;
  /** Hoá đơn đang chờ xoá khỏi phiếu: cho phép up lại, không tính là "Đã up" */
  choXoaIds?: number[];
  /** Khoản nhập tay của phiếu: hoá đơn giống ngày và số tiền thì nhắc, không chặn */
  khoanTay?: { ngay: string; tongTien: number }[];
};

type Preview = {
  file: File;
  soHd?: string;
  kyHieu?: string;
  mst?: string;
  ngayHd?: string;
  tenNcc?: string;
  tongTien?: string;
  loi?: string;
  /** Đã có trong hệ thống, thuộc phiếu này */
  phieuDaNhap?: number;
  /** Không gọi được BE để kiểm tra (BE vẫn kiểm tra lại khi bấm "Tạo") */
  chuaKiemTra?: boolean;
};

const MAX_FILES = 50;
const MAX_SIZE = 2 * 1024 * 1024; // giống giới hạn của BE
const parser = new XMLParser({
  ignoreAttributes: true,
  parseTagValue: false,
  processEntities: false,
});

// Chỉ để xem trước; BE đọc lại file và quyết định kết quả thật
export async function docXem(file: File): Promise<Preview> {
  if (file.size > MAX_SIZE) return { file, loi: 'File quá 2MB' };
  try {
    const r: any = parser.parse(await file.text());
    const dl = (r?.HDon ?? r?.TDiep?.DLieu?.HDon)?.DLHDon;
    if (!dl) return { file, loi: 'Không phải XML hoá đơn' };
    return {
      file,
      soHd: dl.TTChung?.SHDon,
      kyHieu: dl.TTChung?.KHHDon,
      mst: dl.NDHDon?.NBan?.MST,
      ngayHd: dl.TTChung?.NLap,
      tenNcc: dl.NDHDon?.NBan?.Ten,
      tongTien: dl.NDHDon?.TToan?.TgTTTBSo,
    };
  } catch {
    return { file, loi: 'Không đọc được XML' };
  }
}

// Đọc file rồi hỏi BE xem hoá đơn nào đã nhập trong hệ thống
async function docVaKiemTra(files: File[], choXoaIds: number[]): Promise<Preview[]> {
  const xem = await Promise.all(files.map(docXem));
  const canHoi = xem.filter((p) => !p.loi);
  if (!canHoi.length) return xem;

  try {
    const kq: { status: string; phieuId?: number; hoaDonId?: number; message?: string }[] =
      await kiemTraXmlSoHoa(canHoi.map((p) => p.file));
    canHoi.forEach((p, i) => {
      if (kq[i]?.status === 'daNhap' && !choXoaIds.includes(Number(kq[i].hoaDonId)))
        p.phieuDaNhap = kq[i].phieuId;
      if (kq[i]?.status === 'loi') p.loi = kq[i].message || 'Không đọc được XML';
    });
  } catch {
    canHoi.forEach((p) => {
      p.chuaKiemTra = true;
    });
  }
  return xem;
}

// Cùng quy tắc trùng với BE: MST + ký hiệu + số hoá đơn
const khoaHd = (p: Preview) =>
  [p.mst, p.kyHieu, p.soHd].map((v) => String(v ?? '').trim()).join('|');

const tien = (v?: string) =>
  v && Number.isFinite(Number(v)) ? Number(v).toLocaleString('vi-VN') : '';

export function ImportXmlSoHoa({
  handleClose,
  files = [],
  onConfirm,
  nutLuu = 'Tạo',
  choXoaIds = [],
  khoanTay = [],
}: Props) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [list, setList] = useState<Preview[]>([]);
  const [dangKiemTra, setDangKiemTra] = useState(files.length > 0);

  // Mở lại modal: đọc lại các file đã chọn trước đó để hiện bảng (chỉ chạy một lần)
  useEffect(() => {
    if (!files.length) return;
    docVaKiemTra(files, choXoaIds)
      .then(setList)
      .finally(() => setDangKiemTra(false));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const handleChon = async (e: ChangeEvent<HTMLInputElement>) => {
    const chon = Array.from(e.target.files ?? []);
    e.target.value = ''; // cho phép chọn lại cùng file
    if (!chon.length) return;

    // Bỏ file trùng tên + dung lượng với file đã có
    const co = new Set(list.map((p) => `${p.file.name}|${p.file.size}`));
    const moi = chon.filter((f) => !co.has(`${f.name}|${f.size}`));
    if (list.length + moi.length > MAX_FILES) {
      showAlert({ message: `Tối đa ${MAX_FILES} file mỗi lần`, type: 'error' });
      return;
    }
    setDangKiemTra(true);
    try {
      const xem = await docVaKiemTra(moi, choXoaIds);
      setList((cu) => [...cu, ...xem]);
    } finally {
      setDangKiemTra(false);
    }
  };

  // Cùng một hoá đơn trong nhiều file: giữ file đầu, các file sau là trùng
  const daGap = new Set<string>();
  const trungTrongDs = new Set<Preview>();
  list.forEach((p) => {
    if (p.loi || p.phieuDaNhap) return;
    const khoa = khoaHd(p);
    if (daGap.has(khoa)) trungTrongDs.add(p);
    else daGap.add(khoa);
  });

  const hopLe = list.filter((p) => !p.loi && !p.phieuDaNhap && !trungTrongDs.has(p));

  // Còn hoá đơn đã up thì không cho xác nhận, phải bỏ ra trước
  const soDaUp = list.filter((p) => p.phieuDaNhap).length;

  const giongTay = (p: Preview) =>
    khoanTay.some((x) => x.ngay === p.ngayHd?.slice(0, 10) && x.tongTien === Number(p.tongTien));

  const trangThai = (p: Preview) => {
    if (p.loi) return <Chip size="small" color="error" label={p.loi} />;
    if (p.phieuDaNhap)
      return <Chip size="small" color="warning" label={`Đã up (phiếu #${p.phieuDaNhap})`} />;
    if (trungTrongDs.has(p))
      return <Chip size="small" color="warning" label="Trùng trong danh sách" />;
    if (giongTay(p)) return <Chip size="small" color="warning" label="Giống khoản nhập tay" />;
    if (p.chuaKiemTra) return <Chip size="small" label="Chưa kiểm tra được trùng" />;
    return <Chip size="small" color="success" label="Hợp lệ" />;
  };

  const boFile = (p: Preview) =>
    setList((cu) => cu.filter((x) => !(x.file.name === p.file.name && x.file.size === p.file.size)));

  return (
    <>
      <DialogTitle>Hoá đơn XML của phiếu đề xuất</DialogTitle>
      <DialogContent>
        <Alert severity="info" sx={{ mb: 2 }}>
          Chọn nhiều file XML cho phiếu đề xuất này. Các hoá đơn sẽ được lưu cùng lúc khi bạn bấm
          &quot;{nutLuu}&quot; ở form.
        </Alert>

        <Box sx={{ mb: 2, display: 'flex', gap: 2, alignItems: 'center' }}>
          <Button
            variant="contained"
            disabled={dangKiemTra}
            onClick={() => inputRef.current?.click()}
          >
            {dangKiemTra ? 'Đang kiểm tra...' : 'Chọn file XML (nhiều file)'}
          </Button>
          <input
            ref={inputRef}
            type="file"
            hidden
            multiple
            accept=".xml,text/xml"
            onChange={handleChon}
          />
          {list.length > 0 && (
            <Typography variant="body2">
              {hopLe.length}/{list.length} file hợp lệ
            </Typography>
          )}
        </Box>

        {soDaUp > 0 && (
          <Alert severity="warning" sx={{ mb: 2 }}>
            Có {soDaUp} hoá đơn đã up trước đó. Bấm &quot;Bỏ&quot; các hoá đơn này để xác nhận.
          </Alert>
        )}

        {hopLe.some(giongTay) && (
          <Alert severity="warning" sx={{ mb: 2 }}>
            Có hoá đơn cùng ngày và cùng số tiền với khoản đã nhập tay. Nếu là cùng một khoản thì xoá
            khoản nhập tay, để không bị tính hai lần.
          </Alert>
        )}

        {list.length > 0 && (
          <Table size="small">
            <TableHead>
              <TableRow>
                <TableCell>File</TableCell>
                <TableCell>Hoá đơn</TableCell>
                <TableCell>Nhà cung cấp</TableCell>
                <TableCell align="right">Tổng tiền</TableCell>
                <TableCell>Trạng thái</TableCell>
                <TableCell />
              </TableRow>
            </TableHead>
            <TableBody>
              {list.map((p) => (
                <TableRow key={`${p.file.name}|${p.file.size}`}>
                  <TableCell>{p.file.name}</TableCell>
                  <TableCell>{[p.kyHieu, p.soHd].filter(Boolean).join(' / ')}</TableCell>
                  <TableCell>{p.tenNcc}</TableCell>
                  <TableCell align="right">{tien(p.tongTien)}</TableCell>
                  <TableCell>{trangThai(p)}</TableCell>
                  <TableCell>
                    <Button size="small" color="inherit" onClick={() => boFile(p)}>
                      Bỏ
                    </Button>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        )}
      </DialogContent>

      <DialogActions>
        <Button onClick={handleClose} color="inherit">
          Huỷ
        </Button>
        <Button
          variant="contained"
          disabled={dangKiemTra || soDaUp > 0}
          onClick={() => onConfirm(hopLe.map((p) => p.file))}
        >
          {hopLe.length ? `Xác nhận ${hopLe.length} hoá đơn` : 'Xác nhận'}
        </Button>
      </DialogActions>
    </>
  );
}
