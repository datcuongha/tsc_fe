import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';

import {
  Box,
  Table,
  Alert,
  Button,
  TableRow,
  MenuItem,
  TableBody,
  TableCell,
  TableHead,
  TextField,
  DialogTitle,
  DialogActions,
  DialogContent,
  LinearProgress,
  TableContainer,
} from '@mui/material';

import { getDinhMucChiPhi } from 'src/apis/soHoa';

import { ModalManager } from 'src/components/modal';

import { NhapDinhMuc } from './nhap-dinh-muc';
import { layCacNam, tinhDaChi, tinhDinhMuc } from './utils';

import type { ChiPhi } from './view/bao-cao-chi-phi-view';

// ----------------------------------------------------------------------

export type DinhMuc = {
  duocSua: boolean;
  /** Các năm đã có định mức */
  cacNam?: number[];
  /** Các bộ phận người dùng được xem */
  boPhan: { id: number; name: string }[];
  ds: { maPhi: number; name: string; status: boolean }[];
  /** Định mức năm đang chọn của từng bộ phận */
  dinhMuc: { boPhanId: number; maPhi: number; soTien: number }[];
};

const tien = (v: number) => v.toLocaleString('vi-VN');

type Props = {
  /** Năm mở lên đầu tiên */
  namDau: number;
  chiPhi: ChiPhi[];
  handleClose: () => void;
};

function TienDo({ daChi, dinhMuc }: { daChi: number; dinhMuc: number }) {
  if (!dinhMuc) return <>Chưa có định mức</>;
  const pt = (daChi / dinhMuc) * 100;
  return (
    <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
      <LinearProgress
        variant="determinate"
        value={Math.max(0, Math.min(pt, 100))}
        color={pt > 100 ? 'error' : pt >= 80 ? 'warning' : 'success'}
        sx={{ flex: 1, height: 10, borderRadius: 10 }}
      />
      <span>{pt.toFixed(2)}%</span>
    </Box>
  );
}

// Modal: định mức theo năm, so với tổng tiền hoá đơn có ngày trong năm đó.
// Xem một bộ phận, hoặc cộng mọi bộ phận được xem theo mã phí
export function DinhMucNam({ namDau, chiPhi, handleClose }: Props) {
  const [nam, setNam] = useState(namDau);
  const [boPhanChon, setBoPhanChon] = useState(0); // 0 là tất cả
  const [openNhap, setOpenNhap] = useState(false);

  const { data, isPending, error } = useQuery<DinhMuc>({
    queryKey: ['dinhMucChiPhi', nam],
    queryFn: () => getDinhMucChiPhi(nam),
  });

  const boPhan = data?.boPhan ?? [];
  // Đổi năm mà bộ phận đang chọn không còn trong danh sách thì về "tất cả"
  const boPhanId = boPhan.some((x) => x.id === boPhanChon) ? boPhanChon : 0;
  const daChi = tinhDaChi(chiPhi, nam, boPhanId);
  const dinhMuc = tinhDinhMuc(data?.dinhMuc ?? [], boPhanId);

  const rows = (data?.ds ?? [])
    .map((x) => ({ ...x, dinhMuc: dinhMuc.get(x.maPhi) ?? 0, daChi: daChi.get(x.maPhi) ?? 0 }))
    .filter((x) => x.dinhMuc > 0 || x.daChi !== 0);

  const tongDinhMuc = rows.reduce((s, x) => s + x.dinhMuc, 0);
  const tongDaChi = rows.reduce((s, x) => s + x.daChi, 0);

  // Kèm năm đang chọn để ô Năm luôn có giá trị trong lúc tải
  const cacNam = layCacNam(chiPhi, data?.cacNam ?? [], [nam]);

  return (
    <>
      <DialogTitle>Định mức theo mã phí</DialogTitle>
      <DialogContent>
        <Box sx={{ pt: 1, pb: 2, gap: 2, display: 'flex', flexWrap: 'wrap', alignItems: 'center' }}>
          <TextField
            select
            size="small"
            label="Năm"
            value={nam}
            onChange={(e) => setNam(Number(e.target.value))}
            sx={{ width: 110 }}
          >
            {cacNam.map((x) => (
              <MenuItem key={x} value={x}>
                {x}
              </MenuItem>
            ))}
          </TextField>
          <TextField
            select
            size="small"
            label="Bộ phận"
            value={boPhanId}
            onChange={(e) => setBoPhanChon(Number(e.target.value))}
            sx={{ minWidth: 240 }}
          >
            <MenuItem value={0}>Tất cả bộ phận được xem</MenuItem>
            {boPhan.map((x) => (
              <MenuItem key={x.id} value={x.id}>
                {x.name}
              </MenuItem>
            ))}
          </TextField>
          <Box sx={{ flexGrow: 1 }} />
          {data?.duocSua && (
            <Button variant="contained" onClick={() => setOpenNhap(true)}>
              Nhập định mức
            </Button>
          )}
        </Box>

        {error && <Alert severity="error">{String(error)}</Alert>}

        <TableContainer>
          <Table size="small" stickyHeader>
            <TableHead>
              <TableRow>
                <TableCell>Mã phí</TableCell>
                <TableCell align="right">Định mức năm {nam}</TableCell>
                <TableCell align="right">Đã chi</TableCell>
                <TableCell align="right">Còn lại</TableCell>
                <TableCell sx={{ minWidth: 200 }}>Đã dùng</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {rows.map((x) => (
                <TableRow hover key={x.maPhi}>
                  <TableCell>{[x.maPhi, x.name].filter(Boolean).join(' - ')}</TableCell>
                  <TableCell align="right">{x.dinhMuc > 0 && tien(x.dinhMuc)}</TableCell>
                  <TableCell align="right">{tien(x.daChi)}</TableCell>
                  <TableCell
                    align="right"
                    sx={{ color: x.dinhMuc && x.daChi > x.dinhMuc ? 'error.main' : undefined }}
                  >
                    {x.dinhMuc > 0 && tien(x.dinhMuc - x.daChi)}
                  </TableCell>
                  <TableCell>
                    <TienDo daChi={x.daChi} dinhMuc={x.dinhMuc} />
                  </TableCell>
                </TableRow>
              ))}

              {rows.length > 0 ? (
                <TableRow sx={{ '& td': { fontWeight: 'bold' } }}>
                  <TableCell>Tổng cộng</TableCell>
                  <TableCell align="right">{tien(tongDinhMuc)}</TableCell>
                  <TableCell align="right">{tien(tongDaChi)}</TableCell>
                  <TableCell align="right">
                    {tongDinhMuc > 0 && tien(tongDinhMuc - tongDaChi)}
                  </TableCell>
                  <TableCell>
                    <TienDo daChi={tongDaChi} dinhMuc={tongDinhMuc} />
                  </TableCell>
                </TableRow>
              ) : (
                !error && (
                  <TableRow>
                    <TableCell colSpan={5} align="center" sx={{ py: 3, color: 'text.secondary' }}>
                      {isPending
                        ? 'Đang tải...'
                        : 'Năm này chưa có định mức và chưa phát sinh chi phí'}
                    </TableCell>
                  </TableRow>
                )
              )}
            </TableBody>
          </Table>
        </TableContainer>
      </DialogContent>

      <DialogActions>
        <Button color="inherit" onClick={handleClose}>
          Đóng
        </Button>
      </DialogActions>

      <ModalManager open={openNhap} handleClose={() => setOpenNhap(false)} maxWidth="md">
        <NhapDinhMuc
          namDau={nam}
          boPhanDau={boPhanId}
          chiPhi={chiPhi}
          handleClose={() => setOpenNhap(false)}
          onSaved={(x, bp) => {
            setNam(x);
            setBoPhanChon(bp);
            setOpenNhap(false);
          }}
        />
      </ModalManager>
    </>
  );
}
