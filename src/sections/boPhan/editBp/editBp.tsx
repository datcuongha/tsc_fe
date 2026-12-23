import type { SubmitHandler } from 'react-hook-form';

import { object, string, number, boolean } from 'yup';
import { useForm, Controller } from 'react-hook-form';
import { yupResolver } from '@hookform/resolvers/yup';
import { useMutation, useQueryClient } from '@tanstack/react-query';

import {
  Radio,
  Button,
  TextField,
  RadioGroup,
  DialogTitle,
  DialogContent,
  DialogActions,
  FormControlLabel,
} from '@mui/material';

import { useKhoi, useUsers } from 'src/routes/hooks/getDsApi';

import { editBp } from 'src/apis/boPhan';

import { useModal } from 'src/components/modal';
import { FormField, SelectWithAdd } from 'src/components/form';
import { showAlert, capitalizeFirstLetterFirst } from 'src/components/alert';

import { widthImport } from 'src/sections/invoice-it/utils';

import type { EditBpForm, EditBpProps } from './type';

const editSchema = object({
  id: number().required(),
  maKhoi: string().required('Không để trống tên khối'),
  maBp: string().required('Không để trống mã bộ phận'),
  name: string().required('Không để trống tên bộ phận'),
  quanLyBp: string().required('Vui lòng chọn trưởng bộ phận'),
  status: boolean().required(),
});

export function EditBp({ handleClose, rowSelect }: EditBpProps) {
  console.log(rowSelect);

  const queryClient = useQueryClient();

  const { open, openModal, closeModal } = useModal();

  const {
    register,
    handleSubmit,
    watch,
    setValue,
    formState: { errors },
    control,
  } = useForm({
    defaultValues: {
      id: rowSelect.id,
      maKhoi: rowSelect?.maKhoi ?? '',
      maBp: rowSelect.maBp,
      name: rowSelect.name,
      quanLyBp: rowSelect?.quanLyBp ?? '',
      status: Boolean(rowSelect.status),
    },
    resolver: yupResolver(editSchema),
    mode: 'onTouched',
  });
  const { mutate, isPending } = useMutation({
    mutationFn: (value: EditBpForm) => {
      const formatValue = {
        ...value,
        maBp: value.maBp.toLocaleUpperCase('vi'),
        name: capitalizeFirstLetterFirst(value.name),
      };

      return editBp(formatValue);
    },
    onError: (e: any) => {
      showAlert({
        type: 'error',
        message: String(e),
      });
    },
    onSuccess: () => {
      showAlert({
        type: 'success',
        message: 'Thành công',
      });
      handleClose();
      queryClient.invalidateQueries({ queryKey: ['dataBp'] });
    },
  });

  const handleFormSubmit: SubmitHandler<EditBpForm> = (payload) => {
    mutate(payload);
  };

  const fields = [
    { name: 'maBp', label: 'Mã bộ phận' },
    { name: 'name', label: 'Tên bộ phận' },
  ] as const;

  const { data: dataKhoi, isLoading: isLoadingKhoi } = useKhoi();
  const { data: dataUser, isLoading: isLoadingUser } = useUsers();

  const dataUserOptions = dataUser.map((i) => ({
    id: i.userId,
    name: i.fullName,
  }));

  const dataKhoiOptions = dataKhoi.map((k) => ({
    id: k.maKhoi,
    name: k.tenKhoi,
  }));

  const selectedKhoi = watch('maKhoi');
  const selectedUser = watch('quanLyBp');
  return (
    <form onSubmit={handleSubmit(handleFormSubmit)}>
      <DialogTitle>Cập nhật</DialogTitle>
      <DialogContent>
        <SelectWithAdd
          label="Khối"
          data={dataKhoiOptions}
          value={selectedKhoi}
          onChange={(value) => {
            setValue('maKhoi', String(value), {
              shouldValidate: true,
              shouldTouch: true,
            });
          }}
          showAddButton={false}
          onOpen={() => {}}
          error={errors.maKhoi?.message}
        />
        {fields.map((item, index) => (
          <FormField key={item.name} label={item.label}>
            <TextField
              variant="standard"
              sx={{ ...widthImport }}
              error={!!errors[item.name]}
              {...register(item.name)}
              helperText={errors[item.name]?.message}
            />
          </FormField>
        ))}
        <SelectWithAdd
          label="Trưởng bộ phận"
          data={dataUserOptions}
          value={isLoadingUser ? '' : selectedUser}
          onOpen={() => {}}
          onChange={(value) => {
            setValue('quanLyBp', String(value), {
              shouldValidate: true,
              shouldTouch: true,
            });
          }}
          showAddButton={false}
          error={errors.quanLyBp?.message}
        />

        <FormField label="Trạng thái">
          <Controller
            name="status"
            control={control}
            render={({ field }) => (
              <RadioGroup
                row
                value={field.value ? 'true' : 'false'}
                onChange={(e) => field.onChange(e.target.value === 'true')}
              >
                <FormControlLabel value="true" control={<Radio />} label="Hoạt động" />

                <FormControlLabel value="false" control={<Radio />} label="Ngưng hoạt động" />
              </RadioGroup>
            )}
          />
        </FormField>
      </DialogContent>
      <DialogActions>
        <Button color="inherit" onClick={handleClose}>
          Huỷ
        </Button>
        <Button variant="contained" type="submit">
          {isPending ? 'Đang cập nhật' : 'Cập nhật'}
        </Button>
      </DialogActions>
    </form>
  );
}
