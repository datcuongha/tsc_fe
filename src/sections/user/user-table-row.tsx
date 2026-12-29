import { useState, useCallback } from 'react';

import Popover from '@mui/material/Popover';
import TableRow from '@mui/material/TableRow';
import Checkbox from '@mui/material/Checkbox';
import MenuList from '@mui/material/MenuList';
import TableCell from '@mui/material/TableCell';
import IconButton from '@mui/material/IconButton';
import HighlightOffIcon from '@mui/icons-material/HighlightOff';
import MenuItem, { menuItemClasses } from '@mui/material/MenuItem';

import { Iconify } from 'src/components/iconify';

// ----------------------------------------------------------------------

export type BoPhanProps = {
  id: number;
  maBp: string;
  name: string;
};

// Mỗi phần tử: một khối và các bộ phận của user thuộc khối đó
export type KhoiBoPhanProps = {
  maKhoi: string;
  tenKhoi: string;
  boPhan: BoPhanProps[];
};

export type UserProps = {
  userId: number;
  userName: string;
  pass: string;
  confirmPass: string;
  email: string;
  brithday?: string;
  phone?: string;
  fullName: string;
  address?: string;
  status: boolean;
  boPhanId?: number | null;
  khoiBoPhan?: KhoiBoPhanProps[];
};

type UserTableRowProps = {
  row: UserProps;
  selected: boolean;
  onSelectRow: () => void;
  onEditUser?: () => void;
  onChangPass?: () => void;
  phanQuyenUser?: () => void;
  // Thụt lề (px) khi nằm trong nhóm Khối > Bộ phận
  indent?: number;
};

export function UserTableRow({
  row,
  selected,
  onSelectRow,
  onEditUser,
  onChangPass,
  phanQuyenUser,
  indent = 0,
}: UserTableRowProps) {
  const [openPopover, setOpenPopover] = useState<HTMLButtonElement | null>(null);

  const handleOpenPopover = useCallback((event: React.MouseEvent<HTMLButtonElement>) => {
    setOpenPopover(event.currentTarget);
  }, []);

  const handleClosePopover = useCallback(() => {
    setOpenPopover(null);
  }, []);

  return (
    <>
      <TableRow hover tabIndex={-1} role="checkbox" selected={selected}>
        <TableCell padding="checkbox">
          <Checkbox disableRipple checked={selected} onChange={onSelectRow} />
        </TableCell>

        {/* Giữ cột này để thẳng hàng với tiêu đề bảng */}
        <TableCell width={10} />

        <TableCell sx={{ pl: indent }}>{row.userName}</TableCell>
        <TableCell>{row.fullName}</TableCell>
        <TableCell>{row.phone}</TableCell>
        <TableCell>{row.email}</TableCell>

        <TableCell sx={{ paddingLeft: '36px' }}>
          {row.status ? (
            <Iconify width={22} icon="solar:check-circle-bold" sx={{ color: 'success.main' }} />
          ) : (
            <HighlightOffIcon sx={{ width: 22, color: 'error.main' }} />
          )}
        </TableCell>

        <TableCell align="right">
          {(onEditUser || phanQuyenUser || onChangPass) && (
            <IconButton onClick={handleOpenPopover}>
              <Iconify icon="eva:more-vertical-fill" />
            </IconButton>
          )}
        </TableCell>
      </TableRow>

      <Popover
        open={!!openPopover}
        anchorEl={openPopover}
        onClose={handleClosePopover}
        anchorOrigin={{ vertical: 'top', horizontal: 'left' }}
        transformOrigin={{ vertical: 'top', horizontal: 'right' }}
      >
        <MenuList
          disablePadding
          sx={{
            p: 0.5,
            gap: 0.5,
            width: 140,
            display: 'flex',
            flexDirection: 'column',
            [`& .${menuItemClasses.root}`]: {
              px: 1,
              gap: 2,
              borderRadius: 0.75,
              [`&.${menuItemClasses.selected}`]: { bgcolor: 'action.selected' },
            },
          }}
        >
          {onEditUser && (
            <MenuItem
              onClick={() => {
                handleClosePopover();
                onEditUser();
              }}
            >
              <Iconify icon="solar:pen-bold" />
              Cập nhật
            </MenuItem>
          )}

          {phanQuyenUser && (
            <MenuItem
              onClick={() => {
                handleClosePopover();
                phanQuyenUser();
              }}
            >
              <Iconify icon="custom:user-permission" />
              Phân quyền
            </MenuItem>
          )}

          {onChangPass && (
            <MenuItem
              onClick={() => {
                handleClosePopover();
                onChangPass();
              }}
            >
              <Iconify icon="custom:change-pass" />
              Đổi mật khẩu
            </MenuItem>
          )}
        </MenuList>
      </Popover>
    </>
  );
}
