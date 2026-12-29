// → cùng thư mục với EditUserPermission.tsx
// Tab "Phạm vi xem tài liệu" trong màn hình phân quyền người dùng.
//  - Khối: thấy mọi bộ phận của khối (bộ phận mới thêm vào khối tự được thấy)
//  - Bộ phận lẻ: thấy thêm từng bộ phận
//  - Thư ký của: thấy luôn các bộ phận sếp được gán và phạm vi xem của sếp
// Tất cả chỉ để XEM. Bộ phận được gán ở màn hình sửa người dùng mới được sửa, xoá.
// Lưu ở đây KHÔNG làm người dùng bị đăng xuất.

import { useState, useEffect } from 'react';
import { useMutation, useQueryClient } from '@tanstack/react-query';

import Box from '@mui/material/Box';
import Alert from '@mui/material/Alert';
import Button from '@mui/material/Button';
import TextField from '@mui/material/TextField';
import Typography from '@mui/material/Typography';
import Autocomplete from '@mui/material/Autocomplete';

import { usePhamViXem } from 'src/routes/hooks/getDsApi';

import { luuPhamViXem } from 'src/apis/phanQuyen';

import { showAlert } from 'src/components/alert';
import { LoadingBackdrop } from 'src/components/loading';

// ----------------------------------------------------------------------

type Khoi = { maKhoi: string; tenKhoi?: string | null };
type BoPhan = { id: number; name?: string | null };
type NguoiDung = { userId: number; fullName?: string | null; userName?: string | null };

type PhamViData = {
  khoi: string[];
  boPhan: number[];
  thuKyCuaId: number | null;
  danhMuc: { khoi: Khoi[]; boPhan: BoPhan[]; nguoiDung: NguoiDung[] };
};

type Props = { userId: number };

const tenKhoi = (k: Khoi) => k.tenKhoi || k.maKhoi;
const tenBoPhan = (b: BoPhan) => b.name || `Bộ phận ${b.id}`;
const tenNguoi = (u: NguoiDung) =>
  [u.fullName, u.userName ? `(${u.userName})` : ''].filter(Boolean).join(' ') || `User ${u.userId}`;

// ----------------------------------------------------------------------

export function PhamViXemTab({ userId }: Props) {
  const queryClient = useQueryClient();

  const [khoi, setKhoi] = useState<string[]>([]);
  const [boPhan, setBoPhan] = useState<number[]>([]);
  const [thuKyCuaId, setThuKyCuaId] = useState<number | null>(null);

  const { data, isLoading } = usePhamViXem<PhamViData>(userId);

  // Điền sẵn phạm vi hiện có
  useEffect(() => {
    if (!data) return;
    setKhoi(data.khoi ?? []);
    setBoPhan(data.boPhan ?? []);
    setThuKyCuaId(data.thuKyCuaId ?? null);
  }, [data]);

  const saveMutation = useMutation({
    mutationFn: () => luuPhamViXem({ userId, khoi, boPhan, thuKyCuaId }),

    onError: (error) => {
      showAlert({
        type: 'error',
        message: error instanceof Error ? error.message : String(error),
      });
    },

    onSuccess: async (result: { message?: string }) => {
      await queryClient.invalidateQueries({ queryKey: ['phamViXem', userId] });
      // Danh sách tài liệu phụ thuộc phạm vi nên tải lại
      await queryClient.invalidateQueries({ queryKey: ['dataSoHoa'] });

      showAlert({ type: 'success', message: result?.message ?? 'Đã lưu phạm vi xem' });
    },
  });

  const dsKhoi = data?.danhMuc.khoi ?? [];
  const dsBoPhan = data?.danhMuc.boPhan ?? [];
  const dsNguoi = data?.danhMuc.nguoiDung ?? [];

  const loading = isLoading || saveMutation.isPending;

  return (
    <Box sx={{ position: 'relative', minHeight: 320 }}>
      <Alert severity="info" sx={{ mb: 3 }}>
        Phạm vi ở đây chỉ để <b>xem</b> tài liệu và mở file. Muốn người này được thêm, sửa, upload
        ở một bộ phận thì gán bộ phận đó ở màn hình <b>Sửa người dùng</b>. Lưu phạm vi xem không làm
        người dùng bị đăng xuất.
      </Alert>

      <Typography variant="subtitle2" sx={{ mb: 1 }}>
        Xem theo khối
      </Typography>
      <Autocomplete
        multiple
        options={dsKhoi}
        value={dsKhoi.filter((k) => khoi.includes(k.maKhoi))}
        getOptionLabel={tenKhoi}
        isOptionEqualToValue={(a, b) => a.maKhoi === b.maKhoi}
        onChange={(_, value) => setKhoi(value.map((k) => k.maKhoi))}
        noOptionsText="Không có khối"
        renderInput={(params) => (
          <TextField
            {...params}
            size="small"
            placeholder="Chọn khối, thấy mọi bộ phận của khối (kể cả bộ phận thêm sau)"
          />
        )}
        sx={{ mb: 3 }}
      />

      <Typography variant="subtitle2" sx={{ mb: 1 }}>
        Xem thêm từng bộ phận
      </Typography>
      <Autocomplete
        multiple
        options={dsBoPhan}
        value={dsBoPhan.filter((b) => boPhan.includes(b.id))}
        getOptionLabel={tenBoPhan}
        isOptionEqualToValue={(a, b) => a.id === b.id}
        onChange={(_, value) => setBoPhan(value.map((b) => b.id))}
        noOptionsText="Không có bộ phận"
        renderInput={(params) => (
          <TextField {...params} size="small" placeholder="Chọn các bộ phận lẻ" />
        )}
        sx={{ mb: 3 }}
      />

      <Typography variant="subtitle2" sx={{ mb: 1 }}>
        Thư ký của
      </Typography>
      <Autocomplete
        options={dsNguoi}
        value={dsNguoi.find((u) => u.userId === thuKyCuaId) ?? null}
        getOptionLabel={tenNguoi}
        isOptionEqualToValue={(a, b) => a.userId === b.userId}
        onChange={(_, value) => setThuKyCuaId(value ? value.userId : null)}
        noOptionsText="Không có người dùng"
        renderInput={(params) => (
          <TextField
            {...params}
            size="small"
            placeholder="Để trống nếu không phải thư ký"
            helperText="Thư ký thấy các bộ phận sếp được gán và phạm vi xem của sếp, đổi theo sếp, chỉ để xem."
          />
        )}
        sx={{ mb: 3 }}
      />

      <Box sx={{ display: 'flex', justifyContent: 'flex-end' }}>
        <Button variant="contained" disabled={loading} onClick={() => saveMutation.mutate()}>
          {saveMutation.isPending ? 'Đang lưu...' : 'Lưu phạm vi xem'}
        </Button>
      </Box>

      <LoadingBackdrop open={loading} message="Đang tải, vui lòng chờ..." />
    </Box>
  );
}
