import 'src/global.css';

import { useEffect } from 'react';
import { vi } from 'date-fns/locale';
import { useQueryClient } from '@tanstack/react-query';

import { AdapterDateFns } from '@mui/x-date-pickers/AdapterDateFns';
import { LocalizationProvider } from '@mui/x-date-pickers/LocalizationProvider';

import { usePathname } from 'src/routes/hooks';

import { ThemeProvider } from 'src/theme/theme-provider';

import { socket } from './utils/socket';
import { showAlert } from './components/alert';
import { useAuth } from './context/authContext';
import { themThongBao } from './utils/thong-bao';

// ----------------------------------------------------------------------

type AppProps = {
  children: React.ReactNode;
};

export default function App({ children }: AppProps) {
  const queryClient = useQueryClient();
  const { user } = useAuth();
  const userId = user?.data?.userId;

  useScrollToTop();

  useEffect(() => {
    const handleNotify = async (data: any) => {

      // Hiện hộp thông báo ở góc màn hình
      if (data.type === 'NEW_APPROVAL') {
        showAlert({ type: 'info', message: `Phiếu ${data.maPhieu} đang chờ bạn duyệt` });
      }

      if (data.type === 'APPROVED') {
        showAlert({ type: 'success', message: `Phiếu ${data.maPhieu} đã được duyệt` });
      }

      if (data.type === 'REJECT') {
        showAlert({ type: 'warning', message: `Phiếu ${data.maPhieu} bị trả lại` });
      }

      // Lưu vào chuông. Phiếu chờ duyệt thì chuông tự lấy từ API
      if (userId && (data.type === 'APPROVED' || data.type === 'REJECT')) {
        themThongBao(userId, {
          type: data.type,
          phieuId: data.phieuId,
          maPhieu: data.maPhieu,
          lyDo: data.lyDoTraLai,
        });
      }

      switch (data.type) {
        case 'REJECT':
        case 'NEW_APPROVAL':
        case 'APPROVED':
          await queryClient.invalidateQueries({
            queryKey: ['dataDH'],
          });
          break;

        default:
          break;
      }
    };

    socket.on('notify', handleNotify);

    return () => {
      socket.off('notify', handleNotify);
    };
  }, [queryClient, userId]);

  return (
    <LocalizationProvider dateAdapter={AdapterDateFns} adapterLocale={vi}>
      <ThemeProvider>{children}</ThemeProvider>
    </LocalizationProvider>
  );
}

// ----------------------------------------------------------------------

function useScrollToTop() {
  const pathname = usePathname();

  useEffect(() => {
    window.scrollTo(0, 0);
  }, [pathname]);
}
