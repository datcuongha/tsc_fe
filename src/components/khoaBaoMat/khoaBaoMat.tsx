import { useState, useEffect } from 'react';

import Stack from '@mui/material/Stack';
import Button from '@mui/material/Button';
import Dialog from '@mui/material/Dialog';
import TextField from '@mui/material/TextField';
import Typography from '@mui/material/Typography';
import DialogTitle from '@mui/material/DialogTitle';
import DialogActions from '@mui/material/DialogActions';
import DialogContent from '@mui/material/DialogContent';

import type { Props } from './type';

// ----------------------------------------------------------------------

export function KhoaFileDialog({ open, coMa, onClose, onSubmit }: Props) {
  const [maCu, setMaCu] = useState('');
  const [maMoi, setMaMoi] = useState('');
  const [nhapLai, setNhapLai] = useState('');
  const [loi, setLoi] = useState('');
  const [dangLuu, setDangLuu] = useState(false);

  useEffect(() => {
    if (open) {
      setMaCu('');
      setMaMoi('');
      setNhapLai('');
      setLoi('');
    }
  }, [open]);

  const boBaoMat = coMa && !maMoi;

  const handleSubmit = async () => {
    setLoi('');
    if (coMa && !maCu) return setLoi('Vui lòng nhập mã hiện tại');
    if (!coMa && !maMoi) return setLoi('Vui lòng nhập mã bảo mật');
    if (maMoi && (maMoi.length < 4 || maMoi.length > 32)) {
      return setLoi('Mã bảo mật phải từ 4 đến 32 ký tự');
    }
    if (maMoi !== nhapLai) return setLoi('Nhập lại mã không khớp');

    setDangLuu(true);
    try {
      await onSubmit(maMoi, maCu);
      onClose();
    } catch (e: any) {
      setLoi(e?.response?.data?.message || e?.message || 'Có lỗi xảy ra');
    } finally {
      setDangLuu(false);
    }
    return undefined;
  };

  return (
    <Dialog open={open} onClose={dangLuu ? undefined : onClose} fullWidth maxWidth="xs">
      <DialogTitle>{coMa ? 'Đổi hoặc bỏ mã bảo mật' : 'Đặt mã bảo mật cho file'}</DialogTitle>

      <DialogContent>
        <Stack spacing={2} sx={{ pt: 1 }}>
          {coMa && (
            <TextField
              label="Mã hiện tại"
              type="password"
              value={maCu}
              onChange={(e) => setMaCu(e.target.value)}
              autoComplete="off"
              fullWidth
            />
          )}

          <TextField
            label={coMa ? 'Mã mới (để trống = bỏ bảo mật)' : 'Mã bảo mật (4 - 32 ký tự)'}
            type="password"
            value={maMoi}
            onChange={(e) => setMaMoi(e.target.value)}
            autoComplete="new-password"
            fullWidth
          />

          {!!maMoi && (
            <TextField
              label="Nhập lại mã bảo mật"
              type="password"
              value={nhapLai}
              onChange={(e) => setNhapLai(e.target.value)}
              autoComplete="new-password"
              fullWidth
            />
          )}

          <Typography variant="caption" color="text.secondary">
            Người xem file sẽ phải nhập mã này. Hãy ghi nhớ mã: hệ thống không lưu mã gốc nên không thể
            xem lại.
          </Typography>

          {!!loi && (
            <Typography variant="body2" color="error">
              {loi}
            </Typography>
          )}
        </Stack>
      </DialogContent>

      <DialogActions>
        <Button onClick={onClose} disabled={dangLuu}>
          Huỷ
        </Button>
        <Button
          variant="contained"
          color={boBaoMat ? 'warning' : 'primary'}
          onClick={handleSubmit}
          disabled={dangLuu}
        >
          {boBaoMat ? 'Bỏ bảo mật' : 'Lưu'}
        </Button>
      </DialogActions>
    </Dialog>
  );
}
