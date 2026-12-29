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
  tenFile?: string | null;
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
  disabled?: boolean;
};

const tien = (v?: string | number | null) =>
  v == null || v === '' ? '' : Number(v).toLocaleString('vi-VN');

// Hoá đơn XML của một phiếu đề xuất: xem, đánh dấu xoá, chọn thêm file.
// Mọi thay đổi do form Cập nhật giữ và lưu.
export function HoaDonXmlList({
  dataSoHoaId,
  xoaIds,
  onDoiXoa,
  xmlFiles,
  onBoFile,
  onThem,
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
      <Box sx={{ mb: 1, display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
        <Typography variant="subtitle2">
          Hoá đơn XML{data.length ? ` (${data.length})` : ''}
        </Typography>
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
          Phiếu này chưa có hoá đơn XML.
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
                    {[x.kyHieu, x.soHd].filter(Boolean).join(' / ')}
                    <Typography
                      variant="caption"
                      sx={{ display: 'block', color: 'text.secondary', wordBreak: 'break-all' }}
                    >
                      {x.tenFile}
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

      {(xmlFiles.length > 0 || xoaIds.length > 0) && (
        <Typography variant="caption" sx={{ mt: 1, display: 'block', color: 'warning.main' }}>
          Thay đổi hoá đơn chỉ được lưu khi bấm &quot;Cập nhật&quot;.
        </Typography>
      )}
    </Box>
  );
}
