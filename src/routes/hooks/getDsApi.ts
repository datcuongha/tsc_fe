import type { Option } from 'src/components/form/type';
import type { KhoiPros } from 'src/sections/boPhan/createBp';
import type { UserProps } from 'src/sections/user/user-table-row';
import type { SoHoaProps } from 'src/sections/VP/soHoa/soHoa-table-row';
import type { DanhMucProps } from 'src/sections/trungTam/tongHopDM/dmhh/danhMuc-table-row';

import { useQuery } from '@tanstack/react-query';

import { getAllUser } from 'src/apis/user';
import { getDataRole } from 'src/apis/role';
import { getAllSoHoa } from 'src/apis/soHoa';
import { getAllBp, getAllKhoi } from 'src/apis/boPhan';
import { getAllDmmp, getAllDmhh, getAllDmLoaiVB, getAllHoSoDinhKem } from 'src/apis/danhMuc';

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
export const useMaPhi = makeHook<Option>('dataMaPhi', getAllDmmp);
export const useDmLoaiVb = makeHook<Option>('dataDmLoaiVb', getAllDmLoaiVB);
export const useDmHoSoDinhKem = makeHook<Option>('dataDmHoSoDinhKem', getAllHoSoDinhKem);

// Có phân trang
export const useDmhh = makeHook<DanhMucProps>('dataDmhh', getAllDmhh);
export const useSoHoa = makeHook<SoHoaProps>('dataSoHoa', getAllSoHoa);
