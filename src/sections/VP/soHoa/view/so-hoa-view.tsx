import Swal from 'sweetalert2';
import { useMemo, useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';

import { Box, Card, Typography, CardActionArea } from '@mui/material';

import { hasPermission } from 'src/routes/authGuard';
import { useDmLoaiVb } from 'src/routes/hooks/getDsApi';

import { DashboardContent } from 'src/layouts/dashboard';
import { getAllSoHoa, deleteSoHoa } from 'src/apis/soHoa';

import { showAlert } from 'src/components/alert';
import { useTable } from 'src/components/use-table';
import { ButtonGroup } from 'src/components/button';
import { headLabel } from 'src/components/Item/item';
import { handleExportData } from 'src/components/export';
import { useModal, ModalManager } from 'src/components/modal';
import { TableNoData } from 'src/components/table-empty/table-no-data';
import { FiltersDrawer, type FilterField } from 'src/components/filter';
import { TableEmptyRows } from 'src/components/table-empty/table-empty-rows';
import { PageHeader, PrimaryTemp } from 'src/components/primary-temp/primary-temp';

import { MONTH_OPTIONS } from 'src/sections/trungTam/donDatHang/filter';

import { emptyRows } from '../utils';
import { ViewFile } from '../viewFile';
import { EditSoHoa } from '../editSoHoa';
import { INITIAL_FILTERS } from './type';
import { CreateSoHoa } from '../createSoHoa';
import { InPhieuDeXuat } from '../inPhieuDeXuat';
import { SoHoaTableHead } from '../soHoa-table-head';
import { SoHoaTableToolbar } from '../soHoa-table-toolbar';
import { SoHoaTableRow, type SoHoaProps } from '../soHoa-table-row';

import type { SoHoaFiltersState } from './type';

export function SoHoaView() {
  const table = useTable();
  const queryClient = useQueryClient();
  const { data: dataModal, open, openModal, closeModal } = useModal();
  const [openFilter, setOpenFilter] = useState(false);
  const [search, setSearch] = useState('');
  const [page, setPage] = useState(0);
  const [rowsPerPage, setRowsPerPage] = useState(50);
  const [filters, setFilters] = useState<SoHoaFiltersState>(INITIAL_FILTERS);

  const { data } = useQuery({
    queryKey: ['dataSoHoa', page, rowsPerPage, search, filters],
    queryFn: () =>
      getAllSoHoa({
        page: page + 1,
        limit: rowsPerPage,
        search,
        boPhan: filters.boPhanId,
        loaiVb: filters.loaiVbId.join(','),
        file: filters.file,
        fromDate: filters.fromDate,
        toDate: filters.toDate,
        month: filters.month,
        year: filters.year,
      }),
    placeholderData: (previousData) => previousData,
  });

  const { data: dataDmLoaiVb } = useDmLoaiVb();

  // Chỉ người có quyền xoá mới thấy nút xoá
  const canDelete = hasPermission('SO_HOA_DELETE');

  const deleteMutation = useMutation({
    mutationFn: (ids: number[]) => deleteSoHoa(ids),
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: ['dataSoHoa'] });
      table.onSelectAllRows(false, []);
      showAlert({ type: 'success', message: 'Xoá thành công' });
    },
    onError: (error) => {
      showAlert({
        type: 'error',
        message: error instanceof Error ? error.message : String(error),
      });
    },
  });

  const handleDeleteSelected = async () => {
    const ids = table.selected.map(Number).filter(Boolean);
    if (!ids.length) return;

    const result = await Swal.fire({
      title: `Xoá ${ids.length} văn bản đã chọn?`,
      text: 'Văn bản con và hồ sơ đính kèm của chúng cũng bị xoá. Không thể khôi phục.',
      icon: 'warning',
      showCancelButton: true,
      confirmButtonText: 'Xoá',
      cancelButtonText: 'Huỷ',
      confirmButtonColor: '#d33',
    });

    if (result.isConfirmed) {
      deleteMutation.mutate(ids);
    }
  };

  const dataSoHoa = useMemo<SoHoaProps[]>(() => data?.content ?? [], [data]);

  const total = data?.total ?? 0;

  // Theo các bộ lọc đang chọn, trừ bộ lọc File. Bấm vào ô thì lọc theo `file` của ô đó
  const thongKe = [
    { label: 'Tổng văn bản', file: '', value: data?.thongKe?.tong, color: 'text.primary' },
    { label: 'Đã up file', file: 'Đã có file', value: data?.thongKe?.daUp, color: 'success.main' },
    { label: 'Chưa up file', file: 'Chưa có file', value: data?.thongKe?.chuaUp, color: 'warning.main' },
  ];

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

  const handleSetFilters = (update: Partial<SoHoaFiltersState>) => {
    setFilters((prev) => ({ ...prev, ...update }));
    setPage(0);
    table.onSelectAllRows(false, []);
  };

  // Văn bản mới nằm đầu trang 1 và chưa có file: bỏ những gì đang che nó
  const handleCreated = () => {
    setPage(0);
    setSearch('');
    setFilters((prev) => (prev.file === 'Đã có file' ? { ...prev, file: '' } : prev));
    table.onSelectAllRows(false, []);
  };

  const handleResetFilters = () => {
    setFilters(INITIAL_FILTERS);
    setPage(0);
    table.onSelectAllRows(false, []);
  };

  const canReset =
    filters.boPhanId.length > 0 ||
    filters.loaiVbId.length > 0 ||
    Boolean(filters.file) ||
    Boolean(filters.fromDate) ||
    Boolean(filters.toDate) ||
    Boolean(filters.month) ||
    Boolean(filters.year);

  const hasFilter = Boolean(search) || canReset;
  const notFound = !dataSoHoa.length && hasFilter;

  const fields = useMemo<FilterField[]>(() => {
    const bpOptions = [
      ...new Map(
        dataSoHoa
          .filter((item) => item.boPhanId != null && item.boPhan?.name)
          .map((item) => [String(item.boPhanId), item.boPhan!.name] as const)
      ).entries(),
    ]
      .map(([value, label]) => ({ value, label }))
      .sort((a, b) => a.label.localeCompare(b.label, 'vi'));

    const yearOptions = [
      ...new Set(
        dataSoHoa
          .filter((item) => item.ngayVb)
          .map((item) => String(new Date(item.ngayVb!).getFullYear()))
      ),
    ]
      .sort((a, b) => Number(b) - Number(a))
      .map((year) => ({ value: year, label: year }));

    // Lấy từ danh mục để có đủ loại, không chỉ các loại ở trang đang xem
    const loaiVbOptions = (dataDmLoaiVb ?? []).map((item) => ({
      value: String(item.id),
      label: item.name ?? '',
    }));

    return [
      { type: 'multiSelect', key: 'boPhanId', label: 'Bộ phận', options: bpOptions },
      { type: 'multiSelect', key: 'loaiVbId', label: 'Loại văn bản', options: loaiVbOptions },
      { type: 'divider', key: 'd1' },
      { type: 'date', key: 'fromDate', label: 'Từ ngày' },
      { type: 'date', key: 'toDate', label: 'Đến ngày' },
      { type: 'select', key: 'month', label: 'Tháng', options: MONTH_OPTIONS },
      { type: 'select', key: 'year', label: 'Năm', options: yearOptions },
    ];
  }, [dataSoHoa, dataDmLoaiVb]);

  return (
    <DashboardContent>
      <PageHeader
        title="Quản lý tài liệu"
        action={
          <ButtonGroup
            // Nút Tạo ở đầu trang: không truyền data => không có văn bản cha
            handleOpen={hasPermission('SO_HOA_CREATE') ? () => openModal('createSoHoa', null) : undefined}
            handleExport={() =>
              handleExportData({
                data: dataSoHoa,
                fileName: 'Tài liệu số hoá',
                columns: headLabel.soHoa,
              })
            }
          />
        }
      />
      <Box
        sx={{
          mb: 3,
          gap: 2,
          display: 'grid',
          gridTemplateColumns: 'repeat(3, 1fr)',
        }}
      >
        {thongKe.map((item) => (
          <Card
            key={item.label}
            sx={{
              border: '2px solid',
              borderColor: filters.file === item.file ? item.color : 'transparent',
            }}
          >
            <CardActionArea
              aria-pressed={filters.file === item.file}
              onClick={() => handleSetFilters({ file: item.file })}
              sx={{ p: 2, height: 1 }}
            >
              <Typography variant="body2" sx={{ color: 'text.secondary' }}>
                {item.label}
              </Typography>
              <Typography variant="h4" sx={{ color: item.color }}>
                {item.value == null ? '–' : Number(item.value).toLocaleString('vi-VN')}
              </Typography>
            </CardActionArea>
          </Card>
        ))}
      </Box>

      <PrimaryTemp
        toolbar={
          <SoHoaTableToolbar
            numSelected={table.selected.length}
            filterName={search}
            onFilterName={(e) => {
              setSearch(e.target.value);
              setPage(0);
              table.onResetPage();
            }}
            onOpenFilter={() => setOpenFilter(true)}
            canDelete={canDelete}
            onDelete={handleDeleteSelected}
          />
        }
        head={
          <SoHoaTableHead
            order={table.order}
            orderBy={table.orderBy}
            rowCount={dataSoHoa.length}
            numSelected={table.selected.length}
            onSort={table.onSort}
            onSelectAllRows={(checked) =>
              table.onSelectAllRows(
                checked,
                dataSoHoa.map((u) => String(u.id))
              )
            }
            headLabel={headLabel.soHoa}
          />
        }
        // Phân trang theo server: dùng page / rowsPerPage / total của query
        pagination={{
          page,
          count: total,
          rowsPerPage,
          onPageChange: handleChangePage,
          onRowsPerPageChange: handleChangeRowsPerPage,
        }}
      >
        {/* Server đã phân trang rồi nên không slice nữa */}
        {dataSoHoa.map((row) => (
          <SoHoaTableRow
            key={row.id}
            row={row}
            selected={table.selected.includes(String(row.id))}
            chiThieuFile={filters.file === 'Chưa có file'}
            onSelectRow={() => table.onSelectRow(String(row.id))}
            onEditSoHoa={hasPermission('SO_HOA_EDIT') ? (selectedRow) => openModal('editSoHoa', selectedRow) : undefined}
            onPrintSoHoa={(selectedRow) => openModal('inDeXuat', selectedRow)}
            // Bấm "Thêm" trên dòng gốc: mở modal tạo kèm văn bản cha
            onAddSoHoa={hasPermission('SO_HOA_CREATE') ? (parent) => openModal('createSoHoa', parent) : undefined}
            // File của chính văn bản
            onViewSoHoa={(r) =>
              openModal('view', {
                target: 'soHoa',
                id: r.id,
                file: r.file,
                coMaBaoMat: r.coMaBaoMat,
              })
            }
            // File của hồ sơ đính kèm: id là id của hồ sơ đính kèm, không phải của văn bản cha
            onViewDinhKem={(item) =>
              openModal('view', {
                target: 'dinhKem',
                id: item.id,
                file: item.file,
                coMaBaoMat: item.coMaBaoMat,
              })
            }
          />
        ))}
        <TableEmptyRows height={68} emptyRows={emptyRows(page, rowsPerPage, total)}>
          {notFound && <TableNoData searchQuery={search} />}
        </TableEmptyRows>
      </PrimaryTemp>

      <ModalManager open={!!open} handleClose={closeModal}>
        {open === 'createSoHoa' && (
          <CreateSoHoa
            handleClose={closeModal}
            onCreated={handleCreated}
            // dataModal có khi bấm "Thêm" từ dòng gốc, không có khi bấm nút Tạo
            parent={dataModal}
          />
        )}
        {open === 'editSoHoa' && dataModal && (
          <EditSoHoa rowSelect={dataModal} handleClose={closeModal} />
        )}
        {open === 'view' && dataModal && <ViewFile data={dataModal} handleClose={closeModal} />}
      </ModalManager>

      {open === 'inDeXuat' && dataModal && (
        <ModalManager open handleClose={closeModal} maxWidth="xl">
          <InPhieuDeXuat rowSelect={dataModal} handleClose={closeModal} />
        </ModalManager>
      )}

      <FiltersDrawer
        title="Bộ lọc số hoá"
        open={openFilter}
        filters={filters}
        fields={fields}
        canReset={canReset}
        onClose={() => setOpenFilter(false)}
        onReset={handleResetFilters}
        onSetFilters={handleSetFilters}
      />
    </DashboardContent>
  );
}
