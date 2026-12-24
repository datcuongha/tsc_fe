// import { useState, Fragment, useCallback } from 'react';

// import { Box } from '@mui/material';
// import Popover from '@mui/material/Popover';
// import TableRow from '@mui/material/TableRow';
// import Checkbox from '@mui/material/Checkbox';
// import MenuList from '@mui/material/MenuList';
// import TableCell from '@mui/material/TableCell';
// import IconButton from '@mui/material/IconButton';
// import HighlightOffIcon from '@mui/icons-material/HighlightOff';
// import MenuItem, { menuItemClasses } from '@mui/material/MenuItem';
// import KeyboardArrowUpIcon from '@mui/icons-material/KeyboardArrowUp';
// import KeyboardArrowDownIcon from '@mui/icons-material/KeyboardArrowDown';

// import { Iconify } from 'src/components/iconify';

// // ----------------------------------------------------------------------

// // Một hồ sơ đính kèm của văn bản (mỗi hồ sơ là một dòng riêng)
// export type SoHoaDinhKemProps = {
//   id: number;
//   dinhKemId: number;
//   soVb?: string | null;
//   file?: string | null;
//   dmHoSoDinhKem: {
//     id: number;
//     name: string;
//     status: boolean;
//   };
// };

// export type SoHoaProps = {
//   id: number;
//   dmLoaiVb: {
//     id: number;
//     name: string;
//   };
//   soHoaDinhKem?: SoHoaDinhKemProps[];
//   soVb: string;
//   ngayVb: string;
//   noiDung: string;
//   ngayKy: string;
//   parentId: number | null;

//   boPhan?: {
//     id: number;
//     name: string;
//     status: boolean;
//     createDate: string;
//     modifiedDate: string | null;
//   };
//   boPhanId: number;
//   file: string;

//   children?: SoHoaProps[];
// };

// type SoHoaTableRowProps = {
//   row: SoHoaProps;
//   selected: boolean;
//   onSelectRow: () => void;
//   onEditSoHoa: (row: SoHoaProps) => void;
//   onPrintSoHoa: (row: SoHoaProps) => void;
//   onViewSoHoa: (row: SoHoaProps) => void;
//   onAddSoHoa: (row: SoHoaProps) => void;
//   // Thao tác trên từng hồ sơ đính kèm
//   onUploadDinhKem?: (item: SoHoaDinhKemProps, parent: SoHoaProps) => void;
//   onViewDinhKem?: (item: SoHoaDinhKemProps, parent: SoHoaProps) => void;
// };

// const formatDate = (value?: string | null) =>
//   value ? new Date(value).toLocaleDateString('vi-VN') : '';

// const menuListSx = {
//   p: 0.5,
//   gap: 0.5,
//   width: 140,
//   display: 'flex',
//   flexDirection: 'column',
//   [`& .${menuItemClasses.root}`]: {
//     px: 1,
//     gap: 2,
//     borderRadius: 0.75,
//     [`&.${menuItemClasses.selected}`]: { bgcolor: 'action.selected' },
//   },
// } as const;

// export function SoHoaTableRow({
//   row,
//   selected,
//   onSelectRow,
//   onEditSoHoa,
//   onPrintSoHoa,
//   onViewSoHoa,
//   onUploadDinhKem,
//   onViewDinhKem,
//   onAddSoHoa,
// }: SoHoaTableRowProps) {
//   // Menu của văn bản (dòng cha / dòng con)
//   const [openPopover, setOpenPopover] = useState<HTMLButtonElement | null>(null);
//   const [selectedRow, setSelectedRow] = useState<SoHoaProps | null>(null);

//   // Menu riêng của hồ sơ đính kèm: chỉ có Up file và View
//   const [dinhKemAnchor, setDinhKemAnchor] = useState<HTMLButtonElement | null>(null);
//   const [selectedDinhKem, setSelectedDinhKem] = useState<SoHoaDinhKemProps | null>(null);

//   const [open, setOpen] = useState(true);

//   const handleOpenPopover = (event: React.MouseEvent<HTMLButtonElement>, item: SoHoaProps) => {
//     setSelectedRow(item);
//     setOpenPopover(event.currentTarget);
//   };

//   const handleClosePopover = useCallback(() => {
//     setOpenPopover(null);
//   }, []);

//   const handleOpenDinhKemPopover = (
//     event: React.MouseEvent<HTMLButtonElement>,
//     item: SoHoaDinhKemProps
//   ) => {
//     setSelectedDinhKem(item);
//     setDinhKemAnchor(event.currentTarget);
//   };

//   const handleCloseDinhKemPopover = useCallback(() => {
//     setDinhKemAnchor(null);
//   }, []);

//   const hiddenIn = selectedRow?.dmLoaiVb?.id === 3;

//   const dinhKemList = row.soHoaDinhKem ?? [];
//   const hasSubRows = (row.children?.length ?? 0) > 0 || dinhKemList.length > 0;

//   return (
//     <>
//       <Fragment>
//         <TableRow hover tabIndex={-1} role="checkbox" selected={selected}>
//           <TableCell padding="checkbox">
//             <Checkbox disableRipple checked={selected} onChange={onSelectRow} />
//           </TableCell>

//           <TableCell width={10}>
//             {hasSubRows && (
//               <IconButton size="small" onClick={() => setOpen(!open)}>
//                 {open ? <KeyboardArrowUpIcon /> : <KeyboardArrowDownIcon />}
//               </IconButton>
//             )}
//           </TableCell>

//           <TableCell>{row.dmLoaiVb?.name}</TableCell>
//           <TableCell>{row.soVb}</TableCell>
//           {/* Hồ sơ đính kèm hiển thị thành các dòng riêng bên dưới */}
//           <TableCell />
//           <TableCell>{formatDate(row.ngayVb)}</TableCell>
//           <TableCell>{row.noiDung}</TableCell>
//           <TableCell>{row.boPhan?.name}</TableCell>
//           <TableCell>{formatDate(row.ngayKy)}</TableCell>

//           <TableCell sx={{ paddingLeft: '36px' }}>
//             {row.file ? (
//               <Iconify width={22} icon="solar:check-circle-bold" sx={{ color: 'success.main' }} />
//             ) : (
//               <HighlightOffIcon sx={{ color: 'error.main' }} />
//             )}
//           </TableCell>

//           <TableCell align="right">
//             <IconButton onClick={(e) => handleOpenPopover(e, row)}>
//               <Iconify icon="eva:more-vertical-fill" />
//             </IconButton>
//           </TableCell>
//         </TableRow>

//         {/* Mỗi hồ sơ đính kèm là một dòng riêng, menu chỉ có Up file / View */}
//         {open &&
//           dinhKemList.map((item) => (
//             <TableRow key={`dinhkem-${item.id}`} sx={{ bgcolor: 'action.hover' }}>
//               <TableCell />
//               <TableCell />
//               <TableCell />

//               <TableCell>{item.soVb}</TableCell>

//               <TableCell>
//                 <Box sx={{ pl: 1 }}>↳ {item.dmHoSoDinhKem?.name}</Box>
//               </TableCell>

//               <TableCell />
//               <TableCell />
//               <TableCell />
//               <TableCell />

//               <TableCell sx={{ paddingLeft: '36px' }}>
//                 {item.file ? (
//                   <Iconify
//                     width={22}
//                     icon="solar:check-circle-bold"
//                     sx={{ color: 'success.main' }}
//                   />
//                 ) : (
//                   <HighlightOffIcon sx={{ color: 'error.main' }} />
//                 )}
//               </TableCell>

//               <TableCell align="right">
//                 <IconButton onClick={(e) => handleOpenDinhKemPopover(e, item)}>
//                   <Iconify icon="eva:more-vertical-fill" />
//                 </IconButton>
//               </TableCell>
//             </TableRow>
//           ))}

//         {/* Văn bản con */}
//         {open &&
//           row.children?.map((hd) => (
//             <TableRow key={hd.id}>
//               <TableCell />
//               <TableCell />

//               <TableCell>
//                 <Box sx={{ pl: 1 }}>↳ {hd.dmLoaiVb?.name}</Box>
//               </TableCell>

//               <TableCell>{hd.soVb}</TableCell>

//               {/* Cột Hồ sơ đính kèm */}
//               <TableCell />

//               <TableCell>{formatDate(hd.ngayVb)}</TableCell>

//               <TableCell>{hd.noiDung}</TableCell>

//               <TableCell>{hd.boPhan?.name}</TableCell>

//               <TableCell>{formatDate(hd.ngayKy)}</TableCell>

//               <TableCell />

//               <TableCell align="right">
//                 <IconButton onClick={(e) => handleOpenPopover(e, hd)}>
//                   <Iconify icon="eva:more-vertical-fill" />
//                 </IconButton>
//               </TableCell>
//             </TableRow>
//           ))}
//       </Fragment>

//       {/* Menu của văn bản */}
//       <Popover
//         open={!!openPopover}
//         anchorEl={openPopover}
//         onClose={handleClosePopover}
//         anchorOrigin={{ vertical: 'top', horizontal: 'left' }}
//         transformOrigin={{ vertical: 'top', horizontal: 'right' }}
//       >
//         <MenuList disablePadding sx={menuListSx}>
//           <MenuItem
//             onClick={() => {
//               handleClosePopover();
//               if (selectedRow) {
//                 onAddSoHoa(selectedRow);
//               }
//             }}
//           >
//             <Iconify icon="basil:add-solid" />
//             Thêm
//           </MenuItem>

//           <MenuItem
//             onClick={() => {
//               handleClosePopover();

//               if (selectedRow) {
//                 onEditSoHoa(selectedRow);
//               }
//             }}
//           >
//             <Iconify icon="solar:pen-bold" />
//             Cập nhật
//           </MenuItem>

//           {hiddenIn && (
//             <MenuItem
//               onClick={() => {
//                 handleClosePopover();

//                 if (selectedRow) {
//                   onPrintSoHoa(selectedRow);
//                 }
//               }}
//             >
//               <Iconify icon="solar:print-bold" />
//               In
//             </MenuItem>
//           )}

//           <MenuItem
//             onClick={() => {
//               handleClosePopover();

//               if (selectedRow) {
//                 onViewSoHoa(selectedRow);
//               }
//             }}
//           >
//             <Iconify icon="solar:eye-bold" />
//             View
//           </MenuItem>
//         </MenuList>
//       </Popover>

//       {/* Menu của hồ sơ đính kèm: chỉ Up file và View */}
//       <Popover
//         open={!!dinhKemAnchor}
//         anchorEl={dinhKemAnchor}
//         onClose={handleCloseDinhKemPopover}
//         anchorOrigin={{ vertical: 'top', horizontal: 'left' }}
//         transformOrigin={{ vertical: 'top', horizontal: 'right' }}
//       >
//         <MenuList disablePadding sx={menuListSx}>
//           <MenuItem
//             onClick={() => {
//               handleCloseDinhKemPopover();

//               if (selectedDinhKem) {
//                 onUploadDinhKem?.(selectedDinhKem, row);
//               }
//             }}
//           >
//             <Iconify icon="custom:admin-role-permission" />
//             Up file
//           </MenuItem>

//           {/* Chỉ hiện View khi hồ sơ này đã có file */}
//           {selectedDinhKem?.file && (
//             <MenuItem
//               onClick={() => {
//                 handleCloseDinhKemPopover();

//                 if (selectedDinhKem) {
//                   onViewDinhKem?.(selectedDinhKem, row);
//                 }
//               }}
//             >
//               <Iconify icon="solar:eye-bold" />
//               View
//             </MenuItem>
//           )}
//         </MenuList>
//       </Popover>
//     </>
//   );
// }
import { useState, Fragment, useCallback } from 'react';

import { Box } from '@mui/material';
import Popover from '@mui/material/Popover';
import TableRow from '@mui/material/TableRow';
import Checkbox from '@mui/material/Checkbox';
import MenuList from '@mui/material/MenuList';
import TableCell from '@mui/material/TableCell';
import IconButton from '@mui/material/IconButton';
import HighlightOffIcon from '@mui/icons-material/HighlightOff';
import MenuItem, { menuItemClasses } from '@mui/material/MenuItem';
import KeyboardArrowUpIcon from '@mui/icons-material/KeyboardArrowUp';
import KeyboardArrowDownIcon from '@mui/icons-material/KeyboardArrowDown';

import { Iconify } from 'src/components/iconify';

// ----------------------------------------------------------------------

// Một hồ sơ đính kèm của văn bản (mỗi hồ sơ là một dòng riêng)
export type SoHoaDinhKemProps = {
  id: number;
  dinhKemId: number;
  soVb?: string | null;
  file?: string | null;
  createDate?: string | null;
  coMaBaoMat?: boolean;
  dmHoSoDinhKem: {
    id: number;
    name: string;
    status: boolean;
  };
};

export type SoHoaProps = {
  id: number;
  dmLoaiVb: {
    id: number;
    name: string;
  };
  soHoaDinhKem?: SoHoaDinhKemProps[];
  soVb: string;
  ngayVb: string;
  noiDung: string;
  ngayKy: string;
  parentId: number | null;
  createDate?: string | null;

  boPhan?: {
    id: number;
    name: string;
    status: boolean;
    createDate: string;
    modifiedDate: string | null;
  };
  boPhanId: number;
  file: string;
  coMaBaoMat?: boolean;

  // Văn bản cha (BE trả kèm khi là văn bản con) để hiện số VB cha
  parent?: {
    id: number;
    soVb: string | null;
    ngayVb?: string | null;
    dmLoaiVb?: { id: number; name: string };
  } | null;

  children?: SoHoaProps[];
};

type SoHoaTableRowProps = {
  row: SoHoaProps;
  selected: boolean;
  onSelectRow: () => void;
  onEditSoHoa: (row: SoHoaProps) => void;
  onPrintSoHoa: (row: SoHoaProps) => void;
  onViewSoHoa: (row: SoHoaProps) => void;
  onAddSoHoa: (row: SoHoaProps) => void;
  // Thao tác trên từng hồ sơ đính kèm
  onUploadDinhKem?: (item: SoHoaDinhKemProps, parent: SoHoaProps) => void;
  onViewDinhKem?: (item: SoHoaDinhKemProps, parent: SoHoaProps) => void;
};

// Dùng icon đã đăng ký sẵn trong project (đổi nếu bạn đăng ký icon ổ khoá riêng)
const LOCK_ICON = 'custom:admin-role-permission';

const formatDate = (value?: string | null) =>
  value ? new Date(value).toLocaleDateString('vi-VN') : '';

const menuListSx = {
  p: 0.5,
  gap: 0.5,
  width: 170,
  display: 'flex',
  flexDirection: 'column',
  [`& .${menuItemClasses.root}`]: {
    px: 1,
    gap: 2,
    borderRadius: 0.75,
    [`&.${menuItemClasses.selected}`]: { bgcolor: 'action.selected' },
  },
} as const;

export function SoHoaTableRow({
  row,
  selected,
  onSelectRow,
  onEditSoHoa,
  onPrintSoHoa,
  onViewSoHoa,
  onUploadDinhKem,
  onViewDinhKem,

  onAddSoHoa,
}: SoHoaTableRowProps) {
  // Menu của văn bản (dòng cha / dòng con)
  const [openPopover, setOpenPopover] = useState<HTMLButtonElement | null>(null);
  const [selectedRow, setSelectedRow] = useState<SoHoaProps | null>(null);

  // Menu riêng của hồ sơ đính kèm: chỉ có Up file và View
  const [dinhKemAnchor, setDinhKemAnchor] = useState<HTMLButtonElement | null>(null);
  const [selectedDinhKem, setSelectedDinhKem] = useState<SoHoaDinhKemProps | null>(null);
  // Văn bản chứa hồ sơ đính kèm đang chọn (dòng gốc hoặc văn bản con)
  const [dinhKemOwner, setDinhKemOwner] = useState<SoHoaProps | null>(null);

  const [open, setOpen] = useState(true);

  const handleOpenPopover = (event: React.MouseEvent<HTMLButtonElement>, item: SoHoaProps) => {
    setSelectedRow(item);
    setOpenPopover(event.currentTarget);
  };

  const handleClosePopover = useCallback(() => {
    setOpenPopover(null);
  }, []);

  const handleOpenDinhKemPopover = (
    event: React.MouseEvent<HTMLButtonElement>,
    item: SoHoaDinhKemProps,
    owner: SoHoaProps
  ) => {
    setSelectedDinhKem(item);
    setDinhKemOwner(owner);
    setDinhKemAnchor(event.currentTarget);
  };

  const handleCloseDinhKemPopover = useCallback(() => {
    setDinhKemAnchor(null);
  }, []);

  const hiddenIn = selectedRow?.dmLoaiVb?.id === 3;

  const dinhKemList = row.soHoaDinhKem ?? [];
  const hasSubRows = dinhKemList.length > 0;
  const isChild = Boolean(row.parentId);

  // Một dòng hồ sơ đính kèm của văn bản `owner` (dòng gốc hoặc văn bản con)
  const renderDinhKemRow = (item: SoHoaDinhKemProps, owner: SoHoaProps, indent = 0) => (
    <TableRow key={`dinhkem-${item.id}`} sx={{ bgcolor: 'action.hover' }}>
      <TableCell />
      <TableCell />
      <TableCell />

      <TableCell>{item.soVb}</TableCell>

      <TableCell>
        <Box sx={{ pl: 1 + indent * 2 }}>↳ {item.dmHoSoDinhKem?.name}</Box>
      </TableCell>

      <TableCell />
      <TableCell />
      <TableCell />
      <TableCell />

      <TableCell sx={{ paddingLeft: '36px' }}>
        {item.file ? (
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
            <Iconify width={22} icon="solar:check-circle-bold" sx={{ color: 'success.main' }} />
            {item.coMaBaoMat && (
              <Iconify width={18} icon={LOCK_ICON} sx={{ color: 'warning.main' }} />
            )}
          </Box>
        ) : (
          <HighlightOffIcon sx={{ color: 'error.main' }} />
        )}
      </TableCell>

      <TableCell align="right">
        <IconButton onClick={(e) => handleOpenDinhKemPopover(e, item, owner)}>
          <Iconify icon="eva:more-vertical-fill" />
        </IconButton>
      </TableCell>
    </TableRow>
  );

  return (
    <>
      <Fragment>
        <TableRow hover tabIndex={-1} role="checkbox" selected={selected}>
          <TableCell padding="checkbox">
            <Checkbox disableRipple checked={selected} onChange={onSelectRow} />
          </TableCell>

          <TableCell width={10}>
            {hasSubRows && (
              <IconButton size="small" onClick={() => setOpen(!open)}>
                {open ? <KeyboardArrowUpIcon /> : <KeyboardArrowDownIcon />}
              </IconButton>
            )}
          </TableCell>

          <TableCell>
            {isChild ? (
              <Box sx={{ pl: 1 }}>
                ↳ {row.dmLoaiVb?.name}
                {/* Cho biết văn bản con này thuộc văn bản nào */}
                {row.parent && (
                  <Box
                    component="div"
                    sx={{ pl: 2, typography: 'caption', color: 'text.secondary' }}
                  >
                    Thuộc: {[row.parent.dmLoaiVb?.name, row.parent.soVb].filter(Boolean).join(' ')}
                  </Box>
                )}
              </Box>
            ) : (
              row.dmLoaiVb?.name
            )}
          </TableCell>
          {/* Văn bản con: không có số VB riêng thì hiện số VB của cha */}
          <TableCell>{row.soVb || row.parent?.soVb}</TableCell>
          {/* Hồ sơ đính kèm hiển thị thành các dòng riêng bên dưới */}
          <TableCell />
          <TableCell>{formatDate(row.ngayVb)}</TableCell>
          <TableCell>{row.noiDung}</TableCell>
          <TableCell>{row.boPhan?.name}</TableCell>
          <TableCell>{formatDate(row.ngayKy)}</TableCell>

          <TableCell sx={{ paddingLeft: '36px' }}>
            {row.file ? (
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
                <Iconify width={22} icon="solar:check-circle-bold" sx={{ color: 'success.main' }} />
                {row.coMaBaoMat && (
                  <Iconify width={18} icon={LOCK_ICON} sx={{ color: 'warning.main' }} />
                )}
              </Box>
            ) : (
              <HighlightOffIcon sx={{ color: 'error.main' }} />
            )}
          </TableCell>

          <TableCell align="right">
            <IconButton onClick={(e) => handleOpenPopover(e, row)}>
              <Iconify icon="eva:more-vertical-fill" />
            </IconButton>
          </TableCell>
        </TableRow>

        {/* Hồ sơ đính kèm của văn bản này, nằm ngay dưới dòng */}
        {open && dinhKemList.map((dk) => renderDinhKemRow(dk, row))}
      </Fragment>

      {/* Menu của văn bản */}
      <Popover
        open={!!openPopover}
        anchorEl={openPopover}
        onClose={handleClosePopover}
        anchorOrigin={{ vertical: 'top', horizontal: 'left' }}
        transformOrigin={{ vertical: 'top', horizontal: 'right' }}
      >
        <MenuList disablePadding sx={menuListSx}>
          {/* Văn bản con (có parentId) thì không có nút Thêm */}
          {!selectedRow?.parentId && (
            <MenuItem
              onClick={() => {
                handleClosePopover();
                if (selectedRow) {
                  onAddSoHoa(selectedRow);
                }
              }}
            >
              <Iconify icon="basil:add-solid" />
              Thêm
            </MenuItem>
          )}

          <MenuItem
            onClick={() => {
              handleClosePopover();

              if (selectedRow) {
                onEditSoHoa(selectedRow);
              }
            }}
          >
            <Iconify icon="solar:pen-bold" />
            Cập nhật
          </MenuItem>

          {hiddenIn && (
            <MenuItem
              onClick={() => {
                handleClosePopover();

                if (selectedRow) {
                  onPrintSoHoa(selectedRow);
                }
              }}
            >
              <Iconify icon="solar:print-bold" />
              In
            </MenuItem>
          )}

          <MenuItem
            onClick={() => {
              handleClosePopover();

              if (selectedRow) {
                onViewSoHoa(selectedRow);
              }
            }}
          >
            <Iconify icon={selectedRow?.file ? 'solar:eye-bold' : 'solar:share-bold'} />
            {selectedRow?.file ? 'View' : 'Up file'}
          </MenuItem>
        </MenuList>
      </Popover>

      {/* Menu của hồ sơ đính kèm: chỉ Up file và View */}
      <Popover
        open={!!dinhKemAnchor}
        anchorEl={dinhKemAnchor}
        onClose={handleCloseDinhKemPopover}
        anchorOrigin={{ vertical: 'top', horizontal: 'left' }}
        transformOrigin={{ vertical: 'top', horizontal: 'right' }}
      >
        <MenuList disablePadding sx={menuListSx}>
          <MenuItem
            onClick={() => {
              handleCloseDinhKemPopover();

              if (selectedDinhKem) {
                onViewDinhKem?.(selectedDinhKem, dinhKemOwner ?? row);
              }
            }}
          >
            <Iconify icon={selectedDinhKem?.file ? 'solar:eye-bold' : 'solar:share-bold'} />
            {selectedDinhKem?.file ? 'View' : 'Up file'}{' '}
          </MenuItem>

          {/* Chỉ hiện View và Bảo mật khi hồ sơ này đã có file */}
          {/* {selectedDinhKem?.file && (
            <MenuItem
              onClick={() => {
                handleCloseDinhKemPopover();

                if (selectedDinhKem) {
                  onViewDinhKem?.(selectedDinhKem, dinhKemOwner ?? row);
                }
              }}
            >
              <Iconify icon={selectedDinhKem?.file ? 'solar:eye-bold' : 'solar:share-bold'} />
              {selectedDinhKem?.file ? 'View' : 'Up file'}
            </MenuItem>
          )} */}
        </MenuList>
      </Popover>
    </>
  );
}
