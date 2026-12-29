// Đặt tại src/routes/reportGate.tsx
import type { ReactNode } from 'react';

import { Navigate, useParams } from 'react-router-dom';

import Alert from '@mui/material/Alert';

import { useMyReports } from 'src/routes/hooks/getDsApi';


// ----------------------------------------------------------------------

// Bỏ dấu / ở đầu để so sánh location của báo cáo với URL
export const clean = (v: unknown) =>
  String(v ?? '')
    .replace(/^\/+/, '')
    .trim();

// Chỉ cho vào trang báo cáo nếu backend trả báo cáo đó trong getMyReports
// (getMyReports đã lọc theo quyền nhóm / quyền từng báo cáo của user)
export function ReportGate({ children }: { children: ReactNode }) {
  const { report } = useParams();

  const { data: reports, isLoading } = useMyReports();

  if (isLoading) return null;

  // Lỗi mạng / server thì báo lỗi, không coi là "không có báo cáo"
  if (!reports) {
    return (
      <Alert severity="error" sx={{ m: 2 }}>
        Không tải được báo cáo, vui lòng thử lại
      </Alert>
    );
  }

  const allowed = reports.some((item) => item.status && clean(item.location) === clean(report));

  return allowed ? <>{children}</> : <Navigate to="/404" replace />;
}
