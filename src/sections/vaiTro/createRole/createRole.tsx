import type { SubmitHandler } from 'react-hook-form';

import { useState } from 'react';
import { object, string } from 'yup';
import { useForm } from 'react-hook-form';
import { yupResolver } from '@hookform/resolvers/yup';
import { useMutation, useQueryClient } from '@tanstack/react-query';

import { Button, TextField, DialogTitle, DialogContent, DialogActions } from '@mui/material';

import { usePhanQuyen } from 'src/routes/hooks/getDsApi';

import { creatRole } from 'src/apis/role';

import { FormField } from 'src/components/form';
import { LoadingBackdrop } from 'src/components/loading';
import { showAlert, capitalizeFirstLetter } from 'src/components/alert';

import { widthImport } from '../../invoice-it/utils';
import { layMaGoc, ChonQuyenVaiTro } from '../chonQuyenVaiTro';

import type { Permission, CreateRoleFrom, CreateRoleProps } from './type';

const createScheme = object({
  name: string().required('Vui lòng nhập vai trò'),
  dienGiai: string(),
});

export function CreateRole({ handleClose }: CreateRoleProps) {
  const queryClient = useQueryClient();

  const { data: permissions = [], isLoading } = usePhanQuyen<Permission>();

  // Vai trò mới không tick sẵn quyền nào
  const [selectedPermissions, setSelectedPermissions] = useState<string[]>([]);

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm({
    defaultValues: {
      name: '',
      dienGiai: '',
    },
    resolver: yupResolver(createScheme),
  });

  const { mutate, isPending } = useMutation({
    mutationFn: (values: CreateRoleFrom) =>
      creatRole({
        name: capitalizeFirstLetter(values.name),
        dienGiai: capitalizeFirstLetter(values.dienGiai ?? ''),
        phanQuyen: layMaGoc(selectedPermissions, permissions),
      }),

    onError: (error: any) => {
      showAlert({
        type: 'error',
        message: error?.message ?? 'Tạo vai trò thất bại',
      });
    },

    onSuccess: () => {
      handleClose();

      showAlert({
        type: 'success',
        message: 'Tạo vai trò thành công',
      });

      queryClient.invalidateQueries({
        queryKey: ['dataRole'],
      });
    },
  });

  const handleFormSubmit: SubmitHandler<CreateRoleFrom> = (data) => {
    mutate(data);
  };
  return (
    <form onSubmit={handleSubmit(handleFormSubmit)}>
      <DialogTitle>Tạo vai trò</DialogTitle>
      <DialogContent>
        <FormField label="Vai trò">
          <TextField
            variant="standard"
            sx={{ ...widthImport }}
            {...register('name')}
            error={!!errors.name}
            helperText={errors.name?.message}
          />
        </FormField>

        <FormField label="Mô tả">
          <TextField
            variant="standard"
            sx={{ ...widthImport }}
            {...register('dienGiai')}
            error={!!errors.dienGiai}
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
        <Button color="inherit" onClick={handleClose}>
          Huỷ
        </Button>
        <Button type="submit" color="primary" variant="contained" disabled={isLoading || isPending}>
          Tạo
        </Button>
      </DialogActions>

      <LoadingBackdrop open={isPending} message="Đang xử lý, vui lòng chờ..." />
    </form>
  );
}
