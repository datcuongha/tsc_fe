import type { SubmitHandler } from 'react-hook-form';

import { object, string } from 'yup';
import { useForm } from 'react-hook-form';
import { useState, useEffect } from 'react';
import { yupResolver } from '@hookform/resolvers/yup';
import { useMutation, useQueryClient } from '@tanstack/react-query';

import { Button, TextField, DialogTitle, DialogContent, DialogActions } from '@mui/material';

import { usePhanQuyen, useVaiTroPhanQuyen } from 'src/routes/hooks/getDsApi';

import { editRole, vaiTroPhanQuyen } from 'src/apis/role';

import { FormField } from 'src/components/form';
import { showAlert, capitalizeFirstLetter } from 'src/components/alert';

import { normalizeCode } from 'src/sections/user/phanQuyenUser/PermissionTree';

import { widthImport } from '../../invoice-it/utils';
import { layMaGoc, ChonQuyenVaiTro } from '../chonQuyenVaiTro';

import type { Permission, EditRoleFrom, EditRoleProps, RolePermissionDetail } from './type';

// ----------------------------------------------------------------------

const editScheme = object({
  name: string().required('Vui lòng nhập vai trò'),

  // Diễn giải không bắt buộc
  dienGiai: string(),
});

// ----------------------------------------------------------------------

export function EditRole({ rowSelect, handleClose }: EditRoleProps) {
  const queryClient = useQueryClient();

  const [selectedPermissions, setSelectedPermissions] = useState<string[]>([]);

  // ====================================================
  // LẤY TOÀN BỘ QUYỀN TRONG HỆ THỐNG
  // ====================================================

  const { data: permissions = [], isLoading: isLoadingPermissions } = usePhanQuyen<Permission>();

  // ====================================================
  // LẤY QUYỀN ĐÃ GÁN CHO VAI TRÒ
  // ====================================================

  const { data: roleDetail, isLoading: isLoadingRoleDetail } =
    useVaiTroPhanQuyen<RolePermissionDetail>(rowSelect.id);

  // ====================================================
  // ĐÁNH DẤU CÁC QUYỀN ĐÃ GÁN
  // ====================================================

  useEffect(() => {
    if (!roleDetail?.phanQuyen) {
      setSelectedPermissions([]);

      return;
    }

    const permissionCodes = roleDetail.phanQuyen
      .map((permission) => normalizeCode(permission.code))
      .filter(Boolean);

    setSelectedPermissions([...new Set(permissionCodes)]);
  }, [roleDetail]);

  // ====================================================
  // FORM
  // Giữ nguyên cách hiện tại để không lỗi Yup
  // ====================================================

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm({
    defaultValues: {
      name: rowSelect.name,
      dienGiai: rowSelect.dienGiai ?? '',
    },

    resolver: yupResolver(editScheme),
  });

  // ====================================================
  // CẬP NHẬT VAI TRÒ VÀ PHÂN QUYỀN
  // ====================================================

  const editMutation = useMutation({
    mutationFn: async (values: EditRoleFrom) => {
      // Cập nhật thông tin vai trò
      await editRole({
        id: rowSelect.id,

        name: capitalizeFirstLetter(values.name),

        dienGiai: capitalizeFirstLetter(values.dienGiai ?? ''),
      });

      // Cập nhật danh sách phân quyền
      return vaiTroPhanQuyen({
        vaiTroId: rowSelect.id,
        phanQuyen: layMaGoc(selectedPermissions, permissions),
      });
    },

    onError: (error) => {
      showAlert({
        type: 'error',

        message: error instanceof Error ? error.message : String(error),
      });
    },

    onSuccess: async () => {
      await Promise.all([
        queryClient.invalidateQueries({
          queryKey: ['dataRole'],
        }),

        queryClient.invalidateQueries({
          queryKey: ['dataPq'],
        }),

        queryClient.invalidateQueries({
          queryKey: ['vaiTroPhanQuyen', rowSelect.id],
        }),
      ]);

      showAlert({
        type: 'success',
        message: 'Cập nhật vai trò và phân quyền thành công',
      });

      handleClose();
    },
  });

  const handleFormSubmit: SubmitHandler<EditRoleFrom> = (formData) => {
    editMutation.mutate(formData);
  };

  // Chưa tải được quyền hiện tại thì không cho lưu, tránh ghi đè thành vai trò trống quyền
  const loading =
    isLoadingPermissions || isLoadingRoleDetail || !roleDetail || editMutation.isPending;

  // ====================================================
  // RENDER
  // ====================================================

  return (
    <form onSubmit={handleSubmit(handleFormSubmit)}>
      <DialogTitle>Cập nhật vai trò</DialogTitle>

      <DialogContent>
        <FormField label="Vai trò">
          <TextField
            variant="standard"
            sx={{ ...widthImport }}
            {...register('name')}
            error={Boolean(errors.name)}
            helperText={errors.name?.message}
          />
        </FormField>

        <FormField label="Mô tả">
          <TextField
            variant="standard"
            sx={{ ...widthImport }}
            {...register('dienGiai')}
            error={Boolean(errors.dienGiai)}
            helperText={errors.dienGiai?.message}
          />
        </FormField>

        <ChonQuyenVaiTro
          permissions={permissions}
          selected={selectedPermissions}
          onChange={setSelectedPermissions}
        />
      </DialogContent>

      <DialogActions>
        <Button
          type="button"
          color="inherit"
          onClick={handleClose}
          disabled={editMutation.isPending}
        >
          Huỷ
        </Button>

        <Button type="submit" color="primary" variant="contained" disabled={loading}>
          {editMutation.isPending ? 'Đang cập nhật...' : 'Cập nhật'}
        </Button>
      </DialogActions>

      {/* <LoadingBackdrop open={loading} /> */}
    </form>
  );
}
