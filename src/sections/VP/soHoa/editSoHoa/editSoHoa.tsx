import type { Resolver } from 'react-hook-form';

import { format } from 'date-fns';
import { object, string } from 'yup';
import { useMemo, useState } from 'react';
import { yupResolver } from '@hookform/resolvers/yup';
import { useForm, Controller } from 'react-hook-form';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';

import { DatePicker } from '@mui/x-date-pickers/DatePicker';
import { Button, TextField, DialogTitle, DialogContent, DialogActions } from '@mui/material';

import { useMaPhi, useBoPhan, useDmLoaiVb } from 'src/routes/hooks/getDsApi';

import {
  editSoHoa,
  getXmlSoHoa,
  xoaXmlSoHoa,
  themChiPhiTay,
  importXmlSoHoa,
} from 'src/apis/soHoa';

import { showAlert } from 'src/components/alert';
import { useModal, ModalManager } from 'src/components/modal';
import { FormField, SelectWithAdd } from 'src/components/form';

import { vietHoaDau } from '../utils';
import { ThemChiPhiTay } from '../chiPhiTay';
import { ImportXmlSoHoa } from '../importXml';
import { HoaDonXmlList } from './hoaDonXmlList';
import { HoSoDinhKemSelect } from '../hoSoDinhKem/HoSoDinhKemSelect';

import type { EditSoHoaProps } from './type';
import type { KhoanTay } from '../chiPhiTay';
import type { HoaDonXml } from './hoaDonXmlList';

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
  const { open, openModal, closeModal } = useModal();

  // Thay đổi hoá đơn XML và khoản nhập tay đang chờ, lưu khi bấm "Cập nhật"
  const [xmlFiles, setXmlFiles] = useState<File[]>([]);
  const [xoaIds, setXoaIds] = useState<number[]>([]);
  const [khoanTay, setKhoanTay] = useState<KhoanTay[]>([]);

  // Hình thức thanh toán lưu ở các hoá đơn XML nên chỉ sửa được khi phiếu có hoá đơn
  const { data: hoaDon = [] } = useQuery<HoaDonXml[]>({
    queryKey: ['xmlSoHoa', row.id],
    queryFn: () => getXmlSoHoa(row.id),
    enabled: laLoai3,
  });
  const [hinhThucMoi, setHinhThucMoi] = useState<string | null>(null);
  const [loiHinhThuc, setLoiHinhThuc] = useState('');
  const hinhThuc = hinhThucMoi ?? hoaDon.find((x) => x.ptThanhToan)?.ptThanhToan ?? '';
  const hoaDonCon = hoaDon.filter((x) => !xoaIds.includes(x.id));
  const coHoaDon = xmlFiles.length > 0 || khoanTay.length > 0 || hoaDonCon.length > 0;
  // Ngày và số tiền đã có, để nhắc khi nhập trùng một khoản
  const ngayTien = (ds: HoaDonXml[]) =>
    ds.map((x) => ({ ngay: cat10(x.ngayHd), tongTien: Number(x.tongTien ?? 0) }));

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
  const { data: dataMaPhi = [] } = useMaPhi();

  const selectedDinhKem = watch('hoSoDinhKem');

  const { mutate, isPending } = useMutation({
    mutationFn: async (values: EditSoHoaForm) => {
      await editSoHoa({
        id: row.id,
        soVb: values.soVb,
        ngayVb: values.ngayVb,
        ngayKy: values.ngayKy,
        noiDung: vietHoaDau(values.noiDung),
        hoSoDinhKem: values.hoSoDinhKem,
        // Văn bản con không gửi bộ phận; phiếu đề xuất mới gửi mã phí
        ...(coCha ? {} : { boPhan: values.boPhan }),
        ...(laLoai3 ? { maPhi: values.maPhi, hinhThucThanhToan: hinhThuc } : {}),
      });
      if (!laLoai3) return null;

      try {
        // Xoá trước rồi mới thêm, để thay được file của cùng một hoá đơn
        if (xoaIds.length) await xoaXmlSoHoa({ dataSoHoaId: row.id, ids: xoaIds });
        if (khoanTay.length) {
          await themChiPhiTay({ dataSoHoaId: row.id, ptThanhToan: hinhThuc, ds: khoanTay });
          // Lưu xong thì bỏ khỏi danh sách chờ, để bấm lại không bị thêm hai lần
          setKhoanTay([]);
        }
        if (!xmlFiles.length) return null;
        return await importXmlSoHoa({
          files: xmlFiles,
          dataSoHoaId: row.id,
          ptThanhToan: hinhThuc,
        });
      } catch (e) {
        // Giữ form mở để bấm "Cập nhật" lại
        throw new Error(`Đã lưu phiếu nhưng chưa lưu xong hoá đơn, chi phí: ${e}`);
      }
    },
    onSuccess: (ketQua) => {
      const coVanDe = !!ketQua && (ketQua.trung > 0 || ketQua.loi > 0);
      showAlert({
        type: coVanDe ? 'error' : 'success',
        message: ketQua
          ? `Đã cập nhật phiếu. Hoá đơn XML: thêm ${ketQua.thanhCong}, trùng ${ketQua.trung}, lỗi ${ketQua.loi}`
          : 'Cập nhật thành công',
      });
      handleClose();
    },
    onSettled: () => {
      queryClient.invalidateQueries({ queryKey: ['dataSoHoa'] });
      queryClient.invalidateQueries({ queryKey: ['xmlSoHoa', row.id] });
      queryClient.invalidateQueries({ queryKey: ['baoCaoChiPhi'] });
    },
    onError: (error) => {
      showAlert({
        type: 'error',
        message: typeof error === 'string' ? error : (error as Error)?.message || 'Cập nhật lỗi',
      });
    },
  });

  return (
    <>
      <form
        onSubmit={handleSubmit((values) => {
          if (laLoai3 && coHoaDon && !hinhThuc) {
            setLoiHinhThuc('Vui lòng chọn hình thức thanh toán');
            return;
          }
          mutate(values);
        })}
      >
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

          <HoSoDinhKemSelect
            loaiVbId={row.dmLoaiVbId}
            value={selectedDinhKem}
            // Hồ sơ đang gắn luôn hiện trong danh sách, dù đã ngưng hoặc thuộc loại khác
            kemIds={dinhKemHienCo.map((d) => String(d.dinhKemId))}
            // Hồ sơ đã có file thì không bỏ được
            giuLai={dinhKemDaCoFile}
            helperText={
              dinhKemDaCoFile.length > 0 ? 'Hồ sơ đã có file thì không bỏ được' : undefined
            }
            onChange={(ids) =>
              setValue('hoSoDinhKem', ids, { shouldValidate: true, shouldTouch: true })
            }
          />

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

          {laLoai3 && coHoaDon && (
            <SelectWithAdd
              label="Hình thức thanh toán"
              data={[
                { id: 'tm', name: 'Tiền mặt' },
                { id: 'ck', name: 'Chuyển khoản' },
              ]}
              value={hinhThuc}
              onChange={(val) => {
                setHinhThucMoi(val);
                setLoiHinhThuc('');
              }}
              onOpen={() => {}}
              error={loiHinhThuc}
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

          {/* Hoá đơn XML và chi phí nhập tay của phiếu đề xuất: xem, thêm, xoá */}
          {laLoai3 && (
            <HoaDonXmlList
              dataSoHoaId={row.id}
              xoaIds={xoaIds}
              onDoiXoa={(id) =>
                setXoaIds((cu) => (cu.includes(id) ? cu.filter((x) => x !== id) : [...cu, id]))
              }
              xmlFiles={xmlFiles}
              onBoFile={(f) => setXmlFiles((cu) => cu.filter((x) => x !== f))}
              onThem={() => openModal('importXml')}
              khoanTay={khoanTay}
              onBoTay={(k) => setKhoanTay((cu) => cu.filter((x) => x !== k))}
              onThemTay={() => openModal('chiPhiTay')}
              disabled={isPending}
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

      <ModalManager open={open === 'importXml'} handleClose={closeModal}>
        <ImportXmlSoHoa
          handleClose={closeModal}
          files={xmlFiles}
          nutLuu="Cập nhật"
          choXoaIds={xoaIds}
          khoanTay={[...ngayTien(hoaDonCon.filter((x) => !x.tenFile)), ...khoanTay]}
          onConfirm={(files) => {
            setXmlFiles(files);
            closeModal();
          }}
        />
      </ModalManager>

      <ModalManager open={open === 'chiPhiTay'} handleClose={closeModal}>
        <ThemChiPhiTay
          handleClose={closeModal}
          daCo={[...ngayTien(hoaDonCon), ...khoanTay]}
          xmlFiles={xmlFiles}
          nutLuu="Cập nhật"
          onThem={(k) => {
            setKhoanTay((cu) => [...cu, k]);
            closeModal();
          }}
        />
      </ModalManager>
    </>
  );
}
