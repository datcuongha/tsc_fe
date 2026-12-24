import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';

import { getAllDmLoaiVB } from 'src/apis/danhMuc';
import { DashboardContent } from 'src/layouts/dashboard';

import { useTable } from 'src/components/use-table';
import { headLabel } from 'src/components/Item/item';
import { PageHeader, PrimaryTemp } from 'src/components/primary-temp/primary-temp';

import { applyFilter, getComparator } from '../utils';
import { DmLoaiVBTableHead } from '../dmLoaiVB-table-head';
import { DmLoaiVBTableToolbar } from '../dmLoaiVB-table-toolbar';
import { DmMaPhiTableRow, type DmLoaiVBProps } from '../dmLoaiVB-table-row';

export function DmLoaiVB() {
  const table = useTable();
  const [filterName, setFilterName] = useState('');

  const { data: dataLoaiVB = [] } = useQuery({
    queryKey: ['dataLoaiVB'],
    queryFn: getAllDmLoaiVB,
  });
console.log(dataLoaiVB);

  const dataFiltered: DmLoaiVBProps[] = applyFilter({
    inputData: dataLoaiVB,
    comparator: getComparator(table.order, table.orderBy),
    filterName,
  });
  return (
    <DashboardContent>
      <PageHeader title="Danh mục loại văn bản" />
      <PrimaryTemp
        toolbar={
          <DmLoaiVBTableToolbar
            numSelected={table.selected.length}
            filterName={filterName}
            onFilterName={(e) => {
              setFilterName(e.target.value);
              table.onResetPage();
            }}
          />
        }
        head={
          <DmLoaiVBTableHead
            order={table.order}
            orderBy={table.orderBy}
            rowCount={dataFiltered.length}
            numSelected={table.selected.length}
            onSort={table.onSort}
            onSelectAllRows={(checked) =>
              table.onSelectAllRows(
                checked,
                dataFiltered.map((i) => i.id)
              )
            }
            headLabel={headLabel.dmLoaiVB}
          />
        }
        pagination={{
          page: table.page,
          count: dataFiltered.length,
          rowsPerPage: table.rowsPerPage,
          onPageChange: table.onChangePage,
          onRowsPerPageChange: table.onChangeRowsPerPage,
        }}
      >
        {dataFiltered
          .slice(table.page * table.rowsPerPage, table.page * table.rowsPerPage + table.rowsPerPage)
          .map((row) => (
            <DmMaPhiTableRow
              key={row.id}
              row={row}
              selected={table.selected.includes(row.id)}
              onSelectRow={() => table.onSelectRow(row.id)}
            />
          ))}
      </PrimaryTemp>
    </DashboardContent>
  );
}
