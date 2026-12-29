import 'slick-carousel/slick/slick.css';
import 'slick-carousel/slick/slick-theme.css';

import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { Outlet, RouterProvider, createBrowserRouter } from 'react-router-dom';

import App from './app';
import { ErrorBoundary } from './routes/components';
import { getRoutesSection } from './routes/sections';
import { AuthProvider } from './context/authContext';

// ----------------------------------------------------------------------

const queryClient = new QueryClient();

const router = createBrowserRouter([
  {
    element: (
      <AuthProvider>
        <App>
          <Outlet />
        </App>
      </AuthProvider>
    ),
    errorElement: <ErrorBoundary />,
    children: getRoutesSection(),
  },
]);

// ----------------------------------------------------------------------

const root = createRoot(document.getElementById('root')!);

root.render(
  <StrictMode>
    <QueryClientProvider client={queryClient}>
      <RouterProvider router={router} />
    </QueryClientProvider>
  </StrictMode>
);
