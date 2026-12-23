import { useMemo, useState, useEffect } from 'react';
import { useQuery, keepPreviousData } from '@tanstack/react-query';

import { getAllHistory } from 'src/apis/history';
import { DashboardContent } from 'src/layouts/dashboard';

import { useTable } from 'src/components/use-table';
import { ButtonGroup } from 'src/components/button';
import { headLabel } from 'src/components/Item/item';
import { handleExportData } from 'src/components/export';
import { LoadingBackdrop } from 'src/components/loading';
import { TableNoData } from 'src/components/table-empty/table-no-data';
import { FiltersDrawer, type FilterField } from 'src/components/filter';
import { TableEmptyRows } from 'src/components/table-empty/table-empty-rows';
import { PageHeader, PrimaryTemp } from 'src/components/primary-temp/primary-temp';

import { MONTH_OPTIONS } from 'src/sections/trungTam/donDatHang/filter';

import { HistoryTableHead } from '../history-table-head';
import { HistoryTableToolbar } from '../history-table-toolbar';
import { emptyRows, applyFilter, getComparator } from '../utils';
import { HistoryTableRow, type HistoryProps } from '../history-table-row';

type HistoryFiltersState = {
  fromDate: string;
  toDate: string;
  month: string;
  year: string;
};

const INITIAL_FILTERS: HistoryFiltersState = {
  fromDate: '',
  toDate: '',
  month: '',
  year: '',
};

export function History() {
  const table = useTable();
  const [filterName, setFilterName] = useState('');
  const [search, setSearch] = useState('');
  const [filters, setFilters] = useState<HistoryFiltersState>(INITIAL_FILTERS);
  const [openFilter, setOpenFilter] = useState(false);

  useEffect(() => {
    const t = setTimeout(() => {
      setSearch(filterName.trim());
      table.onResetPage(); // từ khoá mới thì về trang 1
    }, 400);
    return () => clearTimeout(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [filterName]);

  // table.page tính từ 0, API tính từ 1
  const { data, isLoading, isFetching } = useQuery({
    queryKey: ['dataHistory', table.page, table.rowsPerPage, search, filters],
    queryFn: () =>
      getAllHistory({
        page: table.page + 1,
        limit: table.rowsPerPage,
        search,
        fromDate: filters.fromDate,
        toDate: filters.toDate,
        month: filters.month,
        year: filters.year,
      }),
    placeholderData: keepPreviousData, // giữ dữ liệu cũ khi đang chuyển trang, không nháy trắng
  });

  const rows: HistoryProps[] = data?.content ?? [];
  const total: number = data?.pagination?.total ?? 0;
  // Server đã lọc và phân trang; ở đây chỉ sắp xếp trong trang hiện tại
  const dataFiltered: HistoryProps[] = applyFilter({
    inputData: rows,
    comparator: getComparator(table.order, table.orderBy),
    filterName: '',
  });

  // ----------------------------------------------------------------------
  // Filters

  const handleSetFilters = (update: Partial<HistoryFiltersState>) => {
    setFilters((prev) => ({ ...prev, ...update }));
    table.onResetPage();
    table.onSelectAllRows(false, []);
  };

  const handleResetFilters = () => {
    setFilters(INITIAL_FILTERS);
    table.onResetPage();
    table.onSelectAllRows(false, []);
  };

  const canReset =
    Boolean(filters.fromDate) ||
    Boolean(filters.toDate) ||
    Boolean(filters.month) ||
    Boolean(filters.year);

  const hasFilter = Boolean(search) || canReset;
  const notFound = !dataFiltered.length && hasFilter && !isFetching;

  // Năm lấy từ SQL (server trả về các năm có dữ liệu trong bảng history)
  const years: string[] = data?.years;
  const fields = useMemo<FilterField[]>(() => {
    const yearOptions = (years ?? []).map((y) => ({ value: y, label: y }));

    return [
      { type: 'date', key: 'fromDate', label: 'Từ ngày' },
      { type: 'date', key: 'toDate', label: 'Đến ngày' },
      { type: 'divider', key: 'd1' },
      { type: 'select', key: 'month', label: 'Tháng', options: MONTH_OPTIONS },
      { type: 'select', key: 'year', label: 'Năm', options: yearOptions },
    ];
  }, [years]);

  return (
    <>
      <DashboardContent>
        <PageHeader
          title="Lịch sử thao tác"
          action={
            <ButtonGroup
              handleExport={() =>
                handleExportData({
                  data: dataFiltered,
                  fileName: 'Lịch sử',
                  columns: headLabel.history,
                })
              }
            />
          }
        />
        <PrimaryTemp
          toolbar={
            <HistoryTableToolbar
              numSelected={table.selected.length}
              filterName={filterName}
              onOpenFilter={() => setOpenFilter(true)}
              onFilterName={(e) => setFilterName(e.target.value)}
            />
          }
          head={
            <HistoryTableHead
              order={table.order}
              orderBy={table.orderBy}
              rowCount={dataFiltered.length}
              numSelected={table.selected.length}
              onSort={table.onSort}
              onSelectAllRows={(checked) =>
                table.onSelectAllRows(
                  checked,
                  dataFiltered.map((u) => u.id)
                )
              }
              headLabel={headLabel.history}
            />
          }
          pagination={{
            page: table.page,
            count: total, // tổng số dòng trên server, không phải số dòng của trang
            rowsPerPage: table.rowsPerPage,
            onPageChange: table.onChangePage,
            onRowsPerPageChange: table.onChangeRowsPerPage,
          }}
        >
          {/* Không slice nữa: server đã trả đúng 1 trang */}
          {dataFiltered.map((row) => (
            <HistoryTableRow
              key={row.id}
              row={row}
              selected={table.selected.includes(row.id)}
              onSelectRow={() => table.onSelectRow(row.id)}
            />
          ))}
          <TableEmptyRows height={68} emptyRows={emptyRows(table.page, table.rowsPerPage, total)} />
          {notFound && <TableNoData searchQuery={search} />}
        </PrimaryTemp>
        <FiltersDrawer
          title="Bộ lọc"
          open={openFilter}
          filters={filters}
          fields={fields}
          canReset={canReset}
          onClose={() => setOpenFilter(false)}
          onReset={handleResetFilters}
          onSetFilters={handleSetFilters}
        />
      </DashboardContent>

      <LoadingBackdrop open={isLoading} message="Đang tải, vui lòng chờ..." />
    </>
  );
}
