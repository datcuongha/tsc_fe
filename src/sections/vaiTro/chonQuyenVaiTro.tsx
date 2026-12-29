import type { PermissionItem } from 'src/sections/user/phanQuyenUser/PermissionTree';

import { useMemo, useState } from 'react';
import { useQuery } from '@tanstack/react-query';

import Box from '@mui/material/Box';
import TextField from '@mui/material/TextField';
import Typography from '@mui/material/Typography';

import { REPORT_GROUPS, getGroupPermission } from 'src/routes/reportPermission';

import { getReportTree } from 'src/apis/dashboardAdmin';

import { normalizeCode, PermissionTree } from 'src/sections/user/phanQuyenUser/PermissionTree';

import { ReportPermissionPicker } from './editRole/permissionRole';

import type { ReportItem } from './editRole/permissionRole';

// ----------------------------------------------------------------------

// Trong form dùng mã đã chuẩn hoá; khi lưu phải trả về đúng mã gốc trong bảng phanQuyen
export const layMaGoc = (selected: string[], permissions: PermissionItem[]): string[] => {
  const goc = new Map(permissions.map((p) => [normalizeCode(p.code), p.code]));
  return selected.map((code) => goc.get(code) ?? code);
};

type Props = {
  permissions: PermissionItem[];
  /** Mã quyền (đã chuẩn hoá) đang được chọn */
  selected: string[];
  onChange: (codes: string[]) => void;
};

// Phần chọn quyền dùng chung cho tạo và sửa vai trò
export function ChonQuyenVaiTro({ permissions, selected, onChange }: Props) {
  const [keyword, setKeyword] = useState('');

  const { data: reportTree = [] } = useQuery<ReportItem[]>({
    queryKey: ['reportTree'],
    queryFn: getReportTree,
  });

  const reports = useMemo(
    () => reportTree.map((r) => ({ ...r, code: normalizeCode(r.code) })),
    [reportTree]
  );

  // Chỉ bỏ khỏi cây những mã đã có ô tick ở khối báo cáo, để không quyền nào bị giấu
  const quyenChucNang = useMemo(() => {
    const maBaoCao = new Set([
      ...REPORT_GROUPS.map((g) => normalizeCode(getGroupPermission(g.nhom))),
      ...reports.map((r) => r.code),
    ]);
    return permissions.filter((p) => !maBaoCao.has(normalizeCode(p.code)));
  }, [permissions, reports]);

  const selectedSet = useMemo(() => new Set(selected), [selected]);

  const handleToggleMany = (codes: string[], checked: boolean) => {
    const next = new Set(selected);
    codes.forEach((code) => (checked ? next.add(code) : next.delete(code)));
    onChange([...next]);
  };

  return (
    <Box sx={{ mt: 3 }}>
      <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, mb: 2 }}>
        <TextField
          size="small"
          placeholder="Tìm theo tên hoặc mã quyền..."
          value={keyword}
          onChange={(e) => setKeyword(e.target.value)}
          onKeyDown={(e) => {
            // Enter trong ô tìm không được gửi form
            if (e.key === 'Enter') e.preventDefault();
          }}
          sx={{ width: 320 }}
        />
        <Typography variant="body2" sx={{ color: 'text.secondary' }}>
          Đang chọn {selected.length} quyền
        </Typography>
      </Box>

      <PermissionTree
        permissions={quyenChucNang}
        selected={selectedSet}
        keyword={keyword}
        onToggleMany={handleToggleMany}
        height="50vh"
      />

      <ReportPermissionPicker
        reports={reports}
        selected={selected}
        onToggle={(code) => handleToggleMany([code], !selectedSet.has(code))}
      />
    </Box>
  );
}
