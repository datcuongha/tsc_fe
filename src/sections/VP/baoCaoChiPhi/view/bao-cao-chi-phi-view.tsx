import { useMemo, useState } from 'react';
import { useQuery } from '@tanstack/react-query';

import { Box, Alert, Button, TableRow, TableCell, TableHead, TableSortLabel } from '@mui/material';

import { getBaoCaoChiPhi } from 'src/apis/soHoa';
import { DashboardContent } from 'src/layouts/dashboard';

import { ButtonGroup } from 'src/components/button';
import { ModalManager } from 'src/components/modal';
import { handleExportData } from 'src/components/export';
import { FiltersDrawer, type FilterField } from 'src/components/filter';
import { PageHeader, PrimaryTemp } from 'src/components/primary-temp/primary-temp';

import { layCacNam } from '../utils';
import { DinhMucNam } from '../dinh-muc-nam';
import { SoHoaTableToolbar } from '../../soHoa/soHoa-table-toolbar';

// ----------------------------------------------------------------------

export type ChiPhi = {
  id: number;
  soHd: string;
  kyHieu: string | null;
  ngayHd: string; // yyyy-MM-dd
  tenNcc: string | null;
  mst: string | null;
  noiDung: string;
  boPhanId: number | null;
  boPhan: string;
  maPhiSo: number | null;
  maPhi: string;
  tongTienChuaThue: number | null;
  tienTruocThue: number; // tiền chưa thuế trên hoá đơn, thiếu thì lấy tổng tiền - VAT
  tienThue: number;
  tongTien: number;
  ptThanhToan: string | null;
  dataSoHoaId: number;
};

const COT: { id: keyof ChiPhi; label: string; so?: boolean; minWidth?: number }[] = [
  { id: 'soHd', label: 'Số HĐ' },
  { id: 'ngayHd', label: 'Ngày HĐ', minWidth: 110 },
  { id: 'tenNcc', label: 'Nhà cung cấp', minWidth: 180 },
  { id: 'noiDung', label: 'Nội dung', minWidth: 180 },
  { id: 'boPhan', label: 'Bộ phận', minWidth: 120 },
  { id: 'maPhi', label: 'Mã phí', minWidth: 140 },
  { id: 'ptThanhToan', label: 'Hình thức thanh toán', minWidth: 130 },
  { id: 'tienTruocThue', label: 'Tiền trước thuế', so: true, minWidth: 130 },
  { id: 'tienThue', label: 'VAT', so: true },
  { id: 'tongTien', label: 'Tổng tiền', so: true },
];

// Lọc theo năm chính là lọc từ 01/01 tới 31/12 của năm đó
const ngayCuaNam = (nam: string) => ({
  fromDate: nam && `${nam}-01-01`,
  toDate: nam && `${nam}-12-31`,
});

// Mặc định chỉ xem năm hiện tại
const INITIAL_FILTERS = {
  boPhanId: [] as string[],
  maPhi: [] as string[],
  ptThanhToan: '',
  ...ngayCuaNam(String(new Date().getFullYear())),
};

const HINH_THUC = [
  { value: 'tm', label: 'Tiền mặt' },
  { value: 'ck', label: 'Chuyển khoản' },
];

const tien = (v: number) => v.toLocaleString('vi-VN');
const ngay = (v: string) => v.split('-').reverse().join('/');
const tenHinhThuc = (v: string | null) => HINH_THUC.find((x) => x.value === v)?.label ?? '';

const luaChon = (ds: [string, string][]) =>
  [...new Map(ds).entries()]
    .map(([value, label]) => ({ value, label }))
    .sort((a, b) => a.label.localeCompare(b.label, 'vi'));

// Chi phí theo hoá đơn XML và khoản nhập tay của các phiếu đề xuất (chỉ xem)
export function BaoCaoChiPhiView() {
  const [search, setSearch] = useState('');
  const [filters, setFilters] = useState(INITIAL_FILTERS);
  const [openFilter, setOpenFilter] = useState(false);
  const [openDinhMuc, setOpenDinhMuc] = useState(false);
  const [page, setPage] = useState(0);
  const [rowsPerPage, setRowsPerPage] = useState(50);
  // null: giữ thứ tự BE trả về (ngày hoá đơn mới nhất trước), bấm tiêu đề cột mới sắp lại
  const [orderBy, setOrderBy] = useState<keyof ChiPhi | null>(null);
  const [order, setOrder] = useState<'asc' | 'desc'>('asc');

  const {
    data: hoaDon,
    isPending,
    error,
  } = useQuery<Omit<ChiPhi, 'tienTruocThue'>[]>({
    queryKey: ['baoCaoChiPhi'],
    queryFn: getBaoCaoChiPhi,
  });

  const data = useMemo<ChiPhi[]>(
    () =>
      (hoaDon ?? []).map((x) => ({
        ...x,
        tienTruocThue: x.tongTienChuaThue ?? x.tongTien - x.tienThue,
      })),
    [hoaDon]
  );

  const rows = useMemo(() => {
    const tu = search.trim().toLowerCase();
    const loc = data.filter(
      (x) =>
        (!tu ||
          [x.soHd, x.kyHieu, x.tenNcc, x.mst, x.noiDung].some((v) =>
            (v ?? '').toLowerCase().includes(tu)
          )) &&
        (!filters.boPhanId.length || filters.boPhanId.includes(String(x.boPhanId))) &&
        (!filters.maPhi.length || filters.maPhi.includes(x.maPhi)) &&
        (!filters.ptThanhToan || x.ptThanhToan === filters.ptThanhToan) &&
        (!filters.fromDate || (!!x.ngayHd && x.ngayHd >= filters.fromDate)) &&
        (!filters.toDate || (!!x.ngayHd && x.ngayHd <= filters.toDate))
    );
    if (!orderBy) return loc;
    const chieu = order === 'asc' ? 1 : -1;
    return loc.sort((a, b) => {
      const x = a[orderBy] ?? '';
      const y = b[orderBy] ?? '';
      return (
        chieu *
        (typeof x === 'number' && typeof y === 'number'
          ? x - y
          : String(x).localeCompare(String(y), 'vi', { numeric: true }))
      );
    });
  }, [data, search, filters, order, orderBy]);

  // Khoảng ngày đang lọc đúng trọn một năm thì đó là năm đang chọn, không thì để trống
  const namLoc = filters.fromDate.slice(0, 4);
  const tronNam = ngayCuaNam(namLoc);
  const nam =
    filters.fromDate === tronNam.fromDate && filters.toDate === tronNam.toDate ? namLoc : '';

  // Tổng của mọi dòng khớp bộ lọc, không chỉ trang đang xem
  const tongTruocThue = rows.reduce((s, x) => s + x.tienTruocThue, 0);
  const tongThue = rows.reduce((s, x) => s + x.tienThue, 0);
  const tongTien = rows.reduce((s, x) => s + x.tongTien, 0);

  const fields = useMemo<FilterField[]>(
    () => [
      {
        type: 'multiSelect',
        key: 'boPhanId',
        label: 'Bộ phận',
        options: luaChon(data.filter((x) => x.boPhanId).map((x) => [String(x.boPhanId), x.boPhan])),
      },
      {
        type: 'multiSelect',
        key: 'maPhi',
        label: 'Mã phí',
        options: luaChon(data.filter((x) => x.maPhi).map((x) => [x.maPhi, x.maPhi])),
      },
      { type: 'select', key: 'ptThanhToan', label: 'Hình thức thanh toán', options: HINH_THUC },
      { type: 'divider', key: 'd1' },
      {
        type: 'select',
        key: 'nam',
        label: 'Năm (để trống là tất cả)',
        options: layCacNam(data, []).map((x) => ({ value: String(x), label: String(x) })),
      },
      { type: 'date', key: 'fromDate', label: 'Từ ngày hoá đơn' },
      { type: 'date', key: 'toDate', label: 'Đến ngày hoá đơn' },
    ],
    [data]
  );

  const handleSort = (id: keyof ChiPhi) => {
    setOrder(orderBy === id && order === 'asc' ? 'desc' : 'asc');
    setOrderBy(id);
  };

  const handleExport = () =>
    handleExportData({
      data: rows.map((x) => ({
        ...x,
        ngayHd: ngay(x.ngayHd),
        ptThanhToan: tenHinhThuc(x.ptThanhToan),
      })),
      fileName: 'Báo cáo chi phí',
      columns: COT,
    });

  return (
    <DashboardContent>
      <PageHeader
        title="Báo cáo chi phí"
        action={
          <Box sx={{ display: 'flex', gap: 1 }}>
            <Button variant="outlined" onClick={() => setOpenDinhMuc(true)}>
              Định mức
            </Button>
            <ButtonGroup handleExport={handleExport} />
          </Box>
        }
      />

      {error && (
        <Alert severity="error" sx={{ mb: 2 }}>
          {String(error)}
        </Alert>
      )}

      <PrimaryTemp
        toolbar={
          <SoHoaTableToolbar
            numSelected={0}
            filterName={search}
            onFilterName={(e) => {
              setSearch(e.target.value);
              setPage(0);
            }}
            onOpenFilter={() => setOpenFilter(true)}
          />
        }
        head={
          <TableHead>
            <TableRow>
              {COT.map((c) => (
                <TableCell
                  key={c.id}
                  align={c.so ? 'right' : 'left'}
                  sx={{ minWidth: c.minWidth }}
                  sortDirection={orderBy === c.id ? order : false}
                >
                  <TableSortLabel
                    active={orderBy === c.id}
                    direction={orderBy === c.id ? order : 'asc'}
                    onClick={() => handleSort(c.id)}
                  >
                    {c.label}
                  </TableSortLabel>
                </TableCell>
              ))}
            </TableRow>
          </TableHead>
        }
        pagination={{
          page,
          count: rows.length,
          rowsPerPage,
          onPageChange: (_: unknown, p: number) => setPage(p),
          onRowsPerPageChange: (e: React.ChangeEvent<HTMLInputElement>) => {
            setRowsPerPage(Number(e.target.value));
            setPage(0);
          },
        }}
      >
        <TableRow sx={{ '& td': { fontWeight: 'bold' } }}>
          <TableCell colSpan={7} align="right">
            Tổng cộng:
          </TableCell>
          <TableCell align="right">{tien(tongTruocThue)}</TableCell>
          <TableCell align="right">{tien(tongThue)}</TableCell>
          <TableCell align="right">{tien(tongTien)}</TableCell>
        </TableRow>

        {rows.slice(page * rowsPerPage, (page + 1) * rowsPerPage).map((x) => (
          <TableRow hover key={x.id}>
            <TableCell>{x.soHd}</TableCell>
            <TableCell>{ngay(x.ngayHd)}</TableCell>
            <TableCell>{x.tenNcc}</TableCell>
            <TableCell>{x.noiDung}</TableCell>
            <TableCell>{x.boPhan}</TableCell>
            <TableCell>{x.maPhi}</TableCell>
            <TableCell>{tenHinhThuc(x.ptThanhToan)}</TableCell>
            <TableCell align="right">{tien(x.tienTruocThue)}</TableCell>
            <TableCell align="right">{tien(x.tienThue)}</TableCell>
            <TableCell align="right">{tien(x.tongTien)}</TableCell>
          </TableRow>
        ))}

        {!rows.length && !error && (
          <TableRow>
            <TableCell colSpan={COT.length} align="center" sx={{ py: 6, color: 'text.secondary' }}>
              {isPending ? 'Đang tải...' : 'Không có khoản chi nào'}
            </TableCell>
          </TableRow>
        )}
      </PrimaryTemp>

      <ModalManager open={openDinhMuc} handleClose={() => setOpenDinhMuc(false)} maxWidth="lg">
        <DinhMucNam
          namDau={Number(nam) || new Date().getFullYear()}
          chiPhi={data}
          handleClose={() => setOpenDinhMuc(false)}
        />
      </ModalManager>

      <FiltersDrawer
        title="Bộ lọc chi phí"
        open={openFilter}
        filters={{ ...filters, nam }}
        fields={fields}
        canReset={JSON.stringify(filters) !== JSON.stringify(INITIAL_FILTERS)}
        onClose={() => setOpenFilter(false)}
        onReset={() => {
          setFilters(INITIAL_FILTERS);
          setPage(0);
        }}
        onSetFilters={({ nam: namMoi, ...update }) => {
          setFilters((cu) => ({
            ...cu,
            ...update,
            ...(namMoi !== undefined && ngayCuaNam(namMoi)),
          }));
          setPage(0);
        }}
      />
    </DashboardContent>
  );
}
