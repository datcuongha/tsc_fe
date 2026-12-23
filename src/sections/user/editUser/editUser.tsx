import { yupResolver } from '@hookform/resolvers/yup';
import { useForm, Controller } from 'react-hook-form';
import { array, object, string, number, boolean } from 'yup';
import { useMutation, useQueryClient } from '@tanstack/react-query';

import {
  Radio,
  Button,
  TextField,
  RadioGroup,
  DialogTitle,
  Autocomplete,
  DialogContent,
  DialogActions,
  FormControlLabel,
} from '@mui/material';

import { useRole, useUsers, useBoPhan } from 'src/routes/hooks/getDsApi';

import { editUser } from 'src/apis/user';

import { FormField, SelectWithAdd } from 'src/components/form';
import { showAlert, capitalizeFirstLetter } from 'src/components/alert';

import { widthImport } from 'src/sections/invoice-it/utils';

import type { EditUserProps, EditUserPayload } from './type';

const editSchema = object({
  userName: string().trim().required('Không để trống tên đăng nhập'),

  email: string().trim().email('Email không đúng định dạng').required('Không được để trống email'),

  chucVu: string(),

  brithday: string().nullable().optional(),

  phone: string()
    .nullable()
    .optional()
    .test('is-number', 'Phải là số', (value) => {
      if (!value) return true;

      return /^\d+$/.test(value);
    }),

  fullName: string().trim().required('Không được để trống họ tên'),

  address: string().nullable().optional(),

  status: boolean().nullable().optional(),

  vaiTro: string().required('Vui lòng chọn vai trò'),

  boPhan: array().of(string().defined()).min(1, 'Vui lòng chọn bộ phận').required(),

  managerId: number().nullable().optional(),
});

type UserOption = {
  userId: number;
  fullName: string;
  boPhanId?: number | null;
};

const getErrorMessage = (error: unknown): string => {
  if (error && typeof error === 'object' && 'message' in error) {
    return String((error as { message?: unknown }).message ?? 'Cập nhật thất bại');
  }

  return String(error || 'Cập nhật thất bại');
};

export function EditUser({ handleClose, rowSelect, onPhanQuyen }: EditUserProps) {
  const queryClient = useQueryClient();
  console.log(rowSelect);

  const { data: dataRole, isLoading: isLoadingRole } = useRole();

  const { data: dataBoPhan, isLoading: isLoadingBoPhan } = useBoPhan();
  const dataBoPhanActive = dataBoPhan.filter((i) => i.status === true);

  const { data: dataUser, isLoading: isLoadingUser } = useUsers();

  const {
    handleSubmit,
    register,
    control,
    watch,
    setValue,
    formState: { errors },
  } = useForm<EditUserPayload>({
    defaultValues: {
      fullName: rowSelect?.fullName ?? '',

      userName: rowSelect?.userName ?? '',

      email: rowSelect?.email ?? '',

      phone: rowSelect?.phone ?? '',

      brithday: rowSelect?.brithday ? String(rowSelect.brithday).slice(0, 10) : '',

      chucVu: rowSelect?.chucVu ?? '',

      address: rowSelect?.address ?? '',

      status: rowSelect.status ? 1 : 0,

      vaiTro: String(rowSelect?.vaiTroId ?? ''),

      boPhan: rowSelect?.boPhanId != null ? [String(rowSelect.boPhanId)] : [],

      managerId: rowSelect?.managerId == null ? null : Number(rowSelect.managerId),
    },

    resolver: yupResolver(editSchema) as any,

    mode: 'onTouched',
  });

  const selectedBoPhan = watch('boPhan');

  const selectedRole = watch('vaiTro');

  const selectedManager = watch('managerId');

  // Lọc quản lý cùng bộ phận,
  // đồng thời loại chính tài khoản đang sửa
  const filteredUsers = dataUser.filter(
    (item) =>
      String(item.boPhanId) === String(selectedBoPhan) &&
      Number(item.userId) !== Number(rowSelect.userId)
  );

  const { mutate, isPending } = useMutation({
    mutationFn: (values: EditUserPayload) => {
      const payload: EditUserPayload = {
        userId: rowSelect.userId,

        fullName: capitalizeFirstLetter(values.fullName.trim()),

        userName: values.userName.trim(),

        email: values.email.trim(),

        chucVu: values.chucVu?.trim() || undefined,

        phone: values.phone?.trim() || undefined,

        brithday: values.brithday || undefined,

        address: capitalizeFirstLetter(values.address?.trim() ?? ''),

        status: values.status ? 1 : 0,

        vaiTro: String(values.vaiTro),

        boPhan: values.boPhan,

        managerId: values.managerId == null ? null : Number(values.managerId),
      };

      return editUser(payload);
    },

    onSuccess: () => {
      showAlert({
        type: 'success',
        message: 'Đã cập nhật thành công',
      });

      queryClient.invalidateQueries({
        queryKey: ['dataUser'],
      });

      handleClose();
    },

    onError: (error: unknown) => {
      showAlert({
        type: 'error',
        message: getErrorMessage(error),
      });
    },
  });

  const handleFormSubmit = (data: EditUserPayload) => {
    mutate(data);
  };

  const fields = [
    {
      name: 'fullName',
      label: 'Họ tên',
    },
    {
      name: 'userName',
      label: 'Tên đăng nhập',
    },
    {
      name: 'chucVu',
      label: 'Chức Vụ',
    },
    {
      name: 'email',
      label: 'Email',
    },
    {
      name: 'phone',
      label: 'Số điện thoại',
    },
    {
      name: 'brithday',
      label: 'Ngày sinh',
    },
    {
      name: 'address',
      label: 'Địa chỉ',
    },
  ] as const;

  return (
    <form onSubmit={handleSubmit(handleFormSubmit)}>
      <DialogTitle>Cập nhật thông tin tài khoản</DialogTitle>

      <DialogContent>
        {fields.map((field) => (
          <FormField key={field.name} label={field.label}>
            <TextField
              sx={{ ...widthImport }}
              type={field.name === 'brithday' ? 'date' : 'text'}
              variant="standard"
              error={!!errors[field.name]}
              helperText={errors[field.name]?.message}
              {...register(field.name)}
              slotProps={
                field.name === 'brithday'
                  ? {
                      inputLabel: {
                        shrink: true,
                      },
                    }
                  : undefined
              }
            />
          </FormField>
        ))}

        <SelectWithAdd
          label="Vai trò"
          data={dataRole}
          value={isLoadingRole ? '' : selectedRole}
          onChange={(value) =>
            setValue('vaiTro', String(value), {
              shouldValidate: true,
              shouldTouch: true,
            })
          }
          onOpen={() => {}}
          showAddButton={false}
          error={errors.vaiTro?.message}
        />

        <FormField label="Bộ phận">
          <Autocomplete
            sx={{ ...widthImport }}
            multiple
            options={dataBoPhanActive}
            loading={isLoadingBoPhan}
            getOptionLabel={(option) => option.name}
            isOptionEqualToValue={(option, value) => String(option.id) === String(value.id)}
            value={dataBoPhanActive.filter((item) => selectedBoPhan.includes(String(item.id)))}
            onChange={(_, options) => {
              setValue(
                'boPhan',
                options.map((o) => String(o.id)),
                { shouldValidate: true, shouldTouch: true }
              );

              // Đổi bộ phận thì bỏ quản lý cũ
              setValue('managerId', null);
            }}
            renderInput={(params) => (
              <TextField
                {...params}
                variant="standard"
                placeholder="Chọn bộ phận"
                error={!!errors.boPhan}
                helperText={errors.boPhan?.message as string}
              />
            )}
          />
        </FormField>

        {/* <SelectWithAdd
          label="Bộ phận"
          data={dataBoPhan}
          value={isLoadingBoPhan ? '' : selectedBoPhan}
          onChange={(value) => {
            setValue('boPhan', String(value), {
              shouldValidate: true,
              shouldTouch: true,
            });

            // Khi đổi bộ phận,
            // xóa quản lý đã chọn trước đó
            setValue('managerId', null, {
              shouldValidate: true,
            });
          }}
          onOpen={() => {}}
          showAddButton={false}
          error={errors.boPhan?.message}
        /> */}

        <FormField label="Quản lý trực tiếp">
          <Autocomplete<UserOption>
            sx={{ ...widthImport }}
            options={filteredUsers}
            loading={isLoadingUser}
            getOptionLabel={(option) => option.fullName ?? ''}
            isOptionEqualToValue={(option, value) => Number(option.userId) === Number(value.userId)}
            value={
              filteredUsers.find((item) => Number(item.userId) === Number(selectedManager)) ?? null
            }
            onChange={(_, value) => {
              setValue('managerId', value ? Number(value.userId) : null, {
                shouldValidate: true,
                shouldTouch: true,
              });
            }}
            renderInput={(params) => (
              <TextField
                {...params}
                variant="standard"
                placeholder={selectedBoPhan ? 'Chọn quản lý trực tiếp' : 'Chọn bộ phận trước'}
                error={!!errors.managerId}
                helperText={errors.managerId?.message}
              />
            )}
            disabled={!selectedBoPhan}
          />
        </FormField>

        <FormField label="Trạng thái">
          <Controller
            name="status"
            control={control}
            render={({ field }) => (
              <RadioGroup
                row
                value={field.value ? 'true' : 'false'}
                onChange={(event) => field.onChange(event.target.value === 'true')}
              >
                <FormControlLabel value="true" control={<Radio />} label="Hoạt động" />

                <FormControlLabel value="false" control={<Radio />} label="Ngưng hoạt động" />
              </RadioGroup>
            )}
          />
        </FormField>
      </DialogContent>

      <DialogActions>
        <Button type="button" onClick={handleClose} color="inherit" disabled={isPending}>
          Huỷ
        </Button>

        <Button type="submit" variant="contained" disabled={isPending}>
          {isPending ? 'Đang cập nhật...' : 'Xác nhận'}
        </Button>
        {onPhanQuyen && (
          <Button
            type="button"
            color="primary"
            onClick={() => onPhanQuyen(rowSelect)}
            disabled={isPending}
            sx={{ mr: 'auto' }}
          >
            Phân quyền
          </Button>
        )}
      </DialogActions>
    </form>
  );
}
