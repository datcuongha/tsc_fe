import type { Resolver } from 'react-hook-form';

import { useMemo } from 'react';
import { format } from 'date-fns';
import { object, string } from 'yup';
import { yupResolver } from '@hookform/resolvers/yup';
import { useForm, Controller } from 'react-hook-form';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';

import { DatePicker } from '@mui/x-date-pickers/DatePicker';
import {
  Button,
  TextField,
  DialogTitle,
  Autocomplete,
  DialogContent,
  DialogActions,
} from '@mui/material';

import { useBoPhan, useDmLoaiVb, useDmHoSoDinhKem } from 'src/routes/hooks/getDsApi';

import { editSoHoa } from 'src/apis/soHoa';
import { getAllDmmp } from 'src/apis/danhMuc';

import { FormField, SelectWithAdd } from 'src/components/form';
import { showAlert, capitalizeFirstLetterFirst } from 'src/components/alert';

import type { EditSoHoaProps } from './type';

// ----------------------------------------------------------------------

type EditSoHoaForm = {
  boPhan: string;
  soVb: string;
  ngayVb: string;
  ngayKy: string;
  noiDung: string;
  maPhi: string;
  hoSoDinhKem: string[];
};

// Danh mục hồ sơ đính kèm (dạng { id, name, status })
type HoSoDinhKem = { id: number | string; name: string; status?: boolean };

// Dòng văn bản từ getAllSoHoa. Khai báo riêng các trường form dùng để không phụ thuộc file type
type RowSoHoa = {
  id: number;
  dmLoaiVbId?: number | string | null;
  parentId?: number | null;
  boPhanId?: number | null;
  boPhan?: { id: number; name?: string } | null;
  soVb?: string | null;
  ngayVb?: string | null;
  ngayKy?: string | null;
  noiDung?: string | null;
  dmMaPhi?: { id: number; maPhi?: number | null } | null;
  parent?: { soVb?: string | null; dmLoaiVb?: { name?: string } | null } | null;
  soHoaDinhKem?: { dinhKemId: number | string; file?: string | null }[];
};

// Ngày dạng ISO (2026-12-23T00:00:00.000Z) -> 2026-12-23
const cat10 = (v?: string | null) => (v ? String(v).slice(0, 10) : '');

export function EditSoHoa({ handleClose, rowSelect }: EditSoHoaProps) {
  const queryClient = useQueryClient();
  const row = rowSelect as unknown as RowSoHoa;

  const laLoai3 = Number(row.dmLoaiVbId) === 3;
  // Văn bản con luôn theo bộ phận của văn bản cha nên không cho đổi
  const coCha = Boolean(row.parentId);

  // Hồ sơ đính kèm hiện có của văn bản; dòng đã có file thì không bỏ được
  const dinhKemHienCo = row.soHoaDinhKem ?? [];
  const dinhKemDaCoFile = dinhKemHienCo.filter((d) => !!d.file).map((d) => String(d.dinhKemId));

  const schema = useMemo(
    () =>
      object({
        boPhan: string().notRequired(),
        soVb: laLoai3 ? string().notRequired() : string().required('Không để trống số văn bản'),
        ngayVb: string().required('Vui chọn ngày văn bản'),
        ngayKy: string().notRequired(),
        noiDung: string().required('Vui lòng nhập nội dung văn bản'),
        maPhi: laLoai3 ? string().required('Vui lòng chọn mã phí') : string().notRequired(),
      }),
    [laLoai3]
  );

  const {
    formState: { errors },
    handleSubmit,
    register,
    watch,
    setValue,
    control,
  } = useForm<EditSoHoaForm>({
    defaultValues: {
      boPhan: String(row.boPhanId ?? row.boPhan?.id ?? ''),
      soVb: row.soVb ?? '',
      ngayVb: cat10(row.ngayVb),
      ngayKy: cat10(row.ngayKy),
      noiDung: row.noiDung ?? '',
      // Phiếu đề xuất: mã phí hiện tại (id dòng dmMaPhi, giống lúc tạo)
      maPhi: String(row.dmMaPhi?.id ?? ''),
      hoSoDinhKem: dinhKemHienCo.map((d) => String(d.dinhKemId)),
    },
    resolver: yupResolver(schema) as unknown as Resolver<EditSoHoaForm>,
    mode: 'onTouched',
  });

  const { data: dataBp = [] } = useBoPhan();
  const { data: dataDmLoaiVb = [] } = useDmLoaiVb();
  const { data: dataDinhKem = [], isLoading: isLoadingDinhKem } = useDmHoSoDinhKem();
  const { data: dataMaPhi = [] } = useQuery({
    queryKey: ['dataMaPhi'],
    queryFn: getAllDmmp,
  });

  const selectedDinhKem = watch('hoSoDinhKem');

  // Giữ cả hồ sơ đang gắn (kể cả đã ngưng dùng) để không bị mất khỏi danh sách chọn
  const dinhKemOptions: { id: string; name: string }[] = (dataDinhKem as unknown as HoSoDinhKem[])
    .filter((item) => item.status || selectedDinhKem.includes(String(item.id)))
    .map((item) => ({ id: String(item.id), name: item.name }));

  const { mutate, isPending } = useMutation({
    mutationFn: (values: EditSoHoaForm) =>
      editSoHoa({
        id: row.id,
        soVb: values.soVb,
        ngayVb: values.ngayVb,
        ngayKy: values.ngayKy,
        noiDung: capitalizeFirstLetterFirst(values.noiDung),
        hoSoDinhKem: values.hoSoDinhKem,
        // Văn bản con không gửi bộ phận; phiếu đề xuất mới gửi mã phí
        ...(coCha ? {} : { boPhan: values.boPhan }),
        ...(laLoai3 ? { maPhi: values.maPhi } : {}),
      }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['dataSoHoa'] });
      showAlert({ type: 'success', message: 'Cập nhật thành công' });
      handleClose();
    },
    onError: (error) => {
      showAlert({
        type: 'error',
        message: typeof error === 'string' ? error : (error as Error)?.message || 'Cập nhật lỗi',
      });
    },
  });

  return (
    <form onSubmit={handleSubmit((values) => mutate(values))}>
      <DialogTitle>Cập nhật</DialogTitle>

      <DialogContent>
        {/* Văn bản con: chỉ đọc, cho biết đang thuộc văn bản nào */}
        {coCha && (
          <FormField label="Thuộc văn bản">
            <TextField
              variant="standard"
              fullWidth
              disabled
              value={[row.parent?.dmLoaiVb?.name, row.parent?.soVb].filter(Boolean).join(' - ')}
            />
          </FormField>
        )}

        {/* Loại văn bản chỉ để xem, không cho đổi */}
        <SelectWithAdd
          label="Loại văn bản"
          data={dataDmLoaiVb}
          value={String(row.dmLoaiVbId ?? '')}
          onChange={() => {}}
          onOpen={() => {}}
          showAddButton={false}
          disabled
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
              // Hồ sơ đã có file không bỏ được: luôn giữ lại
              const ids = [...new Set([...options.map((o) => o.id), ...dinhKemDaCoFile])];
              setValue('hoSoDinhKem', ids, { shouldValidate: true, shouldTouch: true });
            }}
            renderInput={(params) => (
              <TextField
                {...params}
                variant="standard"
                placeholder="Chọn hồ sơ đính kèm"
                helperText={
                  dinhKemDaCoFile.length > 0 ? 'Hồ sơ đã có file thì không bỏ được' : undefined
                }
              />
            )}
          />
        </FormField>

        {!laLoai3 && (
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

        {laLoai3 && (
          <SelectWithAdd
            label="Mã phí"
            data={dataMaPhi}
            value={watch('maPhi')}
            onChange={(val) => setValue('maPhi', val, { shouldValidate: true })}
            onOpen={() => {}}
            error={errors.maPhi?.message}
            showAddButton={false}
          />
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

        {/* Văn bản con kế thừa bộ phận của cha nên không hiện */}
        {!coCha && (
          <SelectWithAdd
            label="Bộ phận"
            data={dataBp}
            value={watch('boPhan')}
            onChange={(val) => setValue('boPhan', val, { shouldValidate: true })}
            onOpen={() => {}}
            error={errors.boPhan?.message}
            showAddButton={false}
          />
        )}
      </DialogContent>

      <DialogActions>
        <Button color="inherit" onClick={handleClose} disabled={isPending}>
          Huỷ
        </Button>
        <Button type="submit" color="primary" variant="contained" disabled={isPending}>
          {isPending ? 'Đang lưu...' : 'Cập nhật'}
        </Button>
      </DialogActions>
    </form>
  );
}
