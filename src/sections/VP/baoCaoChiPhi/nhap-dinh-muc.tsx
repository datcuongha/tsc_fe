import type { ChangeEvent } from 'react';

import { useRef, useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';

import {
  Box,
  Alert,
  Table,
  Button,
  MenuItem,
  TableRow,
  TableBody,
  TableCell,
  TableHead,
  TextField,
  DialogTitle,
  DialogActions,
  DialogContent,
} from '@mui/material';

import { getDinhMucChiPhi, luuDinhMucChiPhi } from 'src/apis/soHoa';

import { showAlert } from 'src/components/alert';
import { handleExportData } from 'src/components/export';

import { layCacNam, tinhDaChi } from './utils';
import { docExcelDinhMuc } from './doc-excel-dinh-muc';

import type { DinhMuc } from './dinh-muc-nam';
import type { ChiPhi } from './view/bao-cao-chi-phi-view';

// ----------------------------------------------------------------------

type Props = {
  namDau: number;
  chiPhi: ChiPhi[];
  handleClose: () => void;
  /** Lưu xong: trang ngoài chuyển sang năm vừa nhập */
  onSaved: (nam: number) => void;
};

const tien = (v: number) => v.toLocaleString('vi-VN');

// Modal nhập định mức theo năm: gõ tay hoặc import Excel. Chỉ lưu khi bấm "Lưu"
export function NhapDinhMuc({ namDau, chiPhi, handleClose, onSaved }: Props) {
  const queryClient = useQueryClient();
  const inputRef = useRef<HTMLInputElement>(null);
  const [nam, setNam] = useState(namDau);
  const [tim, setTim] = useState('');
  // Số đang sửa, chưa lưu: mã phí -> số tiền
  const [sua, setSua] = useState<Record<number, number>>({});
  const [thongBao, setThongBao] = useState<{ soDong: number; loi: string[] } | null>(null);

  const { data, isPending, error } = useQuery<DinhMuc>({
    queryKey: ['dinhMucChiPhi', nam],
    queryFn: () => getDinhMucChiPhi(nam),
  });
  const ds = data?.ds ?? [];
  const daChi = tinhDaChi(chiPhi, nam);
  // Thêm năm kế tiếp để nhập trước định mức cho năm sau
  const cacNam = layCacNam(chiPhi, data?.cacNam ?? [], [nam, new Date().getFullYear() + 1]);

  const { mutate: luu, isPending: dangLuu } = useMutation({
    mutationFn: luuDinhMucChiPhi,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['dinhMucChiPhi'] });
      showAlert({ type: 'success', message: `Đã lưu định mức năm ${nam}` });
      onSaved(nam);
    },
    onError: (e) => showAlert({ type: 'error', message: String(e) }),
  });

  const thayDoi = ds.filter((x) => x.maPhi in sua && sua[x.maPhi] !== x.soTien);

  const tu = tim.trim().toLowerCase();
  const rows = ds.filter(
    (x) =>
      (x.status || x.soTien > 0 || x.maPhi in sua) &&
      `${x.maPhi} - ${x.name}`.toLowerCase().includes(tu)
  );

  const handleFile = async (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = ''; // cho phép chọn lại cùng file
    if (!file) return;
    try {
      const kq = docExcelDinhMuc(await file.arrayBuffer(), new Set(ds.map((x) => x.maPhi)));
      setSua((cu) => ({ ...cu, ...kq.dinhMuc }));
      setThongBao({ soDong: Object.keys(kq.dinhMuc).length, loi: kq.loi });
    } catch (err) {
      setThongBao(null);
      showAlert({
        type: 'error',
        message: err instanceof Error ? err.message : 'Không đọc được file Excel',
      });
    }
  };

  const taiMau = () =>
    handleExportData({
      fileName: `Định mức ${nam}`,
      columns: [
        { id: 'maPhi', label: 'Mã phí' },
        { id: 'name', label: 'Tên mã phí' },
        { id: 'soTien', label: 'Định mức' },
      ],
      data: ds
        .filter((x) => x.status || x.soTien > 0)
        .map((x) => ({ ...x, soTien: x.soTien || '' })),
    });

  return (
    <>
      <DialogTitle>Nhập định mức theo mã phí</DialogTitle>
      <DialogContent>
        <Box sx={{ pt: 1, mb: 2, gap: 1.5, display: 'flex', flexWrap: 'wrap' }}>
          <TextField
            select
            size="small"
            label="Năm"
            value={nam}
            // Đang sửa dở thì phải lưu hoặc hoàn tác trước khi đổi năm
            disabled={dangLuu || thayDoi.length > 0}
            onChange={(e) => {
              setNam(Number(e.target.value));
              setSua({});
              setThongBao(null);
            }}
            sx={{ width: 110 }}
          >
            {cacNam.map((x) => (
              <MenuItem key={x} value={x}>
                {x}
              </MenuItem>
            ))}
          </TextField>
          <TextField
            size="small"
            placeholder="Tìm mã phí..."
            value={tim}
            onChange={(e) => setTim(e.target.value)}
            sx={{ flexGrow: 1 }}
          />
          <Button variant="outlined" disabled={!ds.length} onClick={taiMau}>
            Tải file mẫu
          </Button>
          <Button
            variant="contained"
            disabled={!ds.length || dangLuu}
            onClick={() => inputRef.current?.click()}
          >
            Import Excel
          </Button>
          <input ref={inputRef} type="file" hidden accept=".xlsx,.xls" onChange={handleFile} />
        </Box>

        {error && <Alert severity="error">{String(error)}</Alert>}
        {data && !data.xemTatCa && (
          <Alert severity="info" sx={{ mb: 2 }}>
            &quot;Đã chi&quot; và &quot;Còn lại&quot; chỉ tính các bộ phận bạn được xem.
          </Alert>
        )}

        {thongBao && (
          <Alert
            severity={thongBao.loi.length ? 'warning' : 'success'}
            onClose={() => setThongBao(null)}
            sx={{ mb: 2 }}
          >
            Đã đọc {thongBao.soDong} mã phí từ Excel cho năm {nam}. Kiểm tra lại rồi bấm
            &quot;Lưu&quot;.
            {thongBao.loi.length > 0 && (
              <Box sx={{ mt: 1, maxHeight: 120, overflowY: 'auto' }}>
                Bỏ qua {thongBao.loi.length} dòng:
                {thongBao.loi.map((x) => (
                  <Box key={x}>- {x}</Box>
                ))}
              </Box>
            )}
          </Alert>
        )}

        <Table size="small">
          <TableHead>
            <TableRow>
              <TableCell>Mã phí</TableCell>
              <TableCell align="right">Định mức năm {nam}</TableCell>
              <TableCell align="right">Đã chi</TableCell>
              <TableCell align="right">Còn lại</TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {rows.map((x) => {
              const so = sua[x.maPhi] ?? x.soTien;
              const daDoi = so !== x.soTien;
              const chi = daChi.get(x.maPhi) ?? 0;
              const conLai = so - chi;
              return (
                <TableRow key={x.maPhi} sx={{ bgcolor: daDoi ? 'action.selected' : undefined }}>
                  <TableCell>{[x.maPhi, x.name].filter(Boolean).join(' - ')}</TableCell>
                  <TableCell align="right">
                    <TextField
                      size="small"
                      variant="standard"
                      placeholder="Nhập định mức"
                      disabled={dangLuu}
                      value={so ? tien(so) : ''}
                      onChange={(e) => {
                        const v = Number(e.target.value.replace(/\D/g, '').slice(0, 15));
                        setSua((cu) => ({ ...cu, [x.maPhi]: v }));
                      }}
                      helperText={
                        daDoi ? `Cũ: ${x.soTien ? tien(x.soTien) : 'chưa có'}` : undefined
                      }
                      slotProps={{
                        htmlInput: {
                          inputMode: 'numeric',
                          'aria-label': `Định mức mã phí ${x.maPhi}`,
                          style: { textAlign: 'right' },
                        },
                        formHelperText: { sx: { textAlign: 'right' } },
                      }}
                      sx={{ width: 180 }}
                    />
                  </TableCell>
                  <TableCell align="right">{tien(chi)}</TableCell>
                  <TableCell
                    align="right"
                    sx={{ fontWeight: 600, color: so && conLai < 0 ? 'error.main' : undefined }}
                  >
                    {so > 0 && tien(conLai)}
                  </TableCell>
                </TableRow>
              );
            })}
            {!rows.length && !error && (
              <TableRow>
                <TableCell colSpan={4} align="center" sx={{ py: 3, color: 'text.secondary' }}>
                  {isPending ? 'Đang tải...' : 'Không có mã phí nào'}
                </TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>
      </DialogContent>

      <DialogActions>
        {thayDoi.length > 0 && (
          <Button
            color="inherit"
            disabled={dangLuu}
            onClick={() => {
              setSua({});
              setThongBao(null);
            }}
            sx={{ mr: 'auto' }}
          >
            Hoàn tác
          </Button>
        )}
        <Button color="inherit" disabled={dangLuu} onClick={handleClose}>
          Huỷ
        </Button>
        <Button
          variant="contained"
          disabled={dangLuu || !thayDoi.length}
          onClick={() =>
            luu({ nam, ds: thayDoi.map((x) => ({ maPhi: x.maPhi, soTien: sua[x.maPhi] })) })
          }
        >
          {dangLuu ? 'Đang lưu...' : `Lưu${thayDoi.length ? ` (${thayDoi.length})` : ''}`}
        </Button>
      </DialogActions>
    </>
  );
}
