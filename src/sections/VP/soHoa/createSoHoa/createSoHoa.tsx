import type { InferType } from 'yup';
import type { Resolver, SubmitHandler } from 'react-hook-form';

import { useState } from 'react';
import { format } from 'date-fns';
import { array, object, string } from 'yup';
import { yupResolver } from '@hookform/resolvers/yup';
import { useForm, Controller } from 'react-hook-form';
import { useMutation, useQueryClient } from '@tanstack/react-query';

import { DatePicker } from '@mui/x-date-pickers/DatePicker';
import {
  Box,
  Chip,
  Button,
  TextField,
  Typography,
  DialogTitle,
  DialogContent,
  DialogActions,
} from '@mui/material';

import { useMaPhi, useBoPhan, useDmLoaiVb } from 'src/routes/hooks/getDsApi';

import { createSoHoa, themChiPhiTay, importXmlSoHoa } from 'src/apis/soHoa';

import { showAlert } from 'src/components/alert';
import { useModal, ModalManager } from 'src/components/modal';
import { FormField, SelectWithAdd } from 'src/components/form';

import { CreateBoPhan } from 'src/sections/boPhan/createBp';

import { vietHoaDau } from '../utils';
import { ImportXmlSoHoa } from '../importXml';
import { ChipChiPhiTay, ThemChiPhiTay } from '../chiPhiTay';
import { HoSoDinhKemSelect } from '../hoSoDinhKem/HoSoDinhKemSelect';

import type { KhoanTay } from '../chiPhiTay';
import type { CreateSoHoaProps, CreataSoHoaPayload } from './type';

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
  hinhThucThanhToan: string().when('loaiVb', {
    is: (value: string) => Number(value) === 3,
    then: (schema) => schema.required('Vui lòng chọn hình thức thanh toán'),
    otherwise: (schema) => schema.notRequired(),
  }),
});

// Ghi đè hoSoDinhKem thành string[] để TypeScript không suy ra never[]
type CreateSoHoaForm = Omit<InferType<typeof createSchema>, 'hoSoDinhKem'> & {
  hoSoDinhKem: string[];
};

// parent có giá trị => đang "Thêm" văn bản con; không có => "Tạo" văn bản gốc
export function CreateSoHoa({ handleClose, onCreated, parent }: CreateSoHoaProps) {
  const queryClient = useQueryClient();
  const { open, closeModal, openModal } = useModal();

  const isAddChild = Boolean(parent?.id);

  // Các file XML hoá đơn của phiếu đề xuất này (lưu khi bấm "Tạo")
  const [xmlFiles, setXmlFiles] = useState<File[]>([]);
  // Các khoản chi không có XML, nhập tay
  const [khoanTay, setKhoanTay] = useState<KhoanTay[]>([]);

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

  const { data: dataDmLoaiVb = [] } = useDmLoaiVb();

  const { data: dataMaPhi = [] } = useMaPhi();

  const selectedDinhKem = watch('hoSoDinhKem');

  // Một phiếu đề xuất nhiều hoá đơn: gắn tất cả file XML vào phiếu vừa tạo
  const luuXml = async (dataSoHoaId: number, ptThanhToan?: string) => {
    if (!xmlFiles.length) return null;
    try {
      return await importXmlSoHoa({ files: xmlFiles, dataSoHoaId, ptThanhToan });
    } catch (e) {
      const tong = xmlFiles.length;
      return { tong, thanhCong: 0, trung: 0, loi: tong, loiChung: String(e) };
    }
  };

  const { mutate, isPending } = useMutation({
    mutationFn: async (value: CreataSoHoaPayload) => {
      const created = await createSoHoa({
        ...value,
        noiDung: vietHoaDau(value.noiDung),
      });

      const id = created?.data?.id;

      // Phiếu đã tạo rồi nên lỗi ở đây chỉ báo, không dừng, để không tạo phiếu lần hai
      let loiTay = '';
      if (khoanTay.length) {
        try {
          await themChiPhiTay({
            dataSoHoaId: id,
            ptThanhToan: value.hinhThucThanhToan,
            ds: khoanTay,
          });
        } catch (e) {
          loiTay = String(e);
        }
      }

      return { loiTay, xml: await luuXml(id, value.hinhThucThanhToan) };
    },
    onError: (error) => {
      showAlert({ type: 'error', message: String(error) });
    },
    onSuccess: ({ loiTay, xml }) => {
      const coVanDe = !!loiTay || (!!xml && (xml.trung > 0 || xml.loi > 0));
      showAlert({
        type: coVanDe ? 'error' : 'success',
        message: [
          coVanDe || xml ? 'Đã tạo phiếu.' : 'Thành công',
          xml &&
            `Hoá đơn XML: thêm ${xml.thanhCong}, trùng ${xml.trung}, lỗi ${xml.loi}${
              xml.loiChung ? ` (${xml.loiChung})` : ''
            }.`,
          loiTay &&
            `Chưa lưu được chi phí nhập tay (${loiTay}). Mở "Cập nhật" của phiếu để nhập lại.`,
        ]
          .filter(Boolean)
          .join(' '),
      });
      onCreated?.();
      handleClose();
      queryClient.invalidateQueries({ queryKey: ['dataSoHoa'] });
      queryClient.invalidateQueries({ queryKey: ['baoCaoChiPhi'] });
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
              // Mỗi loại văn bản có danh sách hồ sơ riêng nên bỏ các hồ sơ đã chọn của loại cũ
              setValue('hoSoDinhKem', [], { shouldValidate: true });
              if (Number(val) !== 3) {
                setValue('maPhi', '');
                setValue('hinhThucThanhToan', '');
                setXmlFiles([]);
                setKhoanTay([]);
              }
            }}
            onOpen={() => openModal('loaiVb')}
            error={errors.loaiVb?.message}
            showAddButton={false}
          />

          <HoSoDinhKemSelect
            loaiVbId={watch('loaiVb')}
            value={selectedDinhKem}
            onChange={(ids) =>
              setValue('hoSoDinhKem', ids, { shouldValidate: true, shouldTouch: true })
            }
            error={errors.hoSoDinhKem?.message as string | undefined}
          />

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
                error={errors.hinhThucThanhToan?.message}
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

              <FormField label="Chi phí không hoá đơn">
                {khoanTay.length === 0 ? (
                  <Typography variant="body2" sx={{ color: 'text.secondary' }}>
                    Chưa có. Bấm &quot;Chi phí không hoá đơn&quot; để nhập tay.
                  </Typography>
                ) : (
                  <ChipChiPhiTay
                    ds={khoanTay}
                    onBo={(k) => setKhoanTay((cu) => cu.filter((x) => x !== k))}
                    disabled={isPending}
                  />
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
            <>
              <Button
                variant="outlined"
                onClick={() => openModal('chiPhiTay')}
                disabled={isPending}
              >
                Chi phí không hoá đơn{khoanTay.length ? ` (${khoanTay.length})` : ''}
              </Button>
              <Button
                variant="outlined"
                onClick={() => openModal('importXml')}
                disabled={isPending}
              >
                Import XML{xmlFiles.length ? ` (${xmlFiles.length})` : ''}
              </Button>
            </>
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
            khoanTay={khoanTay}
            onConfirm={(files) => {
              setXmlFiles(files);
              closeModal();
            }}
          />
        )}
        {open === 'chiPhiTay' && (
          <ThemChiPhiTay
            handleClose={closeModal}
            daCo={khoanTay}
            xmlFiles={xmlFiles}
            nutLuu="Tạo"
            onThem={(k) => {
              setKhoanTay((cu) => [...cu, k]);
              closeModal();
            }}
          />
        )}
      </ModalManager>
    </>
  );
}
