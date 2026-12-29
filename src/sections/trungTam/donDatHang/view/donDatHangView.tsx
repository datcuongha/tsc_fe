import type { FilterField } from 'src/components/filter';

import Swal from 'sweetalert2';
import { useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';

import { hasPermission } from 'src/routes/authGuard';

import { useAuth } from 'src/context/authContext';
import { DashboardContent } from 'src/layouts/dashboard';
import { xoaPhieu, getAllDatHang } from 'src/apis/datHang';

import { showAlert } from 'src/components/alert';
import { useTable } from 'src/components/use-table';
import { ButtonGroup } from 'src/components/button';
import { headLabel } from 'src/components/Item/item';
import { FiltersDrawer } from 'src/components/filter';
import { handleExportData } from 'src/components/export';
import { LoadingBackdrop } from 'src/components/loading';
import { useModal, ModalManager } from 'src/components/modal';
import { PageHeader, PrimaryTemp } from 'src/components/primary-temp/primary-temp';

import { emptyRows } from '../utils';
import { InDeXuat } from '../inDeXuat';
import { MONTH_OPTIONS } from '../filter';
import { InDonDatHang } from '../inDonDatHang';
import { EditDatHangTM } from '../editDatHangTM';
import { PrintDhTableHead } from '../printDh-table-head';
import { PrintDhtableToolbar } from '../printDh-table-toolbar';
import { PrintDhTableRow, type PrintDhProps } from '../printDh-table-row';
import { TableNoData } from '../../../../components/table-empty/table-no-data';
import { TableEmptyRows } from '../../../../components/table-empty/table-empty-rows';

// ----------------------------------------------------------------------

type DonHangFiltersState = {
  ncc: string[];
  trangThai: string;
  fromDate: string;
  toDate: string;
  month: string;
  year: string;
};

const INITIAL_FILTERS: DonHangFiltersState = {
  ncc: [],
  trangThai: '',
  fromDate: '',
  toDate: '',
  month: '',
  year: '',
};

const TRANG_THAI_OPTIONS = [
  { value: 'DA_DUYET', label: 'Đã duyệt' },
  { value: 'CHO_DUYET', label: 'Chờ duyệt' },
  { value: 'NHAP', label: 'Chưa duyệt' },
];

const EXPORT_COLUMNS = [
  { id: 'Mã phiếu', label: 'Mã phiếu' },
  { id: 'Mã đặt hàng nhập', label: 'Mã đặt hàng nhập' },
  { id: 'Thương hiệu', label: 'Thương hiệu' },
  { id: 'Chi nhánh', label: 'Chi nhánh' },
  { id: 'Mã hàng', label: 'Mã hàng' },
  { id: 'Tên hàng', label: 'Tên hàng' },
  { id: 'Ghi chú', label: 'Ghi chú hàng hoá' },
  { id: 'Chú thích', label: 'Chú thích' },
  { id: 'SL kho đặt', label: 'SL kho đặt' },
  { id: 'SL nhập', label: 'SL nhập' },
  { id: 'SL bán', label: 'SL bán' },
  { id: 'SL tồn cuối', label: 'SL tồn cuối' },
  { id: 'Đơn giá', label: 'Đơn giá' },
  { id: 'Giá bán', label: 'Giá bán' },
  { id: 'SL thu mua', label: 'SL thu mua' },
  { id: 'SL phê duyệt', label: 'SL phê duyệt' },
  { id: 'Cảnh báo', label: 'Cảnh báo' },
  { id: 'slCoTheDat', label: 'Cảnh báo file tổng' },
];

// ----------------------------------------------------------------------

export function DonDatHangView() {
  const queryClient = useQueryClient();
  const navigate = useNavigate();
  const { user } = useAuth();
  const role = user.data.vaiTroId;

  const table = useTable();
  const { data: dataModal, open, openModal, closeModal } = useModal();

  const [openFilter, setOpenFilter] = useState(false);
  const [search, setSearch] = useState('');
  const [page, setPage] = useState(0);
  const [rowsPerPage, setRowsPerPage] = useState(50);
  const [filters, setFilters] = useState<DonHangFiltersState>(INITIAL_FILTERS);

  const { data, isLoading, isFetching } = useQuery({
    queryKey: ['dataDH', page, rowsPerPage, search, filters],

    queryFn: () =>
      getAllDatHang({
        page: page + 1,
        limit: rowsPerPage,
        search,
        ncc: filters.ncc,
        trangThai: filters.trangThai,
        fromDate: filters.fromDate,
        toDate: filters.toDate,
        month: filters.month,
        year: filters.year,
      }),

    placeholderData: (previousData) => previousData,
  });

  const dataListDH = useMemo<PrintDhProps[]>(() => data?.content ?? [], [data]);
  const total = data?.total ?? 0;

  // ----------------------------------------------------------------------
  // Pagination

  const handleChangePage = (
    _event: React.MouseEvent<HTMLButtonElement> | null,
    newPage: number
  ) => {
    setPage(newPage);
  };

  const handleChangeRowsPerPage = (
    event: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>
  ) => {
    setRowsPerPage(Number(event.target.value));
    setPage(0);
  };

  // ----------------------------------------------------------------------
  // Filters

  const handleSetFilters = (update: Partial<DonHangFiltersState>) => {
    setFilters((prev) => ({ ...prev, ...update }));
    setPage(0);
    table.onSelectAllRows(false, []);
  };

  const handleResetFilters = () => {
    setFilters(INITIAL_FILTERS);
    setPage(0);
    table.onSelectAllRows(false, []);
  };

  const canReset =
    filters.ncc.length > 0 ||
    Boolean(filters.trangThai) ||
    Boolean(filters.fromDate) ||
    Boolean(filters.toDate) ||
    Boolean(filters.month) ||
    Boolean(filters.year);

  const hasFilter = Boolean(search) || canReset;
  const notFound = !dataListDH.length && hasFilter;

  const fields = useMemo<FilterField[]>(() => {
    const nccOptions = [...new Set(dataListDH.map((item) => item.tenNcc).filter(Boolean))]
      .sort((a, b) => a.localeCompare(b, 'vi'))
      .map((name) => ({ value: name, label: name }));

    const yearOptions = [
      ...new Set(
        dataListDH
          .filter((item) => item.createDate)
          .map((item) => String(new Date(item.createDate!).getFullYear()))
      ),
    ]
      .sort((a, b) => Number(b) - Number(a))
      .map((year) => ({ value: year, label: year }));

    return [
      { type: 'multiSelect', key: 'ncc', label: 'Nhà cung cấp', options: nccOptions },
      { type: 'select', key: 'trangThai', label: 'Trạng thái', options: TRANG_THAI_OPTIONS },
      { type: 'divider', key: 'd1' },
      { type: 'date', key: 'fromDate', label: 'Từ ngày' },
      { type: 'date', key: 'toDate', label: 'Đến ngày' },
      { type: 'select', key: 'month', label: 'Tháng', options: MONTH_OPTIONS },
      { type: 'select', key: 'year', label: 'Năm', options: yearOptions },
    ];
  }, [dataListDH]);

  // ----------------------------------------------------------------------
  // Actions

  const handleOpenPhieu = (row: PrintDhProps) => {
    openModal('inDeXuat', row);
  };

  const handleApprove = (row: PrintDhProps) => {
    navigate(Number(role) === 7 ? `/phe-duyet-detail/${row.id}` : `/phe-duyet/${row.id}`);
  };

  const { mutate: handleDelete } = useMutation<void, Error, string>({
    mutationFn: (id) => xoaPhieu(id),
    onError: (error) => {
      showAlert({ type: 'error', message: String(error) });
    },
    onSuccess: () => {
      showAlert({ type: 'success', message: 'Xoá thành công' });
      queryClient.invalidateQueries({ queryKey: ['dataDH'] });
    },
  });

  const handleRemove = () => {
    Swal.fire({
      title: 'Bạn có chắc sẽ xoá Phiếu này',
      showCancelButton: true,
      cancelButtonText: 'Huỷ',
      confirmButtonText: 'Xác nhận',
    }).then((result) => {
      if (result.isConfirmed) {
        table.selected.forEach((selectId) => {
          handleDelete(selectId);
        });
        table.onSelectAllRows(false, []);
      }
    });
  };

  // ----------------------------------------------------------------------
  // Export

  const sourceRows =
    table.selected.length > 0
      ? dataListDH.filter((phieu) => table.selected.includes(phieu.id))
      : dataListDH;

  const exportData = sourceRows.flatMap((phieu) =>
    [...(phieu.phieuDeXuatDetail || [])]
      .sort((a, b) => (a.phieuDatHangNhap ?? '').localeCompare(b.phieuDatHangNhap ?? ''))
      .map((item) => ({
        'Mã phiếu': phieu.maPhieu,
        'Mã đặt hàng nhập': item.phieuDatHangNhap,
        'Thương hiệu': phieu.tenNcc,
        'Chi nhánh': item.chiNhanh,
        'Mã hàng': item.maHang,
        'Tên hàng': item.tenHang,
        'Ghi chú': item.ghiChuKho,
        'Chú thích': item.chuThich,
        'SL kho đặt': item.slKhoDat,
        'SL nhập': item.nhapChuyen,
        'SL bán': item.xuatBan,
        'SL tồn cuối': item.tonCuoi,
        'Đơn giá': item.giaVon,
        'Giá bán': item.giaBan,
        'SL thu mua': item.thuMuaNhap,
        'SL phê duyệt': item.soLuongPGDDuyet,
        'Cảnh báo': item.canhBao,
        slCoTheDat:
          phieu.phieuDatHangDetail?.find((detail) => detail.maHang === item.maHang)?.slCoTheDat ??
          '',
      }))
  );

  // ----------------------------------------------------------------------

  return (
    <>
      <DashboardContent>
        <PageHeader
          title="Đơn đặt hàng"
          action={
            <ButtonGroup
              handleExport={() =>
                handleExportData({
                  fileName: 'Danh sách phiếu đặt hàng',
                  data: exportData,
                  columns: EXPORT_COLUMNS,
                })
              }
            />
          }
        />

        <PrimaryTemp
          toolbar={
            <PrintDhtableToolbar
              numSelected={table.selected.length}
              filterName={search}
              onFilterName={(e) => {
                setSearch(e.target.value);
                setPage(0);
                table.onResetPage();
              }}
              onOpenFilter={() => setOpenFilter(true)}
              xoaPhieu={hasPermission('DON_DAT_HANG_DELETE') ? handleRemove : undefined}
            />
          }
          head={
            <PrintDhTableHead
              order={table.order}
              orderBy={table.orderBy}
              rowCount={dataListDH.length}
              numSelected={table.selected.length}
              onSort={table.onSort}
              onSelectAllRows={(checked) =>
                table.onSelectAllRows(
                  checked,
                  dataListDH.map((u) => u.id)
                )
              }
              headLabel={headLabel.deXuat}
            />
          }
          pagination={{
            page,
            count: total,
            rowsPerPage,
            onPageChange: handleChangePage,
            onRowsPerPageChange: handleChangeRowsPerPage,
          }}
        >
          {dataListDH.map((row) => (
            <PrintDhTableRow
              key={row.id}
              row={row}
              selected={table.selected.includes(row.id)}
              onSelectRow={() => table.onSelectRow(row.id)}
              printDX={() => handleOpenPhieu(row)}
              printDDH={() => openModal('inDonDatHang', row)}
              editDDH={() => openModal('editDonDatHang', row)}
              editDatHangTM={
                hasPermission('DAT_HANG_PIVOT')
                  ? () => openModal('editDatHangTM', row)
                  : undefined
              }
              approveDDH={() => handleApprove(row)}
            />
          ))}

          <TableEmptyRows height={68} emptyRows={emptyRows(page, rowsPerPage, total)} />

          {notFound && <TableNoData searchQuery={search} />}
        </PrimaryTemp>

        {open === 'inDeXuat' && dataModal && (
          <ModalManager open handleClose={closeModal} maxWidth="xl">
            <InDeXuat data={dataModal} handleClose={closeModal} userButton={user} />
          </ModalManager>
        )}

        {open === 'inDonDatHang' && dataModal && (
          <ModalManager open handleClose={closeModal} maxWidth="md">
            <InDonDatHang data={dataModal} handleClose={closeModal} />
          </ModalManager>
        )}

        {open === 'editDatHangTM' && dataModal && (
          <ModalManager open handleClose={closeModal} maxWidth="xl">
            <EditDatHangTM data={dataModal} handleClose={closeModal} />
          </ModalManager>
        )}

        <FiltersDrawer
          title="Bộ lọc đơn hàng"
          open={openFilter}
          filters={filters}
          fields={fields}
          canReset={canReset}
          onClose={() => setOpenFilter(false)}
          onReset={handleResetFilters}
          onSetFilters={handleSetFilters}
        />
      </DashboardContent>

      <LoadingBackdrop open={isLoading || isFetching} message="Đang tải, vui lòng chờ..." />
    </>
  );
}
