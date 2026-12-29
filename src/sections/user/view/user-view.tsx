import type { ReactNode } from 'react';

import Swal from 'sweetalert2';
import { useMemo, useState, Fragment } from 'react';
import { useMutation, useQueryClient } from '@tanstack/react-query';

import TableRow from '@mui/material/TableRow';
import TableCell from '@mui/material/TableCell';
import IconButton from '@mui/material/IconButton';
import KeyboardArrowUpIcon from '@mui/icons-material/KeyboardArrowUp';
import KeyboardArrowDownIcon from '@mui/icons-material/KeyboardArrowDown';

import { useUsers } from 'src/routes/hooks/getDsApi';
import { hasPermission } from 'src/routes/authGuard';

import { removeUser } from 'src/apis/user';
import { DashboardContent } from 'src/layouts/dashboard';

import { showAlert } from 'src/components/alert';
import { useTable } from 'src/components/use-table';
import { ButtonGroup } from 'src/components/button';
import { headLabel } from 'src/components/Item/item';
import { handleExportData } from 'src/components/export';
import { LoadingBackdrop } from 'src/components/loading';
import { useModal, ModalManager } from 'src/components/modal';
import { TableNoData } from 'src/components/table-empty/table-no-data';
import { PageHeader, PrimaryTemp } from 'src/components/primary-temp/primary-temp';

import { EditUser } from '../editUser';
import { ChangePass } from '../changePass';
import { CreateUser } from '../createUser';
import { UserTableRow } from '../user-table-row';
import { UserTableHead } from '../user-table-head';
import { applyFilter, getComparator } from '../utils';
import { UserTableToolbar } from '../user-table-toolbar';
import { EditUserPermission } from '../phanQuyenUser/EditUserPermission';

import type { UserProps } from '../user-table-row';

// ----------------------------------------------------------------------
// Cây Khối > Bộ phận > User

// Số cột của bảng: checkbox, mũi tên, userName, fullName, phone, email, trạng thái, thao tác
const TOTAL_COLUMNS = 8;

type BoPhanNode = {
  id: number;
  maBp: string;
  name: string;
  users: UserProps[];
};

type KhoiNode = {
  maKhoi: string;
  tenKhoi: string;
  boPhans: BoPhanNode[];
};

// Gom danh sách user thành cây. User thuộc nhiều bộ phận sẽ xuất hiện ở mỗi bộ phận đó.
function buildTree(users: UserProps[]): KhoiNode[] {
  const khoiMap = new Map<string, KhoiNode>();

  const add = (
    maKhoi: string,
    tenKhoi: string,
    boPhan: { id: number; maBp: string; name: string },
    user: UserProps
  ) => {
    let khoi = khoiMap.get(maKhoi);
    if (!khoi) {
      khoi = { maKhoi, tenKhoi, boPhans: [] };
      khoiMap.set(maKhoi, khoi);
    }

    let bp = khoi.boPhans.find((b) => b.id === boPhan.id);
    if (!bp) {
      bp = { id: boPhan.id, maBp: boPhan.maBp, name: boPhan.name, users: [] };
      khoi.boPhans.push(bp);
    }

    // Tránh thêm trùng một user vào cùng bộ phận
    if (!bp.users.some((u) => u.userId === user.userId)) {
      bp.users.push(user);
    }
  };

  users.forEach((user) => {
    let hasGroup = false;

    user.khoiBoPhan?.forEach(({ maKhoi, tenKhoi, boPhan }) => {
      boPhan.forEach((bp) => {
        add(maKhoi, tenKhoi, { id: bp.id, maBp: bp.maBp, name: bp.name }, user);
        hasGroup = true;
      });
    });

    // User chưa thuộc bộ phận nào
    if (!hasGroup) {
      add('NONE', 'Chưa có khối', { id: 0, maBp: '', name: 'Chưa có bộ phận' }, user);
    }
  });

  // Nhóm "Chưa có khối" luôn nằm cuối, các khối còn lại giữ thứ tự xuất hiện
  return [...khoiMap.values()].sort((a, b) => {
    if (a.maKhoi === 'NONE') return 1;
    if (b.maKhoi === 'NONE') return -1;
    return 0;
  });
}

type GroupRowProps = {
  label: string;
  count: number;
  level: 1 | 2;
  open: boolean;
  onToggle: () => void;
};

function GroupRow({ label, count, level, open, onToggle }: GroupRowProps) {
  return (
    <TableRow hover sx={{ bgcolor: level === 1 ? 'action.hover' : 'transparent' }}>
      <TableCell
        colSpan={TOTAL_COLUMNS}
        sx={{ pl: level === 1 ? 2 : 6, fontWeight: level === 1 ? 700 : 600 }}
      >
        <IconButton size="small" onClick={onToggle} sx={{ mr: 1 }}>
          {open ? <KeyboardArrowUpIcon /> : <KeyboardArrowDownIcon />}
        </IconButton>
        {label} ({count})
      </TableCell>
    </TableRow>
  );
}

type KhoiGroupProps = {
  khoi: KhoiNode;
  renderUser: (user: UserProps, indent: number) => ReactNode;
};

function KhoiGroup({ khoi, renderUser }: KhoiGroupProps) {
  const [openKhoi, setOpenKhoi] = useState(true);
  // Mặc định bộ phận đóng; bộ phận nào có trong openBp thì đang mở
  const [openBp, setOpenBp] = useState<Record<number, boolean>>({});

  const total = khoi.boPhans.reduce((sum, bp) => sum + bp.users.length, 0);

  return (
    <>
      <GroupRow
        label={khoi.tenKhoi}
        count={total}
        level={1}
        open={openKhoi}
        onToggle={() => setOpenKhoi((value) => !value)}
      />

      {openKhoi &&
        khoi.boPhans.map((bp) => (
          <Fragment key={`${khoi.maKhoi}-${bp.id}`}>
            <GroupRow
              label={bp.name}
              count={bp.users.length}
              level={2}
              open={!!openBp[bp.id]}
              onToggle={() => setOpenBp((state) => ({ ...state, [bp.id]: !state[bp.id] }))}
            />

            {openBp[bp.id] && bp.users.map((user) => renderUser(user, 10))}
          </Fragment>
        ))}
    </>
  );
}

// ----------------------------------------------------------------------

export function UserView() {
  const queryClient = useQueryClient();
  const table = useTable();
  const [filterName, setFilterName] = useState('');

  const { open, data, openModal, closeModal } = useModal();

  const { data: dataUser, isLoading } = useUsers();

  const dataFiltered: UserProps[] = applyFilter({
    inputData: dataUser,
    comparator: getComparator(table.order, table.orderBy),
    filterName,
  });

  // Gom cây từ TOÀN BỘ user đã lọc để mỗi bộ phận luôn đủ người,
  // sau đó mới phân trang theo khối.
  const fullTree = useMemo(() => buildTree(dataFiltered), [dataFiltered]);

  const tree = useMemo(
    () =>
      fullTree.slice(
        table.page * table.rowsPerPage,
        table.page * table.rowsPerPage + table.rowsPerPage
      ),
    [fullTree, table.page, table.rowsPerPage]
  );

  const notFound = !dataFiltered.length && !!filterName;

  const { mutate: handleDelete } = useMutation<void, Error, string>({
    mutationFn: (userId) => removeUser(userId),
    onError: () => {
      showAlert({ type: 'error', message: 'User này không tồn tại hoặc đã được xoá' });
    },
    onSuccess: () => {
      showAlert({ type: 'success', message: 'Xoá thành công' });
      queryClient.invalidateQueries({
        queryKey: ['dataUser'],
      });
    },
  });

  const handleRemove = () => {
    Swal.fire({
      title: 'Bạn có chắc sẽ xoá User này',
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

  return (
    <>
      <DashboardContent>
        <PageHeader
          title="Quản lý người dùng"
          action={
            <ButtonGroup
              handleOpen={hasPermission('USER_CREATE') ? () => openModal('createUser') : undefined}
              handleImport={hasPermission('USER_IMPORT') ? () => openModal('importUser') : undefined}
              handleExport={() =>
                handleExportData({
                  data: dataFiltered,
                  fileName: 'Danh sách người dùng',
                  columns: headLabel.user,
                })
              }
            />
          }
        />
        <PrimaryTemp
          toolbar={
            <UserTableToolbar
              numSelected={table.selected.length}
              filterName={filterName}
              onFilterName={(e) => {
                setFilterName(e.target.value);
                table.onResetPage();
              }}
              delUser={hasPermission('USER_DELETE') ? handleRemove : undefined}
            />
          }
          head={
            <UserTableHead
              order={table.order}
              orderBy={table.orderBy}
              rowCount={dataFiltered.length}
              numSelected={table.selected.length}
              onSort={table.onSort}
              onSelectAllRows={(checked) =>
                table.onSelectAllRows(
                  checked,
                  dataFiltered.map((u) => String(u.userId))
                )
              }
              headLabel={headLabel.user}
            />
          }
          // Phân trang theo khối (không theo user) để nhóm không bị cắt ngang
          pagination={{
            page: table.page,
            count: fullTree.length,
            rowsPerPage: table.rowsPerPage,
            onPageChange: table.onChangePage,
            onRowsPerPageChange: table.onChangeRowsPerPage,
          }}
        >
          {tree.map((khoi) => (
            <KhoiGroup
              key={khoi.maKhoi}
              khoi={khoi}
              renderUser={(row, indent) => (
                <UserTableRow
                  key={`${khoi.maKhoi}-${row.userId}`}
                  row={row}
                  indent={indent}
                  selected={table.selected.includes(String(row.userId))}
                  onSelectRow={() => table.onSelectRow(String(row.userId))}
                  onEditUser={hasPermission('USER_EDIT') ? () => openModal('editUser', row) : undefined}
                  onChangPass={hasPermission('USER_EDIT') ? () => openModal('changePassUser', row) : undefined}
                  phanQuyenUser={hasPermission('PHAN_QUYEN_EDIT') ? () => openModal('phanQuyenUser', row) : undefined}
                />
              )}
            />
          ))}

          {notFound && <TableNoData searchQuery={filterName} />}
        </PrimaryTemp>

        <ModalManager
          open={!!open}
          handleClose={closeModal}
          maxWidth={open === 'phanQuyenUser' ? 'xl' : undefined}
        >
          {open === 'createUser' && <CreateUser handleClose={closeModal} />}

          {open === 'editUser' && data && (
            <EditUser
              rowSelect={data}
              handleClose={closeModal}
              onPhanQuyen={hasPermission('PHAN_QUYEN_EDIT') ? (row) => openModal('phanQuyenUser', row) : undefined}
            />
          )}

          {open === 'changePassUser' && data && <ChangePass data={data} handleClose={closeModal} />}

          {open === 'phanQuyenUser' && data && (
            <EditUserPermission rowSelect={data} handleClose={closeModal} />
          )}
        </ModalManager>
      </DashboardContent>

      <LoadingBackdrop open={isLoading} message="Đang tải, vui lòng chờ..." />
    </>
  );
}
