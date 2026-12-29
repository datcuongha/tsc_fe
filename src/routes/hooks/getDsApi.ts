import type { Option } from 'src/components/form/type';
import type { KhoiPros } from 'src/sections/boPhan/createBp';
import type { UserProps } from 'src/sections/user/user-table-row';
import type { SoHoaProps } from 'src/sections/VP/soHoa/soHoa-table-row';
import type { DmMaPhiProps } from 'src/sections/VP/danhMuc/danhMucMaPhi/dmMaPhi-table-row';
import type { DanhMucProps } from 'src/sections/trungTam/tongHopDM/dmhh/danhMuc-table-row';
import type { DmLoaiVBProps } from 'src/sections/VP/danhMuc/danhMucLoaiVB/dmLoaiVB-table-row';

import { useQuery } from '@tanstack/react-query';

import { getAllUser } from 'src/apis/user';
import { getAllSoHoa } from 'src/apis/soHoa';
import { getPhieuById } from 'src/apis/datHang';
import { getMyReports } from 'src/apis/dashboardAdmin';
import { getAllBp, getAllKhoi } from 'src/apis/boPhan';
import { getDataRole, getVaiTroPhanQuyen } from 'src/apis/role';
import { getAllPq, getQuyenUser, getPhamViXem } from 'src/apis/phanQuyen';
import {
  getAllKho,
  getAllDmmp,
  getAllDmhh,
  getAllDmLoaiVB,
  getAllHoSoDinhKem,
} from 'src/apis/danhMuc';

// Lấy ra mảng dù API trả [] hay { content | data | items: [] }
const toArray = (v: any): any[] =>
  Array.isArray(v) ? v : v ? toArray(v.content ?? v.data ?? v.items) : [];

const makeHook =
  <T>(key: string, fn: (params?: any) => Promise<any>) =>
  (params?: Record<string, unknown>) => {
    const { data, isLoading, isFetching } = useQuery({
      queryKey: params ? [key, params] : [key],
      queryFn: () => fn(params),
      staleTime: params ? 0 : 5 * 60 * 1000,
      placeholderData: (previous) => previous,
      // KHÔNG có select ở đây
    });

    const content = toArray(data) as T[];

    return {
      data: content,
      total: data?.total ?? content.length,
      isLoading,
      isFetching,
    };
  };

// Không phân trang
export const useUsers = makeHook<UserProps>('dataUser', getAllUser);
export const useBoPhan = makeHook<Option>('dataBp', getAllBp);
export const useRole = makeHook<Option>('dataRole', getDataRole);

export const useKhoi = makeHook<KhoiPros>('dataKhoi', getAllKhoi);
export const useMaPhi = makeHook<Option & DmMaPhiProps>('dataMaPhi', getAllDmmp);
export const useDmLoaiVb = makeHook<Option & DmLoaiVBProps>('dataDmLoaiVb', getAllDmLoaiVB);
export const useDmHoSoDinhKem = makeHook<Option>('dataDmHoSoDinhKem', getAllHoSoDinhKem);

// Có phân trang
export const useDmhh = makeHook<DanhMucProps>('dataDmhh', getAllDmhh);
export const useSoHoa = makeHook<SoHoaProps>('dataSoHoa', getAllSoHoa);

// ---------------------------------------------------------------------
// Hook riêng: trả nguyên kết quả của useQuery (data, isLoading, error...).
// Trang tự ghi kiểu dữ liệu, ví dụ usePhanQuyen<Permission>()
// ---------------------------------------------------------------------

// Danh sách kho
export const useKho = () => useQuery<any[]>({ queryKey: ['dmKho'], queryFn: getAllKho });

// Mọi mã quyền. Không đặt staleTime: thêm báo cáo cũng sinh ra mã quyền mới
export const usePhanQuyen = <T = any>() =>
  useQuery<T[]>({ queryKey: ['dataPq'], queryFn: getAllPq });

// Báo cáo người đang đăng nhập được xem
export const useMyReports = () =>
  useQuery<any[]>({
    queryKey: ['myReports'],
    queryFn: getMyReports,
    staleTime: 5 * 60 * 1000,
  });

// Một phiếu đặt hàng, dùng ở hai màn hình duyệt
export const usePhieuDuyet = (id?: string) =>
  useQuery<any>({
    queryKey: ['phieuDuyet', id],
    queryFn: () => getPhieuById(id),
    enabled: !!id,
    retry: false,
  });

// Quyền đã gán cho một vai trò
export const useVaiTroPhanQuyen = <T = any>(vaiTroId?: number | string | null) =>
  useQuery<T>({
    queryKey: ['vaiTroPhanQuyen', vaiTroId],
    queryFn: () => getVaiTroPhanQuyen(Number(vaiTroId)),
    enabled: Boolean(vaiTroId),
  });

// Vai trò + quyền riêng của một người. gcTime 0: mở lại màn hình là lấy mới
export const useQuyenUser = <T = any>(userId: number) =>
  useQuery<T>({
    queryKey: ['quyenUser', userId],
    queryFn: () => getQuyenUser(userId),
    gcTime: 0,
  });

// Phạm vi xem của một người. gcTime 0: mở lại màn hình là lấy mới
export const usePhamViXem = <T = any>(userId: number) =>
  useQuery<T>({
    queryKey: ['phamViXem', userId],
    queryFn: () => getPhamViXem(userId),
    gcTime: 0,
  });
