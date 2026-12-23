// → src/sections/.../phanQuyenUser/EditUserPermission.tsx
// Mở trong ModalManager giống EditRole:
//   <ModalManager open handleClose={closeModal} maxWidth="xl">
//     <EditUserPermission rowSelect={user} handleClose={closeModal} />
//   </ModalManager>
import { useMemo, useState, useEffect } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';

import Tab from '@mui/material/Tab';
import Box from '@mui/material/Box';
import Tabs from '@mui/material/Tabs';
import Alert from '@mui/material/Alert';
import Button from '@mui/material/Button';
import Select from '@mui/material/Select';
import MenuItem from '@mui/material/MenuItem';
import TextField from '@mui/material/TextField';
import Typography from '@mui/material/Typography';
import DialogTitle from '@mui/material/DialogTitle';
import DialogActions from '@mui/material/DialogActions';
import DialogContent from '@mui/material/DialogContent';

import { useRole } from 'src/routes/hooks/getDsApi';

import { getVaiTroPhanQuyen } from 'src/apis/role';
import { getAllPq, getQuyenUser, luuQuyenUser } from 'src/apis/phanQuyen';

import { showAlert } from 'src/components/alert';
import { LoadingBackdrop } from 'src/components/loading';

import { normalizeCode, PermissionTree } from './PermissionTree';

import type { PermissionItem } from './PermissionTree';

// ----------------------------------------------------------------------

type Loai = 'ALLOW' | 'DENY';

type RoleItem = { id: number; name: string | null };

type QuyenUserData = {
  user: {
    userId: number;
    userName?: string | null;
    fullName?: string | null;
    vaiTroId?: number | null;
  };
  quyenRieng: { code: string; loai: Loai }[];
};

type RoleDetail = { phanQuyen?: { code?: string | null }[] };

type Props = {
  rowSelect: {
    userId: number;
    fullName?: string | null;
    userName?: string | null;
    vaiTroId?: number | null;
  };
  handleClose: () => void;
};

// ----------------------------------------------------------------------

export function EditUserPermission({ rowSelect, handleClose }: Props) {
  const queryClient = useQueryClient();
  const userId = rowSelect.userId;

  const [tab, setTab] = useState<'role' | 'other'>('role');
  const [vaiTroId, setVaiTroId] = useState<number | ''>('');
  const [overrides, setOverrides] = useState<Record<string, Loai>>({});
  const [keyword, setKeyword] = useState('');

  // ---------- Dữ liệu ----------
  const { data: permissions = [], isLoading: loadingPq } = useQuery<PermissionItem[]>({
    queryKey: ['dataPq'],
    queryFn: getAllPq,
  });

  // const { data: roles = [] } = useQuery<RoleItem[]>({
  //   queryKey: ['dataRole'],
  //   queryFn: getAllRole,
  // });

  const { data: roles = [] } = useRole();

  const { data: quyenUser, isLoading: loadingUser } = useQuery<QuyenUserData>({
    queryKey: ['quyenUser', userId],
    queryFn: () => getQuyenUser(userId),
    gcTime: 0, // luôn lấy mới khi mở lại màn hình
  });

  const { data: roleDetail, isLoading: loadingRole } = useQuery<RoleDetail>({
    queryKey: ['vaiTroPhanQuyen', vaiTroId],
    queryFn: () => getVaiTroPhanQuyen(Number(vaiTroId)),
    enabled: Boolean(vaiTroId),
  });

  // Điền sẵn vai trò và quyền riêng hiện có của người dùng
  useEffect(() => {
    if (!quyenUser) return;

    setVaiTroId(quyenUser.user.vaiTroId ?? '');

    const map: Record<string, Loai> = {};
    quyenUser.quyenRieng.forEach((item) => {
      map[normalizeCode(item.code)] = item.loai === 'DENY' ? 'DENY' : 'ALLOW';
    });
    setOverrides(map);
  }, [quyenUser]);

  // ---------- Tính quyền ----------
  // Quyền của vai trò đang chọn
  const roleCodes = useMemo(() => {
    if (!vaiTroId) return new Set<string>();

    return new Set(
      (roleDetail?.phanQuyen ?? []).map((item) => normalizeCode(item.code)).filter(Boolean)
    );
  }, [vaiTroId, roleDetail]);

  // Chỉ giữ quyền riêng còn khác với vai trò (đổi vai trò thì có dòng thành thừa)
  const marks = useMemo(() => {
    const result: Record<string, Loai> = {};

    Object.entries(overrides).forEach(([code, loai]) => {
      const inRole = roleCodes.has(code);
      if ((loai === 'ALLOW' && !inRole) || (loai === 'DENY' && inRole)) {
        result[code] = loai;
      }
    });

    return result;
  }, [overrides, roleCodes]);

  // Quyền cuối cùng = vai trò + thêm riêng - bỏ riêng
  const effective = useMemo(() => {
    const set = new Set(roleCodes);

    Object.entries(marks).forEach(([code, loai]) => {
      if (loai === 'ALLOW') set.add(code);
      else set.delete(code);
    });

    return set;
  }, [roleCodes, marks]);

  // Tick / bỏ tick ở tab "Phân quyền khác": chỉ lưu phần chênh với vai trò
  const handleToggleMany = (codes: string[], checked: boolean) => {
    setOverrides((previous) => {
      const next = { ...previous };

      codes.forEach((code) => {
        if (checked === roleCodes.has(code)) {
          delete next[code];
        } else {
          next[code] = checked ? 'ALLOW' : 'DENY';
        }
      });

      return next;
    });
  };

  // ---------- Lưu ----------
  const saveMutation = useMutation({
    mutationFn: () =>
      luuQuyenUser({
        userId,
        vaiTroId: vaiTroId || null,
        quyenRieng: Object.entries(marks).map(([code, loai]) => ({ code, loai })),
      }),

    onError: (error) => {
      showAlert({
        type: 'error',
        message: error instanceof Error ? error.message : String(error),
      });
    },

    onSuccess: async (result: { message?: string }) => {
      await Promise.all([
        queryClient.invalidateQueries({ queryKey: ['quyenUser', userId] }),
        queryClient.invalidateQueries({ queryKey: ['dataUser'] }),
      ]);

      showAlert({
        type: 'success',
        message: result?.message ?? 'Cập nhật phân quyền thành công',
      });

      handleClose();
    },
  });

  const loading = loadingPq || loadingUser || loadingRole || saveMutation.isPending;

  return (
    <>
      <DialogTitle>
        Sửa phân quyền của {rowSelect.fullName || rowSelect.userName || quyenUser?.user.fullName}
      </DialogTitle>

      <DialogContent>
        <Alert severity="info" sx={{ mb: 2 }}>
          Khi lưu, người dùng này sẽ bị đăng xuất để áp dụng quyền mới.
        </Alert>

        <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', mb: 2 }}>
          <Tabs value={tab} onChange={(_event, value) => setTab(value)}>
            <Tab value="role" label="Phân quyền theo vai trò" />
            <Tab value="other" label="Phân quyền khác" />
          </Tabs>

          <TextField
            size="small"
            placeholder="Tìm quyền..."
            value={keyword}
            onChange={(e) => setKeyword(e.target.value)}
            sx={{ width: 260 }}
          />
        </Box>

        {tab === 'role' && (
          <>
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, mb: 2 }}>
              <Typography variant="body2">Vai trò</Typography>

              <Select
                size="small"
                displayEmpty
                value={vaiTroId}
                onChange={(e) => {
                  const value = String(e.target.value);
                  setVaiTroId(value === '' ? '' : Number(value));
                }}
                sx={{ minWidth: 280 }}
              >
                <MenuItem value="">
                  <em>Không có vai trò</em>
                </MenuItem>

                {roles.map((role) => (
                  <MenuItem key={role.id} value={role.id}>
                    {role.name}
                  </MenuItem>
                ))}
              </Select>

              <Typography variant="caption" sx={{ color: 'text.secondary' }}>
                Danh sách bên dưới là quyền của vai trò. Muốn sửa quyền của vai trò, vào trang Vai
                trò.
              </Typography>
            </Box>

            {vaiTroId ? (
              <PermissionTree
                readOnly
                permissions={permissions}
                selected={roleCodes}
                keyword={keyword}
              />
            ) : (
              <Typography
                variant="body2"
                sx={{ color: 'text.secondary', py: 6, textAlign: 'center' }}
              >
                Người dùng chưa có vai trò, chỉ dùng được các quyền riêng ở tab &quot;Phân quyền
                khác&quot;.
              </Typography>
            )}
          </>
        )}

        {tab === 'other' && (
          <>
            <Typography variant="body2" sx={{ color: 'text.secondary', mb: 2 }}>
              Tick thêm quyền ngoài vai trò, hoặc bỏ tick quyền mà vai trò đang có, chỉ áp dụng cho
              riêng người này. Quyền đã chỉnh sẽ có nhãn bên phải.
            </Typography>

            <PermissionTree
              permissions={permissions}
              selected={effective}
              marks={marks}
              keyword={keyword}
              onToggleMany={handleToggleMany}
            />
          </>
        )}
      </DialogContent>

      <DialogActions>
        <Button color="inherit" onClick={handleClose} disabled={saveMutation.isPending}>
          Huỷ
        </Button>

        <Button variant="contained" disabled={loading} onClick={() => saveMutation.mutate()}>
          {saveMutation.isPending ? 'Đang lưu...' : 'Lưu phân quyền'}
        </Button>
      </DialogActions>

      <LoadingBackdrop open={loading} message="Đang tải, vui lòng chờ..." />
    </>
  );
}
