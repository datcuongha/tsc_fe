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
};

type Preview = {
  file: File;
  soHd?: string;
  kyHieu?: string;
  ngayHd?: string;
  tenNcc?: string;
  tongTien?: string;
  loi?: string;
};

const MAX_FILES = 50;
const parser = new XMLParser({
  ignoreAttributes: true,
  parseTagValue: false,
  processEntities: false,
});

// Chỉ để xem trước; BE đọc lại file và quyết định kết quả thật
async function docXem(file: File): Promise<Preview> {
  try {
    const r: any = parser.parse(await file.text());
    const dl = (r?.HDon ?? r?.TDiep?.DLieu?.HDon)?.DLHDon;
    if (!dl) return { file, loi: 'Không phải XML hoá đơn' };
    return {
      file,
      soHd: dl.TTChung?.SHDon,
      kyHieu: dl.TTChung?.KHHDon,
      ngayHd: dl.TTChung?.NLap,
      tenNcc: dl.NDHDon?.NBan?.Ten,
      tongTien: dl.NDHDon?.TToan?.TgTTTBSo,
    };
  } catch {
    return { file, loi: 'Không đọc được XML' };
  }
}

const tien = (v?: string) =>
  v && Number.isFinite(Number(v)) ? Number(v).toLocaleString('vi-VN') : '';

export function ImportXmlSoHoa({ handleClose, files = [], onConfirm }: Props) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [list, setList] = useState<Preview[]>([]);

  // Mở lại modal: đọc lại các file đã chọn trước đó để hiện bảng (chỉ chạy một lần)
  useEffect(() => {
    Promise.all(files.map(docXem)).then(setList);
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
    const xem = await Promise.all(moi.map(docXem));
    setList((cu) => [...cu, ...xem]);
  };

  const hopLe = list.filter((p) => !p.loi);

  const boFile = (p: Preview) =>
    setList((cu) => cu.filter((x) => !(x.file.name === p.file.name && x.file.size === p.file.size)));

  return (
    <>
      <DialogTitle>Hoá đơn XML của phiếu đề xuất</DialogTitle>
      <DialogContent>
        <Alert severity="info" sx={{ mb: 2 }}>
          Chọn nhiều file XML cho phiếu đề xuất này. Các hoá đơn sẽ được lưu cùng lúc khi bạn bấm
          &quot;Tạo&quot; ở form.
        </Alert>

        <Box sx={{ mb: 2, display: 'flex', gap: 2, alignItems: 'center' }}>
          <Button variant="contained" onClick={() => inputRef.current?.click()}>
            Chọn file XML (nhiều file)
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
                  <TableCell>
                    {p.loi ? (
                      <Chip size="small" color="error" label={p.loi} />
                    ) : (
                      <Chip size="small" color="success" label="Hợp lệ" />
                    )}
                  </TableCell>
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
        <Button variant="contained" onClick={() => onConfirm(hopLe.map((p) => p.file))}>
          {hopLe.length ? `Xác nhận ${hopLe.length} hoá đơn` : 'Xác nhận'}
        </Button>
      </DialogActions>
    </>
  );
}
