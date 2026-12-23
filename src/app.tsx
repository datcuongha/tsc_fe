import 'src/global.css';

import { useEffect } from 'react';
import { vi } from 'date-fns/locale';
import { useQueryClient } from '@tanstack/react-query';

import { AdapterDateFns } from '@mui/x-date-pickers/AdapterDateFns';
import { LocalizationProvider } from '@mui/x-date-pickers/LocalizationProvider';

import { usePathname } from 'src/routes/hooks';

import { ThemeProvider } from 'src/theme/theme-provider';

import { socket } from './utils/socket';

// ----------------------------------------------------------------------

type AppProps = {
  children: React.ReactNode;
};

export default function App({ children }: AppProps) {
  const queryClient = useQueryClient();

  useScrollToTop();

  useEffect(() => {
    const handleNotify = async (data: any) => {
      console.log('Socket notify:', data);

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
  }, [queryClient]);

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
