// import type { ReactNode } from 'react';
// import type { RouteObject } from 'react-router-dom';

// import { lazy, Suspense } from 'react';
// import { Outlet } from 'react-router-dom';
// import { varAlpha } from 'minimal-shared/utils';

// import Box from '@mui/material/Box';
// import LinearProgress, { linearProgressClasses } from '@mui/material/LinearProgress';

// import { AuthLayout } from 'src/layouts/auth';
// import { DashboardLayout } from 'src/layouts/dashboard';

// import { AuthGuard } from './authGuard';

// // ----------------------------------------------------------------------
// // Pages
// // ----------------------------------------------------------------------

// export const DashboardPage = lazy(() => import('src/pages/dashboard'));

// export const SignInPage = lazy(() => import('src/pages/sign-in'));

// export const Profile = lazy(() => import('src/pages/profile'));

// export const UserPage = lazy(() => import('src/pages/user'));

// export const RolePage = lazy(() => import('src/pages/role'));

// export const BpPage = lazy(() => import('src/pages/boPhan'));

// export const InvoiceItPage = lazy(() => import('src/pages/invoice-it'));

// export const HistoryPage = lazy(() => import('src/pages/histoty'));

// export const PhanQuyenPage = lazy(() => import('src/pages/phanQuyen'));

// export const DashboardAdmin = lazy(() => import('src/pages/dashboard-admin'));

// export const ReportViev = lazy(() => import('src/pages/report-view'));

// export const Page404 = lazy(() => import('src/pages/page-not-found'));

// export const SoHoaPage = lazy(() => import('src/pages/soHoa'));

// export const Dmmp = lazy(() => import('src/pages/dmMaPhi'));

// export const Dmhh = lazy(() => import('src/pages/dmhh'));

// export const Dmncc = lazy(() => import('src/pages/dmncc'));

// export const DmLoaiVB = lazy(() => import('src/pages/dmLoaiVB'));

// export const DatHangPage = lazy(() => import('src/pages/datHang'));

// export const InDatHangPage = lazy(() => import('src/pages/donDatHang'));

// export const PheDuyetPage = lazy(() => import('src/pages/pheDuyet'));

// export const PheDuyetDetailPage = lazy(() => import('src/pages/pheDuyetDetail'));

// // ----------------------------------------------------------------------
// // Loading
// // ----------------------------------------------------------------------

// const renderFallback = () => (
//   <Box
//     sx={{
//       display: 'flex',
//       flex: '1 1 auto',
//       alignItems: 'center',
//       justifyContent: 'center',
//     }}
//   >
//     <LinearProgress
//       sx={{
//         width: 1,
//         maxWidth: 320,

//         bgcolor: (theme) => varAlpha(theme.vars.palette.text.primaryChannel, 0.16),

//         [`& .${linearProgressClasses.bar}`]: {
//           bgcolor: 'text.primary',
//         },
//       }}
//     />
//   </Box>
// );

// // ----------------------------------------------------------------------
// // Permission wrapper
// // ----------------------------------------------------------------------

// const protectedPage = (permission: string, element: ReactNode) => (
//   <AuthGuard permissions={[permission]}>{element}</AuthGuard>
// );

// // ----------------------------------------------------------------------
// // Routes
// // ----------------------------------------------------------------------

// export const getRoutesSection = (reportMenus: any[]): RouteObject[] => [
//   {
//     element: (
//       <AuthGuard>
//         <DashboardLayout>
//           <Suspense fallback={renderFallback()}>
//             <Outlet />
//           </Suspense>
//         </DashboardLayout>
//       </AuthGuard>
//     ),

//     children: [
//       {
//         index: true,
//         element: <DashboardPage />,
//       },

//       // Báo cáo động
//       ...reportMenus
//         .filter((item: any) => item.status)
//         .map((item: any) => ({
//           path: String(item.location ?? '')
//             .replace(/^\/+/, '')
//             .trim(),

//           element: protectedPage(item.permissionCode ?? 'REPORT_BI_VIEW', <ReportViev />),
//         })),

//       {
//         path: 'danh-muc-hang-hoa',

//         element: protectedPage('DMHH_VIEW', <Dmhh />),
//       },

//       {
//         path: 'danh-muc-ncc',

//         element: protectedPage('DMNCC_VIEW', <Dmncc />),
//       },

//       {
//         path: 'danh-muc-ma-phi',

//         element: protectedPage('DMMP_VIEW', <Dmmp />),
//       },

//       {
//         path: 'danh-muc-loai-vb',

//         element: protectedPage('DMLOAIVB_VIEW', <DmLoaiVB />),
//       },
//       {
//         path: 'dat-hang',

//         element: protectedPage('DAT_HANG_PIVOT', <DatHangPage />),
//       },

//       {
//         path: 'in-dat-hang',

//         element: protectedPage('IN_DAT_HANG_VIEW', <InDatHangPage />),
//       },

//       {
//         path: 'phe-duyet/:id',

//         element: protectedPage('PHE_DUYET_DAT_HANG', <PheDuyetPage />),
//       },

//       {
//         path: 'phe-duyet-detail/:id',

//         element: protectedPage('PHE_DUYET_DAT_HANG', <PheDuyetDetailPage />),
//       },

//       {
//         path: 'so-hoa',

//         element: protectedPage('SO_HOA_VIEW', <SoHoaPage />),
//       },

//       {
//         path: 'invoice-it',

//         element: protectedPage('INVOICE_VIEW', <InvoiceItPage />),
//       },

//       {
//         path: 'user',

//         element: protectedPage('USER_VIEW', <UserPage />),
//       },

//       {
//         path: 'role',

//         element: protectedPage('ROLE_VIEW', <RolePage />),
//       },

//       {
//         path: 'dashboard-admin',

//         element: protectedPage('REPORT_BI_VIEW', <DashboardAdmin />),
//       },

//       {
//         path: 'history',

//         element: protectedPage('HISTORY_VIEW', <HistoryPage />),
//       },

//       {
//         path: 'bo-phan',

//         element: protectedPage('BO_PHAN_VIEW', <BpPage />),
//       },

//       {
//         path: 'phan-quyen',

//         element: protectedPage('PHAN_QUYEN_VIEW', <PhanQuyenPage />),
//       },

//       {
//         path: 'profile',
//         element: <Profile />,
//       },

//       // Đặt cuối vì đây là route động
//       {
//         path: ':report',

//         element: protectedPage('REPORT_VIEW', <ReportViev />),
//       },
//     ],
//   },

//   {
//     path: 'sign-in',

//     element: (
//       <AuthLayout>
//         <SignInPage />
//       </AuthLayout>
//     ),
//   },

//   {
//     path: '*',
//     element: <Page404 />,
//   },
// ];
import type { ReactNode } from 'react';
import type { RouteObject } from 'react-router-dom';

import { lazy, Suspense } from 'react';
import { Outlet } from 'react-router-dom';
import { varAlpha } from 'minimal-shared/utils';

import Box from '@mui/material/Box';
import LinearProgress, { linearProgressClasses } from '@mui/material/LinearProgress';

import { AuthLayout } from 'src/layouts/auth';
import { DashboardLayout } from 'src/layouts/dashboard';

import { AuthGuard, getUserPermissions } from './authGuard';
import { getReportAccessPermission } from './reportPermission';

// ----------------------------------------------------------------------
// Pages
// ----------------------------------------------------------------------

export const DashboardPage = lazy(() => import('src/pages/dashboard'));

export const SignInPage = lazy(() => import('src/pages/sign-in'));

export const Profile = lazy(() => import('src/pages/profile'));

export const UserPage = lazy(() => import('src/pages/user'));

export const RolePage = lazy(() => import('src/pages/role'));

export const BpPage = lazy(() => import('src/pages/boPhan'));

export const InvoiceItPage = lazy(() => import('src/pages/invoice-it'));

export const HistoryPage = lazy(() => import('src/pages/histoty'));

export const PhanQuyenPage = lazy(() => import('src/pages/phanQuyen'));

export const DashboardAdmin = lazy(() => import('src/pages/dashboard-admin'));

export const ReportViev = lazy(() => import('src/pages/report-view'));

export const Page404 = lazy(() => import('src/pages/page-not-found'));

export const SoHoaPage = lazy(() => import('src/pages/soHoa'));

export const Dmmp = lazy(() => import('src/pages/dmMaPhi'));

export const Dmhh = lazy(() => import('src/pages/dmhh'));

export const Dmncc = lazy(() => import('src/pages/dmncc'));

export const DmLoaiVB = lazy(() => import('src/pages/dmLoaiVB'));

export const DatHangPage = lazy(() => import('src/pages/datHang'));

export const InDatHangPage = lazy(() => import('src/pages/donDatHang'));

export const PheDuyetPage = lazy(() => import('src/pages/pheDuyet'));

export const PheDuyetDetailPage = lazy(() => import('src/pages/pheDuyetDetail'));

// ----------------------------------------------------------------------
// Loading
// ----------------------------------------------------------------------

const renderFallback = () => (
  <Box
    sx={{
      display: 'flex',
      flex: '1 1 auto',
      alignItems: 'center',
      justifyContent: 'center',
    }}
  >
    <LinearProgress
      sx={{
        width: 1,
        maxWidth: 320,

        bgcolor: (theme) => varAlpha(theme.vars.palette.text.primaryChannel, 0.16),

        [`& .${linearProgressClasses.bar}`]: {
          bgcolor: 'text.primary',
        },
      }}
    />
  </Box>
);

// ----------------------------------------------------------------------
// Permission wrapper
// ----------------------------------------------------------------------

const protectedPage = (permission: string, element: ReactNode) => (
  <AuthGuard permissions={[permission]}>{element}</AuthGuard>
);

// ----------------------------------------------------------------------
// Routes
// ----------------------------------------------------------------------

export const getRoutesSection = (reportMenus: any[]): RouteObject[] => {
  const permissions = getUserPermissions();

  return [
    {
      element: (
        <AuthGuard>
          <DashboardLayout>
            <Suspense fallback={renderFallback()}>
              <Outlet />
            </Suspense>
          </DashboardLayout>
        </AuthGuard>
      ),

      children: [
        {
          index: true,
          element: <DashboardPage />,
        },

        // Báo cáo động
        ...reportMenus
          .filter((item: any) => item.status)
          .map((item: any) => ({
            path: String(item.location ?? '')
              .replace(/^\/+/, '')
              .trim(),

            element: protectedPage(getReportAccessPermission(item, permissions), <ReportViev />),
          })),

        {
          path: 'danh-muc-hang-hoa',

          element: protectedPage('DMHH_VIEW', <Dmhh />),
        },

        {
          path: 'danh-muc-ncc',

          element: protectedPage('DMNCC_VIEW', <Dmncc />),
        },

        {
          path: 'danh-muc-ma-phi',

          element: protectedPage('DMMP_VIEW', <Dmmp />),
        },

        {
          path: 'danh-muc-loai-vb',

          element: protectedPage('DMLOAIVB_VIEW', <DmLoaiVB />),
        },
        {
          path: 'dat-hang',

          element: protectedPage('DAT_HANG_PIVOT', <DatHangPage />),
        },

        {
          path: 'in-dat-hang',

          element: protectedPage('IN_DAT_HANG_VIEW', <InDatHangPage />),
        },

        {
          path: 'phe-duyet/:id',

          element: protectedPage('PHE_DUYET_DAT_HANG', <PheDuyetPage />),
        },

        {
          path: 'phe-duyet-detail/:id',

          element: protectedPage('PHE_DUYET_DAT_HANG', <PheDuyetDetailPage />),
        },

        {
          path: 'so-hoa',

          element: protectedPage('SO_HOA_VIEW', <SoHoaPage />),
        },

        {
          path: 'invoice-it',

          element: protectedPage('INVOICE_VIEW', <InvoiceItPage />),
        },

        {
          path: 'user',

          element: protectedPage('USER_VIEW', <UserPage />),
        },

        {
          path: 'role',

          element: protectedPage('ROLE_VIEW', <RolePage />),
        },

        {
          path: 'dashboard-admin',

          element: protectedPage('REPORT_VIEW', <DashboardAdmin />),
        },

        {
          path: 'history',

          element: protectedPage('HISTORY_VIEW', <HistoryPage />),
        },

        {
          path: 'bo-phan',

          element: protectedPage('BO_PHAN_VIEW', <BpPage />),
        },

        {
          path: 'phan-quyen',

          element: protectedPage('PHAN_QUYEN_VIEW', <PhanQuyenPage />),
        },

        {
          path: 'profile',
          element: <Profile />,
        },

        // Đặt cuối vì đây là route động
        {
          path: ':report',

          element: protectedPage('REPORT_VIEW', <ReportViev />),
        },
      ],
    },

    {
      path: 'sign-in',

      element: (
        <AuthLayout>
          <SignInPage />
        </AuthLayout>
      ),
    },

    {
      path: '*',
      element: <Page404 />,
    },
  ];
};
