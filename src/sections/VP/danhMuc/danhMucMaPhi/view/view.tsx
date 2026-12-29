import { useRef, useState } from 'react';
import { useMutation, useQueryClient } from '@tanstack/react-query';

import { useMaPhi } from 'src/routes/hooks/getDsApi';
import { hasPermission } from 'src/routes/authGuard';

import { importDmmp } from 'src/apis/danhMuc';
import { DashboardContent } from 'src/layouts/dashboard';

import { showAlert } from 'src/components/alert';
import { ButtonGroup } from 'src/components/button';
import { useTable } from 'src/components/use-table';
import { headLabel } from 'src/components/Item/item';
import { PageHeader, PrimaryTemp } from 'src/components/primary-temp/primary-temp';

import { applyFilter, getComparator } from '../utils';
import { DmMaPhiTableHead } from '../dmMaPhi-table-head';
import { DmMaPhiTableToolbar } from '../dmMaPhi-table-toolbar';
import { DmMaPhiTableRow, type DmMaPhiProps } from '../dmMaPhi-table-row';

export function DmMaPhiView() {
  const queryClient = useQueryClient();
  const table = useTable();
  const [filterName, setFilterName] = useState('');

  const fileRef = useRef<HTMLInputElement>(null);

  const { data: dataDmmp = [] } = useMaPhi();
  
  const dataFiltered: DmMaPhiProps[] = applyFilter({
    inputData: dataDmmp,
    comparator: getComparator(table.order, table.orderBy),
    filterName,
  });

  const handleImport = () => {
    fileRef.current?.click();
  };

  const handleAdFile = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    mutation.mutate(file);
  };

  const mutation = useMutation({
    mutationFn: (file: File) => importDmmp(file),
    onSuccess: (response) => {
      showAlert({
        type: 'success',
        message: response?.message,
      });
      queryClient.invalidateQueries({ queryKey: ['dataMaPhi'] });
    },
    onError: (e) => {
      showAlert({
        type: 'error',
        message: String(e),
      });
    },
  });

  return (
    <>
      <DashboardContent>
        <PageHeader title="Danh mục mã phí" action={<ButtonGroup handleImport={hasPermission('DMMP_IMPORT') ? handleImport : undefined} />} />
        <PrimaryTemp
          toolbar={
            <DmMaPhiTableToolbar
              numSelected={table.selected.length}
              filterName={filterName}
              onFilterName={(e) => {
                setFilterName(e.target.value);
                table.onResetPage();
              }}
            />
          }
          head={
            <DmMaPhiTableHead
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
              headLabel={headLabel.dmMaPhi}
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
            .slice(
              table.page * table.rowsPerPage,
              table.page * table.rowsPerPage + table.rowsPerPage
            )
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
      <input type="file" ref={fileRef} hidden accept=".xlsx,.xls" onChange={handleAdFile} />
    </>
  );
}
