import { useState } from 'react';

import { Dialog, IconButton } from '@mui/material';

import { Iconify } from '../iconify';

import type { ModalTypeProps } from './type';

// export function ModalManager({
//   open,
//   handleClose,
//   children,
//   maxWidth = 'sm', // 👈 thêm default để không bị lỗi nếu không truyền
// }: ModalTypeProps & { maxWidth?: 'xs' | 'sm' | 'md' | 'lg' | 'xl' }) {
//   return (
//     <Dialog
//       open={open}
//       onClose={(event, reason) => {
//         // Chỉ cho phép đóng bằng cách khác, không cho click backdrop đóng
//         if (reason === 'backdropClick') {
//           return;
//         }

//         handleClose();
//       }}
//       maxWidth={maxWidth}
//       fullWidth
//       disableEnforceFocus
//       disableAutoFocus
//       disableRestoreFocus
//     >
//       {children}
//     </Dialog>
//   );
// }

type ModalManagerProps = ModalTypeProps & {
  maxWidth?: 'xs' | 'sm' | 'md' | 'lg' | 'xl';
  // Hiện nút X ở góc phải trên (mặc định có)
  showCloseButton?: boolean;
};

export function ModalManager({
  open,
  handleClose,
  children,
  maxWidth = 'sm',
  showCloseButton = true,
}: ModalManagerProps) {
  return (
    <Dialog
      open={open}
      onClose={(_event, reason) => {
        // Không cho click ra ngoài để đóng, tránh mất dữ liệu đang nhập
        if (reason === 'backdropClick') {
          return;
        }

        handleClose();
      }}
      maxWidth={maxWidth}
      fullWidth
      scroll="paper"
      disableEnforceFocus
      disableAutoFocus
      disableRestoreFocus
      slotProps={{
        // Nền mờ nhẹ phía sau
        backdrop: {
          sx: {
            backdropFilter: 'blur(4px)',
            bgcolor: 'rgba(15, 23, 42, 0.45)',
          },
        },
        paper: {
          sx: {
            borderRadius: 2,
            boxShadow: '0 24px 64px rgba(15, 23, 42, 0.24)',
            // Để nút X định vị theo khung
            position: 'relative',
            // Nội dung dài thì cuộn bên trong, không tràn khỏi màn hình
            maxHeight: 'calc(100% - 48px)',
            m: { xs: 1.5, sm: 3 },
            width: { xs: 'calc(100% - 24px)', sm: '100%' },
          },
        },
      }}
    >
      {showCloseButton && (
        <IconButton
          aria-label="Đóng"
          onClick={handleClose}
          size="small"
          sx={{
            position: 'absolute',
            top: 12,
            right: 12,
            zIndex: 1,
            color: 'text.secondary',
            '&:hover': { bgcolor: 'action.hover', color: 'text.primary' },
          }}
        >
          <Iconify icon="mingcute:close-line" width={20} />
        </IconButton>
      )}

      {children}
    </Dialog>
  );
}

// ----- OPEN MODAL ----- //

export const useModal = <T = any,>() => {
  const [open, setOpen] = useState<string | null>(null);
  const [data, setData] = useState<T | null>(null);

  const openModal = (name: string, payload?: T) => {
    setOpen(name);
    setData(payload || null);
  };

  const closeModal = () => {
    setOpen(null);
    setData(null);
  };

  return { open, data, openModal, closeModal };
};
