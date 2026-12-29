import type { IconButtonProps } from '@mui/material/IconButton';

import { useState } from 'react';
import { vi } from 'date-fns/locale';
import { formatDistanceToNow } from 'date-fns';
import { useQuery } from '@tanstack/react-query';

import Box from '@mui/material/Box';
import List from '@mui/material/List';
import Badge from '@mui/material/Badge';
import Divider from '@mui/material/Divider';
import Popover from '@mui/material/Popover';
import Typography from '@mui/material/Typography';
import IconButton from '@mui/material/IconButton';
import ListItemText from '@mui/material/ListItemText';
import ListSubheader from '@mui/material/ListSubheader';
import ListItemButton from '@mui/material/ListItemButton';

import { useRouter } from 'src/routes/hooks';

import { useThongBao, danhDauDaDoc } from 'src/utils/thong-bao';

import { getAllDatHang } from 'src/apis/datHang';
import { useAuth } from 'src/context/authContext';

import { Iconify } from 'src/components/iconify';

// ----------------------------------------------------------------------

export function ThongBaoPopover({ sx, ...other }: IconButtonProps) {
  const router = useRouter();
  const { user } = useAuth();

  const userId: number | undefined = user?.data?.userId;
  const duocDuyet = !!user?.data?.permissions?.includes('PHE_DUYET_DAT_HANG');

  const [anchorEl, setAnchorEl] = useState<HTMLButtonElement | null>(null);

  // Key bắt đầu bằng 'dataDH' nên duyệt xong hoặc có phiếu mới thì tự tải lại
  const { data: choDuyet = [] } = useQuery<any, Error, any[]>({
    queryKey: ['dataDH', 'choToiDuyet', userId],
    queryFn: () => getAllDatHang({ page: 1, limit: 100, trangThai: 'CHO_DUYET' }),
    select: (res) => (res?.content ?? []).filter((item: any) => item.canApprove),
    enabled: !!userId && duocDuyet,
    staleTime: 60 * 1000,
  });

  const thongBao = useThongBao(userId);
  const tong = choDuyet.length + thongBao.filter((item) => !item.daDoc).length;

  const handleClose = () => {
    setAnchorEl(null);
    // Đóng lại thì coi như đã đọc. Phiếu chờ duyệt vẫn được nhắc tới khi duyệt xong
    if (userId && thongBao.some((item) => !item.daDoc)) danhDauDaDoc(userId);
  };

  const handleGo = (path: string) => {
    handleClose();
    router.push(path);
  };

  return (
    <>
      <IconButton
        aria-label="Thông báo"
        onClick={(event) => setAnchorEl(event.currentTarget)}
        sx={{ color: 'white', ...sx }}
        {...other}
      >
        <Badge badgeContent={tong} color="error">
          <Iconify width={22} icon="solar:bell-bing-bold-duotone" />
        </Badge>
      </IconButton>

      <Popover
        open={!!anchorEl}
        anchorEl={anchorEl}
        onClose={handleClose}
        anchorOrigin={{ vertical: 'bottom', horizontal: 'right' }}
        transformOrigin={{ vertical: 'top', horizontal: 'right' }}
        slotProps={{ paper: { sx: { width: 340, maxHeight: 480 } } }}
      >
        <Box sx={{ px: 2, py: 1.5 }}>
          <Typography variant="subtitle1">Thông báo</Typography>
        </Box>

        <Divider sx={{ borderStyle: 'dashed' }} />

        {!choDuyet.length && !thongBao.length && (
          <Typography
            variant="body2"
            sx={{ py: 5, textAlign: 'center', color: 'text.secondary' }}
          >
            Chưa có thông báo nào
          </Typography>
        )}

        {!!choDuyet.length && (
          <List
            disablePadding
            subheader={
              <ListSubheader disableSticky>Chờ bạn duyệt ({choDuyet.length})</ListSubheader>
            }
          >
            {choDuyet.map((item) => (
              <ListItemButton
                key={item.id}
                onClick={() =>
                  handleGo(
                    Number(user?.data?.vaiTroId) === 7
                      ? `/phe-duyet-detail/${item.id}`
                      : `/phe-duyet/${item.id}`
                  )
                }
              >
                <ListItemText
                  primary={`Phiếu ${item.maPhieu}`}
                  secondary={[item.tenNcc, item.tenNguoiGui && `Người gửi: ${item.tenNguoiGui}`]
                    .filter(Boolean)
                    .join(' · ')}
                />
              </ListItemButton>
            ))}
          </List>
        )}

        {!!thongBao.length && (
          <List disablePadding subheader={<ListSubheader disableSticky>Gần đây</ListSubheader>}>
            {thongBao.map((item) => (
              <ListItemButton
                key={item.id}
                selected={!item.daDoc}
                onClick={() => handleGo('/in-dat-hang')}
              >
                <ListItemText
                  primary={
                    item.type === 'APPROVED'
                      ? `Phiếu ${item.maPhieu} đã được duyệt`
                      : `Phiếu ${item.maPhieu} bị trả lại`
                  }
                  secondary={[
                    item.lyDo && `Lý do: ${item.lyDo}`,
                    formatDistanceToNow(item.thoiGian, { locale: vi, addSuffix: true }),
                  ]
                    .filter(Boolean)
                    .join(' · ')}
                />
              </ListItemButton>
            ))}
          </List>
        )}
      </Popover>
    </>
  );
}
