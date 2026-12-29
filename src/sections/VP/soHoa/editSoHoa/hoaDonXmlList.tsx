import { useQuery } from '@tanstack/react-query';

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
} from '@mui/material';

import { getXmlSoHoa } from 'src/apis/soHoa';

import { ChipChiPhiTay } from '../chiPhiTay';

import type { KhoanTay } from '../chiPhiTay';

// ----------------------------------------------------------------------

export type HoaDonXml = {
  id: number;
  soHd: string;
  kyHieu?: string | null;
  tenNcc?: string | null;
  mst?: string | null;
  // Decimal từ BE trả về dạng chuỗi
  tongTien?: string | number | null;
  ptThanhToan?: string | null;
  stk?: string | null;
  nganHang?: string | null;
  /** Trống là khoản nhập tay */
  tenFile?: string | null;
  ngayHd?: string | null;
  soHoaHoaDonHang?: { ten?: string | null }[];
};

type Props = {
  dataSoHoaId: number;
  /** Hoá đơn đã đánh dấu xoá (xoá thật khi bấm "Cập nhật") */
  xoaIds: number[];
  onDoiXoa: (id: number) => void;
  /** File XML mới chọn, chưa lưu */
  xmlFiles: File[];
  onBoFile: (file: File) => void;
  onThem: () => void;
  /** Khoản nhập tay mới, chưa lưu */
  khoanTay: KhoanTay[];
  onBoTay: (khoan: KhoanTay) => void;
  onThemTay: () => void;
  disabled?: boolean;
};

const tien = (v?: string | number | null) =>
  v == null || v === '' ? '' : Number(v).toLocaleString('vi-VN');

// Hoá đơn XML và khoản nhập tay của một phiếu đề xuất: xem, đánh dấu xoá, thêm.
// Mọi thay đổi do form Cập nhật giữ và lưu.
export function HoaDonXmlList({
  dataSoHoaId,
  xoaIds,
  onDoiXoa,
  xmlFiles,
  onBoFile,
  onThem,
  khoanTay,
  onBoTay,
  onThemTay,
  disabled,
}: Props) {
  const {
    data = [],
    isPending,
    error,
  } = useQuery<HoaDonXml[]>({
    queryKey: ['xmlSoHoa', dataSoHoaId],
    queryFn: () => getXmlSoHoa(dataSoHoaId),
  });

  const tong = data
    .filter((x) => !xoaIds.includes(x.id))
    .reduce((s, x) => s + Number(x.tongTien ?? 0), 0);

  return (
    <Box sx={{ mt: 2 }}>
      <Box sx={{ mb: 1, gap: 1, display: 'flex', flexWrap: 'wrap', alignItems: 'center' }}>
        <Typography variant="subtitle2" sx={{ flexGrow: 1 }}>
          Hoá đơn và chi phí{data.length ? ` (${data.length})` : ''}
        </Typography>
        <Button size="small" variant="outlined" onClick={onThemTay} disabled={disabled}>
          Thêm chi phí không hoá đơn
        </Button>
        <Button size="small" variant="outlined" onClick={onThem} disabled={disabled}>
          Thêm XML
        </Button>
      </Box>

      {error ? (
        <Alert severity="error">{String(error)}</Alert>
      ) : isPending ? (
        <Typography variant="body2" sx={{ color: 'text.secondary' }}>
          Đang tải...
        </Typography>
      ) : data.length === 0 ? (
        <Typography variant="body2" sx={{ color: 'text.secondary' }}>
          Phiếu này chưa có hoá đơn hay chi phí nào.
        </Typography>
      ) : (
        <Box sx={{ overflowX: 'auto' }}>
          <Table size="small">
            <TableHead>
              <TableRow>
                <TableCell>Hoá đơn</TableCell>
                <TableCell>Nhà cung cấp</TableCell>
                <TableCell align="right">Tổng tiền</TableCell>
                <TableCell />
              </TableRow>
            </TableHead>
            <TableBody>
              {data.map((x) => (
                <TableRow
                  key={x.id}
                  sx={
                    xoaIds.includes(x.id)
                      ? {
                          '& td:not(:last-of-type)': {
                            opacity: 0.5,
                            textDecoration: 'line-through',
                          },
                        }
                      : undefined
                  }
                >
                  <TableCell>
                    {x.tenFile
                      ? [x.kyHieu, x.soHd].filter(Boolean).join(' / ')
                      : x.soHoaHoaDonHang?.[0]?.ten}
                    <Typography
                      variant="caption"
                      sx={{ display: 'block', color: 'text.secondary', wordBreak: 'break-all' }}
                    >
                      {x.tenFile ||
                        ['Nhập tay', x.ngayHd?.slice(0, 10).split('-').reverse().join('/'), x.soHd]
                          .filter(Boolean)
                          .join(' - ')}
                    </Typography>
                  </TableCell>
                  <TableCell>
                    {x.tenNcc}
                    {x.mst && (
                      <Typography
                        variant="caption"
                        sx={{ display: 'block', color: 'text.secondary' }}
                      >
                        MST: {x.mst}
                      </Typography>
                    )}
                  </TableCell>
                  <TableCell align="right">{tien(x.tongTien)}</TableCell>
                  <TableCell align="right">
                    <Button
                      size="small"
                      color={xoaIds.includes(x.id) ? 'inherit' : 'error'}
                      disabled={disabled}
                      onClick={() => onDoiXoa(x.id)}
                    >
                      {xoaIds.includes(x.id) ? 'Hoàn tác' : 'Xoá'}
                    </Button>
                  </TableCell>
                </TableRow>
              ))}
              <TableRow>
                <TableCell colSpan={2}>
                  <strong>Cộng</strong>
                </TableCell>
                <TableCell align="right">
                  <strong>{tien(tong)}</strong>
                </TableCell>
                <TableCell />
              </TableRow>
            </TableBody>
          </Table>
        </Box>
      )}

      {xmlFiles.length > 0 && (
        <Box sx={{ mt: 1, display: 'flex', flexWrap: 'wrap', gap: 0.5, alignItems: 'center' }}>
          <Typography variant="body2">Sẽ thêm:</Typography>
          {xmlFiles.map((f) => (
            <Chip
              key={`${f.name}|${f.size}`}
              size="small"
              color="success"
              variant="outlined"
              label={f.name}
              disabled={disabled}
              onDelete={() => onBoFile(f)}
            />
          ))}
        </Box>
      )}

      {khoanTay.length > 0 && (
        <Box sx={{ mt: 1 }}>
          <Typography variant="body2" sx={{ mb: 0.5 }}>
            Sẽ thêm chi phí nhập tay:
          </Typography>
          <ChipChiPhiTay ds={khoanTay} onBo={onBoTay} disabled={disabled} />
        </Box>
      )}

      {(xmlFiles.length > 0 || khoanTay.length > 0 || xoaIds.length > 0) && (
        <Typography variant="caption" sx={{ mt: 1, display: 'block', color: 'warning.main' }}>
          Thay đổi hoá đơn, chi phí chỉ được lưu khi bấm &quot;Cập nhật&quot;.
        </Typography>
      )}
    </Box>
  );
}
