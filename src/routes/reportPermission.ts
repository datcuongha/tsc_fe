// Đặt tại src/routes/reportPermission.ts

export const REPORT_GROUPS = [
  { nhom: 'BTD', label: 'Bến Thành Đông' },
  { nhom: 'DICH_VU', label: 'Dịch vụ' },
  { nhom: 'CONG_TY', label: 'Công ty' },
] as const;

// Quyền xem 1 báo cáo (mã phải có chữ VIEW để hiện ở cột "Xem" trong màn vai trò)
export const getReportPermission = (item: any): string =>
  item.permissionCode || `REPORT_BI_${item.id}_VIEW`;

// Quyền xem tất cả báo cáo trong 1 nhóm
export const getGroupPermission = (nhom?: string | null): string =>
  `REPORT_BI_NHOM_${nhom || 'BTD'}_VIEW`;

// Mã quyền dùng để kiểm tra: có quyền nhóm thì dùng quyền nhóm, không thì dùng quyền riêng của báo cáo
export const getReportAccessPermission = (item: any, permissions: string[]): string => {
  const group = getGroupPermission(item.nhom);
  return permissions.includes(group) ? group : getReportPermission(item);
};
