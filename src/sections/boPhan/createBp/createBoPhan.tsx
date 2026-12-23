import type { SubmitHandler } from 'react-hook-form';

import { useForm } from 'react-hook-form';
import { number, object, string } from 'yup';
import { yupResolver } from '@hookform/resolvers/yup';
import { useMutation, useQueryClient } from '@tanstack/react-query';

import { Button, TextField, DialogTitle, DialogContent, DialogActions } from '@mui/material';

import { useKhoi, useUsers } from 'src/routes/hooks/getDsApi';

import { createBp } from 'src/apis/boPhan';

import { useModal } from 'src/components/modal';
import { FormField, SelectWithAdd } from 'src/components/form';
import { showAlert, capitalizeFirstLetter } from 'src/components/alert';

import { widthImport } from 'src/sections/invoice-it/utils';

import type { CreateBpForm, CreateBpProps } from './type';

const createBpSchema = object({
  tenKhoi: string().required('Không để trống tên khối'),
  maBp: string().required('Không để trống mã bộ phận'),
  name: string().required('Không để trống tên bộ phận'),
  quanLyBp: string().required('Vui lòng chọn trưởng bộ phận'),
});
export function CreateBoPhan({ handleClose }: CreateBpProps) {
  const queryClient = useQueryClient();

  const { open, openModal, closeModal } = useModal();

  const { data: dataKhoi, isLoading: isLoadingKhoi } = useKhoi();
  const { data: dataUser, isLoading: isLoadingUser } = useUsers();

  const dataUserOptions = dataUser.map((i) => ({
    id: String(i.userId),
    name: i.fullName,
  }));

  const dataKhoiOptions = dataKhoi.map((k) => ({
    id: k.maKhoi,
    name: k.tenKhoi,
  }));

  const {
    register,
    handleSubmit,
    watch,
    setValue,
    formState: { errors },
  } = useForm({
    defaultValues: {
      tenKhoi: '',
      maBp: '',
      name: '',
      quanLyBp: '',
    },
    resolver: yupResolver(createBpSchema),
    mode: 'onTouched',
  });

  const { mutate, isPending } = useMutation({
    mutationFn: (values: CreateBpForm) => {
      const formatValues = {
        ...values,
        maBp: values.maBp.toLocaleUpperCase(),
        name: capitalizeFirstLetter(values.name),
      };
      return createBp(formatValues);
    },
    onError: (error: any) => {
      showAlert({
        message: error,
        type: 'error',
      });
    },
    onSuccess: () => {
      showAlert({ type: 'success', message: 'Thành công' });
      handleClose();
      queryClient.invalidateQueries({
        queryKey: ['dataBp'],
      });
    },
  });

  const handleFormSubmit: SubmitHandler<CreateBpForm> = (data) => {
    mutate(data);
  };

  type FieldName = keyof CreateBpForm;
  const fields: { name: FieldName; label: string }[] = [
    { name: 'maBp', label: 'Mã bộ phận' },
    { name: 'name', label: 'Tên bộ phận' },
  ];

  const selectedKhoi = watch('tenKhoi');
  const selectedUser = watch('quanLyBp');

  return (
    <>
      <form onSubmit={handleSubmit(handleFormSubmit)}>
        <DialogTitle>Tạo Bộ phận</DialogTitle>
        <DialogContent>
          <SelectWithAdd
            label="Khối"
            // Sửa dataBp thành dataBoPhan
            data={dataKhoiOptions}
            value={isLoadingKhoi ? '' : selectedKhoi}
            onChange={(value) => {
              setValue('tenKhoi', String(value), {
                shouldValidate: true,
                shouldTouch: true,
              });
            }}
            onOpen={() => openModal('openKhoi')}
            error={errors.tenKhoi?.message}
          />
          {fields.map((f, index) => (
            <FormField key={f.name} label={f.label}>
              <TextField
                variant="standard"
                sx={{ ...widthImport }}
                error={!!errors[f.name]}
                {...register(f.name)}
                helperText={errors[f.name]?.message}
              />
            </FormField>
          ))}

          <SelectWithAdd
            label="Trưởng bộ phận"
            data={dataUserOptions}
            value={isLoadingUser ? '' : selectedUser}
            onChange={(value) => {
              setValue('quanLyBp', String(value), {
                shouldValidate: true,
                shouldTouch: true,
              });
            }}
            showAddButton={false}
            onOpen={() => {}}
            error={errors.quanLyBp?.message}
          />
        </DialogContent>
        <DialogActions>
          <Button color="inherit" onClick={handleClose} disabled={isPending}>
            Huỷ
          </Button>
          <Button type="submit" variant="contained" disabled={isPending}>
            {isPending ? 'Đang tạo...' : 'Tạo'}
          </Button>
        </DialogActions>
      </form>

      {/* <ModalManager open={open === 'openKhoi'} handleClose={closeModal}>
        {open === 'openKhoi' && <CreateKhoi />}
      </ModalManager> */}
    </>
  );
}
