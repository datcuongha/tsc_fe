import { format } from 'date-fns';
import { useState, useEffect } from 'react';

import { DatePicker } from '@mui/x-date-pickers/DatePicker';
import {
  Box,
  Chip,
  Alert,
  Button,
  TextField,
  DialogTitle,
  DialogActions,
  DialogContent,
} from '@mui/material';

import { FormField } from 'src/components/form';

import { vietHoaDau } from '../utils';
import { docXem } from '../importXml/importXml';

// ----------------------------------------------------------------------

/** Khoản chi không có hoá đơn XML, chờ lưu cùng phiếu đề xuất */
export type KhoanTay = {
  ngay: string; // yyyy-MM-dd
  noiDung: string;
  tongTien: number;
  tienThue: number;
  tenNcc: string;
  soHd: string;
};

/** Ngày và số tiền của khoản đã có, để nhắc khi nhập giống */
export type KhoanDaCo = { ngay: string; tongTien: number };

const tien = (v: number) => v.toLocaleString('vi-VN');
const layso = (v: string) => Number(v.replace(/\D/g, '').slice(0, 15));

export const giongKhoan = (ds: KhoanDaCo[], ngay?: string, tongTien?: number) =>
  !!ngay && !!tongTien && ds.some((x) => x.ngay === ngay && x.tongTien === tongTien);

// ----- CÁC KHOẢN ĐANG CHỜ LƯU ----- //
export function ChipChiPhiTay({
  ds,
  onBo,
  disabled,
}: {
  ds: KhoanTay[];
  onBo: (khoan: KhoanTay) => void;
  disabled?: boolean;
}) {
  return (
    <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 0.5 }}>
      {ds.map((x, i) => (
        <Chip
          key={i}
          size="small"
          label={`${x.ngay.split('-').reverse().join('/')} - ${x.noiDung}: ${tien(x.tongTien)}`}
          disabled={disabled}
          onDelete={() => onBo(x)}
        />
      ))}
    </Box>
  );
}

// ----- MODAL NHẬP MỘT KHOẢN ----- //
type Props = {
  handleClose: () => void;
  onThem: (khoan: KhoanTay) => void;
  /** Các khoản phiếu đã có, kể cả khoản đang chờ lưu */
  daCo: KhoanDaCo[];
  /** File XML đang chờ lưu, cũng đem so trùng */
  xmlFiles: File[];
  /** Tên nút lưu của form đang mở modal này */
  nutLuu: string;
};

// Chưa lưu gì: khoản chi được giữ ở form phiếu và gửi lên khi bấm nút lưu của form
export function ThemChiPhiTay({ handleClose, onThem, daCo, xmlFiles, nutLuu }: Props) {
  const [ngay, setNgay] = useState('');
  const [noiDung, setNoiDung] = useState('');
  const [tongTien, setTongTien] = useState(0);
  const [tienThue, setTienThue] = useState(0);
  const [tenNcc, setTenNcc] = useState('');
  const [soHd, setSoHd] = useState('');
  const [daBam, setDaBam] = useState(false);
  const [trongXml, setTrongXml] = useState<KhoanDaCo[]>([]);

  useEffect(() => {
    let conMo = true;
    Promise.all(xmlFiles.map(docXem)).then((ds) => {
      if (conMo)
        setTrongXml(
          ds.map((x) => ({ ngay: (x.ngayHd ?? '').slice(0, 10), tongTien: Number(x.tongTien) }))
        );
    });
    return () => {
      conMo = false;
    };
  }, [xmlFiles]);

  const loi = {
    ngay: /^20\d{2}-/.test(ngay) ? '' : 'Vui lòng chọn ngày chi',
    noiDung: noiDung.trim() ? '' : 'Vui lòng nhập nội dung chi',
    tongTien: tongTien > 0 ? '' : 'Vui lòng nhập tổng tiền',
    tienThue: !tienThue || tienThue < tongTien ? '' : 'Tiền thuế phải nhỏ hơn tổng tiền',
  };
  const giong = giongKhoan([...daCo, ...trongXml], ngay, tongTien);

  const handleThem = () => {
    setDaBam(true);
    if (Object.values(loi).some(Boolean)) return;
    onThem({
      ngay,
      noiDung: vietHoaDau(noiDung),
      tongTien,
      tienThue,
      tenNcc: tenNcc.trim(),
      soHd: soHd.trim(),
    });
  };

  return (
    <>
      <DialogTitle>Chi phí không có hoá đơn XML</DialogTitle>
      <DialogContent>
        <Alert severity="info" sx={{ mb: 2 }}>
          Dùng cho khoản không có file XML: taxi, gửi xe, mua lẻ, hoá đơn giấy... Khoản này được lưu
          khi bạn bấm &quot;{nutLuu}&quot; ở form.
        </Alert>

        <FormField label="Ngày chi *">
          <DatePicker
            format="dd/MM/yyyy"
            value={ngay ? new Date(`${ngay}T00:00:00`) : null}
            onChange={(d) =>
              setNgay(d && !Number.isNaN(d.getTime()) ? format(d, 'yyyy-MM-dd') : '')
            }
            slotProps={{
              textField: {
                variant: 'standard',
                fullWidth: true,
                error: daBam && !!loi.ngay,
                helperText: daBam && loi.ngay,
              },
            }}
          />
        </FormField>

        <FormField label="Nội dung chi *">
          <TextField
            variant="standard"
            fullWidth
            value={noiDung}
            onChange={(e) => setNoiDung(e.target.value)}
            error={daBam && !!loi.noiDung}
            helperText={daBam && loi.noiDung}
            slotProps={{ htmlInput: { maxLength: 500 } }}
          />
        </FormField>

        <FormField label="Tổng tiền *">
          <TextField
            variant="standard"
            fullWidth
            value={tongTien ? tien(tongTien) : ''}
            onChange={(e) => setTongTien(layso(e.target.value))}
            error={daBam && !!loi.tongTien}
            helperText={(daBam && loi.tongTien) || 'Đã gồm thuế'}
            slotProps={{ htmlInput: { inputMode: 'numeric' } }}
          />
        </FormField>

        <FormField label="Tiền thuế">
          <TextField
            variant="standard"
            fullWidth
            placeholder="Không có thì để trống"
            value={tienThue ? tien(tienThue) : ''}
            onChange={(e) => setTienThue(layso(e.target.value))}
            error={daBam && !!loi.tienThue}
            helperText={daBam && loi.tienThue}
            slotProps={{ htmlInput: { inputMode: 'numeric' } }}
          />
        </FormField>

        <FormField label="Người nhận / NCC">
          <TextField
            variant="standard"
            fullWidth
            value={tenNcc}
            onChange={(e) => setTenNcc(e.target.value)}
            slotProps={{ htmlInput: { maxLength: 500 } }}
          />
        </FormField>

        <FormField label="Số hoá đơn giấy">
          <TextField
            variant="standard"
            fullWidth
            value={soHd}
            onChange={(e) => setSoHd(e.target.value)}
            slotProps={{ htmlInput: { maxLength: 50 } }}
          />
        </FormField>

        {giong && (
          <Alert severity="warning" sx={{ mt: 2 }}>
            Phiếu này đã có một khoản cùng ngày và cùng số tiền. Kiểm tra lại, nếu đúng là hai khoản
            khác nhau thì cứ thêm.
          </Alert>
        )}
      </DialogContent>

      <DialogActions>
        <Button color="inherit" onClick={handleClose}>
          Huỷ
        </Button>
        <Button variant="contained" onClick={handleThem}>
          {giong ? 'Vẫn thêm' : 'Thêm'}
        </Button>
      </DialogActions>
    </>
  );
}
