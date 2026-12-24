import type { InferType } from 'yup';
import type { Resolver, SubmitHandler } from 'react-hook-form';

import { useState } from 'react';
import { format } from 'date-fns';
import { array, object, string } from 'yup';
import { yupResolver } from '@hookform/resolvers/yup';
import { useForm, Controller } from 'react-hook-form';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';

import { DatePicker } from '@mui/x-date-pickers/DatePicker';
import {
  Box,
  Chip,
  Button,
  TextField,
  Typography,
  DialogTitle,
  Autocomplete,
  DialogContent,
  DialogActions,
} from '@mui/material';

import { useBoPhan, useDmHoSoDinhKem } from 'src/routes/hooks/getDsApi';

import { createSoHoa, importXmlSoHoa } from 'src/apis/soHoa';
import { getAllDmmp, getAllDmLoaiVB } from 'src/apis/danhMuc';

import { useModal, ModalManager } from 'src/components/modal';
import { FormField, SelectWithAdd } from 'src/components/form';
import { showAlert, capitalizeFirstLetterFirst } from 'src/components/alert';

import { CreateBoPhan } from 'src/sections/boPhan/createBp';

import { ImportXmlSoHoa } from '../importXml';

import type { HoSoDinhKem, CreateSoHoaProps, CreataSoHoaPayload } from './type';

// ----------------------------------------------------------------------

const createSchema = object({
  loaiVb: string().required('Vui lòng nhập loại văn bản'),
  // Nhiều hồ sơ đính kèm: mảng mã hồ sơ
  hoSoDinhKem: array().of(string().defined()).required(),
  soVb: string(),
  soVbName: string(),
  ngayVb: string().required('Vui chọn ngày văn bản'),
  noiDung: string().required('Vui lòng nhập nội dung văn bản'),
  ngayKy: string(),
  // Có văn bản cha (parentId) thì không cần chọn bộ phận
  parentId: string(),
  boPhan: string().when('parentId', {
    is: (value?: string) => !value,
    then: (schema) => schema.required('Vui lòng chọn bộ phận'),
    otherwise: (schema) => schema.notRequired(),
  }),
  // Chỉ phiếu đề xuất mới cần mã phí
  maPhi: string().when('loaiVb', {
    is: (value: string) => Number(value) === 3,
    then: (schema) => schema.required('Vui lòng chọn mã phí'),
    otherwise: (schema) => schema.notRequired(),
  }),
  hinhThucThanhToan: string(),
});

// Ghi đè hoSoDinhKem thành string[] để TypeScript không suy ra never[]
type CreateSoHoaForm = Omit<InferType<typeof createSchema>, 'hoSoDinhKem'> & {
  hoSoDinhKem: string[];
};

// parent có giá trị => đang "Thêm" văn bản con; không có => "Tạo" văn bản gốc
export function CreateSoHoa({ handleClose, parent }: CreateSoHoaProps) {
  const queryClient = useQueryClient();
  const { open, closeModal, openModal } = useModal();

  const isAddChild = Boolean(parent?.id);

  // Các file XML hoá đơn của phiếu đề xuất này (lưu khi bấm "Tạo")
  const [xmlFiles, setXmlFiles] = useState<File[]>([]);

  const {
    formState: { errors },
    handleSubmit,
    register,
    watch,
    setValue,
    control,
  } = useForm<CreateSoHoaForm>({
    defaultValues: {
      parentId: parent?.id ? String(parent.id) : '',
      loaiVb: '',
      hoSoDinhKem: [],
      soVb: '',
      soVbName: '',
      ngayVb: '',
      noiDung: '',
      ngayKy: '',
      boPhan: '',
      maPhi: '',
      hinhThucThanhToan: '',
    },
    // Ép kiểu vì yup suy ra khoá bắt buộc, còn form khai báo khoá tuỳ chọn
    resolver: yupResolver(createSchema) as unknown as Resolver<CreateSoHoaForm>,
    mode: 'onTouched',
  });

  const { data: dataBp = [] } = useBoPhan();

  const { data: dataDinhKem = [], isLoading: isLoadingDinhKem } = useDmHoSoDinhKem();

  const { data: dataDmLoaiVb = [] } = useQuery({
    queryKey: ['dataDmLoaiVb'],
    queryFn: getAllDmLoaiVB,
  });

  const { data: dataMaPhi = [] } = useQuery({
    queryKey: ['dataMaPhi'],
    queryFn: getAllDmmp,
  });

  // Dữ liệu có dạng { id, name, status } nên đổi sang { id, name }
  const dinhKemOptions: { id: string; name: string }[] = (dataDinhKem as unknown as HoSoDinhKem[])
    .filter((item) => item.status)
    .map((item) => ({ id: String(item.id), name: item.name }));

  const selectedDinhKem = watch('hoSoDinhKem');

  const { mutate, isPending } = useMutation({
    mutationFn: async (value: CreataSoHoaPayload) => {
      const created = await createSoHoa({
        ...value,
        noiDung: capitalizeFirstLetterFirst(value.noiDung),
      });

      // Không có XML thì xong
      if (!xmlFiles.length) return null;

      // Một phiếu đề xuất nhiều hoá đơn: gắn tất cả file XML vào phiếu vừa tạo
      const id = created?.data?.id;
      try {
        return await importXmlSoHoa({
          files: xmlFiles,
          dataSoHoaId: id,
          ptThanhToan: value.hinhThucThanhToan,
        });
      } catch (e) {
        return {
          tong: xmlFiles.length,
          thanhCong: 0,
          trung: 0,
          loi: xmlFiles.length,
          loiChung: String(e),
        };
      }
    },
    onError: (error) => {
      showAlert({ type: 'error', message: String(error) });
    },
    onSuccess: (ketQua) => {
      if (!ketQua) {
        showAlert({ type: 'success', message: 'Thành công' });
      } else {
        const coVanDe = ketQua.trung > 0 || ketQua.loi > 0;
        showAlert({
          type: coVanDe ? 'error' : 'success',
          message: `Đã tạo phiếu. Hoá đơn XML: thêm ${ketQua.thanhCong}, trùng ${ketQua.trung}, lỗi ${ketQua.loi}${
            ketQua.loiChung ? ` (${ketQua.loiChung})` : ''
          }`,
        });
      }
      handleClose();
      queryClient.invalidateQueries({
        queryKey: ['dataSoHoa'],
      });
    },
  });

  const isPhieuDeXuat = Number(watch('loaiVb')) === 3;

  const handleFormSubmit: SubmitHandler<CreateSoHoaForm> = (values) => {
    const { maPhi, hinhThucThanhToan, parentId, boPhan, ...rest } = values;

    mutate({
      ...rest,
      // Thêm văn bản con: gửi parentId, không gửi bộ phận. Tạo gốc: gửi bộ phận.
      ...(parentId ? { parentId } : { boPhan }),
      // Chỉ phiếu đề xuất mới gửi mã phí và hình thức thanh toán
      ...(isPhieuDeXuat ? { maPhi, hinhThucThanhToan } : {}),
    });
  };

  return (
    <>
      <form onSubmit={handleSubmit(handleFormSubmit)}>
        <DialogTitle>{isAddChild ? 'Thêm văn bản con' : 'Tạo'}</DialogTitle>
        <DialogContent>
          {/* Chỉ hiện khi thêm văn bản con, chỉ đọc */}
          {isAddChild && (
            <FormField label="Thuộc văn bản">
              <TextField
                variant="standard"
                fullWidth
                disabled
                value={[parent?.dmLoaiVb?.name, parent?.soVb].filter(Boolean).join(' - ')}
              />
            </FormField>
          )}

          <SelectWithAdd
            label="Loại văn bản"
            data={dataDmLoaiVb}
            value={watch('loaiVb')}
            onChange={(val) => {
              setValue('loaiVb', val, { shouldValidate: true });
              if (Number(val) !== 3) {
                setValue('maPhi', '');
                setValue('hinhThucThanhToan', '');
                setXmlFiles([]);
              }
            }}
            onOpen={() => openModal('loaiVb')}
            error={errors.loaiVb?.message}
            showAddButton={false}
          />

          <FormField label="Hồ sơ đính kèm">
            <Autocomplete
              multiple
              fullWidth
              options={dinhKemOptions}
              loading={isLoadingDinhKem}
              getOptionLabel={(option) => option.name}
              isOptionEqualToValue={(option, value) => option.id === value.id}
              value={dinhKemOptions.filter((item) => selectedDinhKem.includes(item.id))}
              onChange={(_, options) => {
                setValue(
                  'hoSoDinhKem',
                  options.map((o) => o.id),
                  { shouldValidate: true, shouldTouch: true }
                );
              }}
              renderInput={(params) => (
                <TextField
                  {...params}
                  variant="standard"
                  placeholder="Chọn hồ sơ đính kèm"
                  error={!!errors.hoSoDinhKem}
                  helperText={errors.hoSoDinhKem?.message as string}
                />
              )}
            />
          </FormField>

          {!isPhieuDeXuat && (
            <FormField label="Số văn bản">
              <TextField
                variant="standard"
                fullWidth
                {...register('soVb')}
                error={!!errors.soVb}
                helperText={errors.soVb?.message}
              />
            </FormField>
          )}

          {isPhieuDeXuat && (
            <>
              <SelectWithAdd
                label="Mã phí"
                data={dataMaPhi}
                value={watch('maPhi')}
                onChange={(val) =>
                  setValue('maPhi', val, {
                    shouldValidate: true,
                  })
                }
                onOpen={() => openModal('maPhi')}
                error={errors.maPhi?.message}
                showAddButton={false}
              />

              <SelectWithAdd
                label="Hình thức thanh toán"
                data={[
                  {
                    id: 'tm',
                    name: 'Tiền mặt',
                  },
                  {
                    id: 'ck',
                    name: 'Chuyển khoản',
                  },
                ]}
                value={watch('hinhThucThanhToan')}
                onChange={(val) =>
                  setValue('hinhThucThanhToan', val, {
                    shouldValidate: true,
                  })
                }
                onOpen={() => openModal('hinhThucThanhToan')}
                showAddButton={false}
              />

              <FormField label="Hoá đơn XML">
                {xmlFiles.length === 0 ? (
                  <Typography variant="body2" sx={{ color: 'text.secondary' }}>
                    Chưa có. Bấm &quot;Import XML&quot; để thêm nhiều hoá đơn.
                  </Typography>
                ) : (
                  <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 0.5 }}>
                    {xmlFiles.map((x) => (
                      <Chip
                        key={`${x.name}|${x.size}`}
                        size="small"
                        label={x.name}
                        onDelete={() =>
                          setXmlFiles((cu) =>
                            cu.filter((y) => !(y.name === x.name && y.size === x.size))
                          )
                        }
                      />
                    ))}
                  </Box>
                )}
              </FormField>
            </>
          )}

          <FormField label="Ngày văn bản">
            <Controller
              name="ngayVb"
              control={control}
              render={({ field }) => (
                <DatePicker
                  format="dd/MM/yyyy"
                  dayOfWeekFormatter={(date) => {
                    const day = date.getDay();
                    return day === 0 ? 'CN' : String(day + 1);
                  }}
                  // Parse theo giờ local để không bị lệch ngày do múi giờ
                  value={field.value ? new Date(`${field.value}T00:00:00`) : null}
                  onChange={(date) =>
                    field.onChange(
                      date && !Number.isNaN(date.getTime()) ? format(date, 'yyyy-MM-dd') : ''
                    )
                  }
                  slotProps={{
                    textField: {
                      variant: 'standard',
                      fullWidth: true,
                      error: !!errors.ngayVb,
                      helperText: errors.ngayVb?.message,
                    },
                  }}
                />
              )}
            />
          </FormField>

          <FormField label="Ngày ký văn bản">
            <Controller
              name="ngayKy"
              control={control}
              render={({ field }) => (
                <DatePicker
                  format="dd/MM/yyyy"
                  dayOfWeekFormatter={(date) => {
                    const day = date.getDay();
                    return day === 0 ? 'CN' : String(day + 1);
                  }}
                  value={field.value ? new Date(`${field.value}T00:00:00`) : null}
                  onChange={(date) =>
                    field.onChange(
                      date && !Number.isNaN(date.getTime()) ? format(date, 'yyyy-MM-dd') : ''
                    )
                  }
                  slotProps={{
                    textField: {
                      variant: 'standard',
                      fullWidth: true,
                      error: !!errors.ngayKy,
                      helperText: errors.ngayKy?.message,
                    },
                  }}
                />
              )}
            />
          </FormField>

          <FormField label="Nội dung">
            <TextField
              variant="standard"
              fullWidth
              error={!!errors.noiDung}
              {...register('noiDung')}
              helperText={errors.noiDung?.message}
            />
          </FormField>

          {/* Văn bản con kế thừa bộ phận của cha nên không cần chọn */}
          {!isAddChild && (
            <SelectWithAdd
              label="Bộ phận"
              data={dataBp}
              value={watch('boPhan')}
              onChange={(val) => setValue('boPhan', val, { shouldValidate: true })}
              onOpen={() => openModal('bp')}
              error={errors.boPhan?.message}
              showAddButton={false}
            />
          )}
        </DialogContent>

        <DialogActions>
          {isPhieuDeXuat && (
            <Button variant="outlined" onClick={() => openModal('importXml')}>
              Import XML{xmlFiles.length ? ` (${xmlFiles.length})` : ''}
            </Button>
          )}
          <Button color="inherit" onClick={handleClose} disabled={isPending}>
            Huỷ
          </Button>
          <Button type="submit" color="primary" variant="contained" disabled={isPending}>
            {isPending ? 'Đang lưu...' : isAddChild ? 'Thêm' : 'Tạo'}
          </Button>
        </DialogActions>
      </form>

      <ModalManager open={!!open} handleClose={closeModal}>
        {open === 'bp' && <CreateBoPhan handleClose={closeModal} />}
        {open === 'loaiVb' && <CreateBoPhan handleClose={closeModal} />}
        {open === 'importXml' && (
          <ImportXmlSoHoa
            handleClose={closeModal}
            files={xmlFiles}
            onConfirm={(files) => {
              setXmlFiles(files);
              closeModal();
            }}
          />
        )}
      </ModalManager>
    </>
  );
}
