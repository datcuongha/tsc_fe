import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';

import { TextField, Autocomplete, createFilterOptions } from '@mui/material';

import { hasPermission } from 'src/routes/authGuard';

import { getDmHoSoDinhKem, themDmHoSoDinhKem } from 'src/apis/soHoa';

import { FormField } from 'src/components/form';
import { showAlert } from 'src/components/alert';

// ----------------------------------------------------------------------

type Option = { id: string; name: string };
type DongDm = { id: number | string; name: string; status?: boolean };

const ID_MOI = '__new__';
const filter = createFilterOptions<Option>();

// Viết hoa chữ cái đầu: "hoá đơn gtgt" -> "Hoá đơn gtgt"
const VietHoaDau = (text: string) => text.charAt(0).toLocaleUpperCase('vi') + text.slice(1);

export type HoSoDinhKemSelectProps = {
  // Loại văn bản đang chọn (id dmLoaiVb). Chưa chọn thì ô bị khoá
  loaiVbId?: string | number | null;
  // Các id hồ sơ đã chọn
  value: string[];
  onChange: (ids: string[]) => void;
  // Form sửa: id đang gắn vào văn bản, luôn có trong danh sách dù đã ngưng hoặc thuộc loại khác
  kemIds?: string[];
  // Form sửa: id đã có file thì không bỏ được
  giuLai?: string[];
  error?: string;
  helperText?: string;
};

export function HoSoDinhKemSelect({
  loaiVbId,
  value,
  onChange,
  kemIds = [],
  giuLai = [],
  error,
  helperText,
}: HoSoDinhKemSelectProps) {
  const queryClient = useQueryClient();
  // Không có quyền thì chỉ chọn được hồ sơ có sẵn
  const duocThem = hasPermission('SO_HOA_HO_SO_CREATE');
  const coLoai = !!loaiVbId && Number(loaiVbId) > 0;

  const { data = [], isLoading } = useQuery({
    queryKey: ['dmHoSoDinhKem', String(loaiVbId ?? ''), kemIds.join(',')],
    queryFn: () => getDmHoSoDinhKem(loaiVbId, kemIds),
    enabled: coLoai,
  });

  const options: Option[] = (data as DongDm[]).map((d) => ({ id: String(d.id), name: d.name }));

  const { mutateAsync: themMoi, isPending: dangThem } = useMutation({
    mutationFn: themDmHoSoDinhKem,
  });

  const handleChange = async (_: unknown, chon: Option[]) => {
    const moi = chon.find((o) => o.id === ID_MOI);
    let ids = chon.filter((o) => o.id !== ID_MOI).map((o) => o.id);

    if (moi) {
      try {
        const created = await themMoi({ name: moi.name, loaiVbId: Number(loaiVbId) });
        // Tải lại danh sách để hồ sơ vừa thêm hiện thành chip
        await queryClient.invalidateQueries({ queryKey: ['dmHoSoDinhKem'] });
        ids = [...ids, String(created.id)];
      } catch (e) {
        showAlert({ type: 'error', message: String(e) });
      }
    }

    // Hồ sơ đã có file luôn được giữ lại
    onChange([...new Set([...ids, ...giuLai])]);
  };

  return (
    <FormField label="Hồ sơ đính kèm">
      <Autocomplete
        multiple
        fullWidth
        // Gõ tên chưa có thì dòng "+ Thêm" tự được chọn sẵn, bấm Enter là thêm
        autoHighlight
        disabled={!coLoai}
        options={options}
        loading={isLoading || dangThem}
        getOptionLabel={(o) => o.name}
        isOptionEqualToValue={(o, v) => o.id === v.id}
        value={options.filter((o) => value.includes(o.id))}
        noOptionsText={duocThem ? 'Chưa có hồ sơ nào, gõ tên để thêm' : 'Không có hồ sơ nào'}
        loadingText="Đang tải..."
        filterOptions={(opts, params) => {
          const filtered = filter(opts, params);
          const ten = params.inputValue.trim().replace(/\s+/g, ' ');
          const daCo = opts.some((o) => o.name.toLowerCase() === ten.toLowerCase());
          // Có quyền thêm và gõ tên chưa có trong danh sách thì thêm một dòng "+ Thêm ..."
          if (duocThem && ten && !daCo) filtered.push({ id: ID_MOI, name: VietHoaDau(ten) });
          return filtered;
        }}
        renderOption={(props, option) => {
          const { key, ...rest } = props as typeof props & { key: string };
          return (
            <li key={key} {...rest}>
              {option.id === ID_MOI ? `+ Thêm "${option.name}"` : option.name}
            </li>
          );
        }}
        onChange={handleChange}
        renderInput={(params) => (
          <TextField
            {...params}
            variant="standard"
            placeholder={
              !coLoai
                ? 'Chọn loại văn bản trước'
                : duocThem
                  ? 'Chọn, hoặc gõ tên mới rồi bấm "+ Thêm"'
                  : 'Chọn hồ sơ đính kèm'
            }
            error={!!error}
            helperText={error ?? helperText}
          />
        )}
      />
    </FormField>
  );
}
