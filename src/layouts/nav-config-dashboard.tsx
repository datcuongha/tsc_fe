// import type { ReactNode } from 'react';

// import { getUserPermissions } from 'src/routes/authGuard';

// import { SvgColor } from 'src/components/svg-color';

// // ----------------------------------------------------------------------

// const icon = (name: string) => <SvgColor src={`/assets/icons/navbar/${name}.svg`} />;

// export type NavItem = {
//   title: string;
//   path: string;
//   icon?: ReactNode;
//   info?: ReactNode;
//   permission?: string;
//   children?: NavItem[];
// };

// // ----------------------------------------------------------------------
// // Menu gốc
// // ----------------------------------------------------------------------

// const createNavData = (reportMenus: any[]): NavItem[] => [
//   {
//     title: 'Trang chủ',
//     path: '/',
//     icon: icon('ic-benthanh'),
//   },

//   {
//     title: 'Báo cáo',
//     path: '#',
//     icon: icon('ic-baocao'),
//     permission: 'REPORT_BI_VIEW',

//     children: [
//       {
//         title: 'Bến Thành Đông',
//         path: '#',

//         children: [
//           {
//             title: 'Bán lẻ',
//             path: '#',

//             children: reportMenus
//               .filter((item: any) => item.status)
//               .map((item: any) => ({
//                 title: item.title,
//                 path: `/${item.location}`,

//                 permission: item.permissionCode ?? 'REPORT_BI_VIEW',
//               })),
//           },
//         ],
//       },
//       { title: 'Dịch vụ', path: '#' },
//       { title: 'Công ty', path: '#' },
//     ],
//   },

//   {
//     title: 'Trung tâm',
//     path: '#',
//     icon: icon('ic-admin'),

//     children: [
//       {
//         title: 'Đặt hàng',
//         path: '/dat-hang',
//         permission: 'DAT_HANG_PIVOT',
//       },

//       {
//         title: 'In đặt hàng',
//         path: '/in-dat-hang',
//         permission: 'IN_DAT_HANG_VIEW',
//       },

//       {
//         title: 'Danh mục hàng hoá',
//         path: '/danh-muc-hang-hoa',
//         permission: 'DMHH_VIEW',
//       },

//       {
//         title: 'Danh mục NCC',
//         path: '/danh-muc-ncc',
//         permission: 'DMNCC_VIEW',
//       },
//     ],
//   },

//   {
//     title: 'Công ty',
//     path: '#',
//     icon: icon('ic-admin'),

//     children: [
//       {
//         title: 'Số hoá',
//         path: '/so-hoa',
//         permission: 'SO_HOA_VIEW',
//       },

//       {
//         title: 'Danh mục mã phí',
//         path: '/danh-muc-ma-phi',
//         permission: 'DMMP_VIEW',
//       },

//       {
//         title: 'Danh mục loại văn bản',
//         path: '/danh-muc-loai-vb',
//         permission: 'DMLOAIVB_VIEW',
//       },
//     ],
//   },

//   {
//     title: 'Hệ thống',
//     path: '#',
//     icon: icon('ic-admin'),

//     children: [
//       {
//         title: 'Invoice IT',
//         path: '/invoice-it',
//         permission: 'INVOICE_VIEW',
//       },

//       {
//         title: 'Quản lý báo cáo',
//         path: '/dashboard-admin',
//         permission: 'REPORT_VIEW',
//       },

//       {
//         title: 'Quản lý người dùng',
//         path: '/user',
//         permission: 'USER_VIEW',
//       },

//       {
//         title: 'Quản lý vai trò',
//         path: '/role',
//         permission: 'ROLE_VIEW',
//       },

//       {
//         title: 'Quản lý bộ phận',
//         path: '/bo-phan',
//         permission: 'BO_PHAN_VIEW',
//       },

//       {
//         title: 'Quản lý phân quyền',
//         path: '/phan-quyen',
//         permission: 'PHAN_QUYEN_VIEW',
//       },

//       {
//         title: 'Lịch sử',
//         path: '/history',
//         permission: 'HISTORY_VIEW',
//       },
//     ],
//   },
// ];

// // ----------------------------------------------------------------------
// // Lọc menu theo quyền lấy từ token
// // ----------------------------------------------------------------------

// export const filterNavByPermission = (items: NavItem[], permissions: string[]): NavItem[] =>
//   items.reduce<NavItem[]>((result, item) => {
//     const allowed = !item.permission || permissions.includes(item.permission);

//     if (!allowed) {
//       return result;
//     }

//     const children = item.children ? filterNavByPermission(item.children, permissions) : undefined;

//     // Nếu menu cha không còn menu con thì ẩn luôn
//     if (item.children && (!children || children.length === 0)) {
//       return result;
//     }

//     result.push({
//       ...item,
//       children,
//     });

//     return result;
//   }, []);

// // ----------------------------------------------------------------------
// // Data menu đã lọc
// // ----------------------------------------------------------------------

// export const getNavData = (reportMenus: any[]): NavItem[] => {
//   const permissions = getUserPermissions();

//   const items = createNavData(reportMenus);

//   return filterNavByPermission(items, permissions);
// };
import type { ReactNode } from 'react';

import { getUserPermissions } from 'src/routes/authGuard';
import { getReportAccessPermission } from 'src/routes/reportPermission';

import { SvgColor } from 'src/components/svg-color';

// ----------------------------------------------------------------------

const icon = (name: string) => <SvgColor src={`/assets/icons/navbar/${name}.svg`} />;

export type NavItem = {
  title: string;
  path: string;
  icon?: ReactNode;
  info?: ReactNode;
  permission?: string;
  children?: NavItem[];
};

// Báo cáo thuộc nhóm nào (cột nhom): BTD | DICH_VU | CONG_TY. Chưa có nhom thì tính là BTD.
const getReportLeaves = (reportMenus: any[], nhom: string, permissions: string[]): NavItem[] =>
  reportMenus
    .filter((item: any) => item.status && (item.nhom || 'BTD') === nhom)
    .map((item: any) => ({
      title: item.title,
      path: `/${item.location}`,
      permission: getReportAccessPermission(item, permissions),
    }));

// ----------------------------------------------------------------------
// Menu gốc
// ----------------------------------------------------------------------

const createNavData = (reportMenus: any[], permissions: string[]): NavItem[] => [
  {
    title: 'Trang chủ',
    path: '/',
    icon: icon('ic-benthanh'),
  },

  {
    title: 'Báo cáo',
    path: '#',
    icon: icon('ic-baocao'),
    // Bỏ permission ở menu cha: hàm lọc tự ẩn khi không còn menu con nào

    children: [
      {
        title: 'Bến Thành Đông',
        path: '#',

        children: [
          {
            title: 'Bán lẻ',
            path: '#',
            children: getReportLeaves(reportMenus, 'BTD', permissions),
          },
        ],
      },

      {
        title: 'Dịch vụ',
        path: '#',
        children: getReportLeaves(reportMenus, 'DICH_VU', permissions),
      },

      {
        title: 'Công ty',
        path: '#',
        children: getReportLeaves(reportMenus, 'CONG_TY', permissions),
      },
    ],
  },

  {
    title: 'Trung tâm',
    path: '#',
    icon: icon('ic-admin'),

    children: [
      {
        title: 'Đặt hàng',
        path: '/dat-hang',
        permission: 'DAT_HANG_PIVOT',
      },

      {
        title: 'In đặt hàng',
        path: '/in-dat-hang',
        permission: 'IN_DAT_HANG_VIEW',
      },

      {
        title: 'Danh mục hàng hoá',
        path: '/danh-muc-hang-hoa',
        permission: 'DMHH_VIEW',
      },

      {
        title: 'Danh mục NCC',
        path: '/danh-muc-ncc',
        permission: 'DMNCC_VIEW',
      },
    ],
  },

  {
    title: 'Công ty',
    path: '#',
    icon: icon('ic-admin'),

    children: [
      {
        title: 'Số hoá',
        path: '/so-hoa',
        permission: 'SO_HOA_VIEW',
      },

      {
        title: 'Danh mục mã phí',
        path: '/danh-muc-ma-phi',
        permission: 'DMMP_VIEW',
      },

      {
        title: 'Danh mục loại văn bản',
        path: '/danh-muc-loai-vb',
        permission: 'DMLOAIVB_VIEW',
      },
    ],
  },

  {
    title: 'Hệ thống',
    path: '#',
    icon: icon('ic-admin'),

    children: [
      {
        title: 'Invoice IT',
        path: '/invoice-it',
        permission: 'INVOICE_VIEW',
      },

      {
        title: 'Quản lý báo cáo',
        path: '/dashboard-admin',
        permission: 'REPORT_VIEW',
      },

      {
        title: 'Quản lý người dùng',
        path: '/user',
        permission: 'USER_VIEW',
      },

      {
        title: 'Quản lý vai trò',
        path: '/role',
        permission: 'ROLE_VIEW',
      },

      {
        title: 'Quản lý bộ phận',
        path: '/bo-phan',
        permission: 'BO_PHAN_VIEW',
      },

      {
        title: 'Quản lý phân quyền',
        path: '/phan-quyen',
        permission: 'PHAN_QUYEN_VIEW',
      },

      {
        title: 'Lịch sử',
        path: '/history',
        permission: 'HISTORY_VIEW',
      },
    ],
  },
];

// ----------------------------------------------------------------------
// Lọc menu theo quyền lấy từ token
// ----------------------------------------------------------------------

export const filterNavByPermission = (items: NavItem[], permissions: string[]): NavItem[] =>
  items.reduce<NavItem[]>((result, item) => {
    const allowed = !item.permission || permissions.includes(item.permission);

    if (!allowed) {
      return result;
    }

    const children = item.children ? filterNavByPermission(item.children, permissions) : undefined;

    // Nếu menu cha không còn menu con thì ẩn luôn
    if (item.children && (!children || children.length === 0)) {
      return result;
    }

    result.push({
      ...item,
      children,
    });

    return result;
  }, []);

// ----------------------------------------------------------------------
// Data menu đã lọc
// ----------------------------------------------------------------------

export const getNavData = (reportMenus: any[]): NavItem[] => {
  const permissions = getUserPermissions();

  const items = createNavData(reportMenus, permissions);

  return filterNavByPermission(items, permissions);
};
