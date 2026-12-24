// import Swal from 'sweetalert2';
// import { useRef, useState, useEffect } from 'react';
// import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';

// import FolderIcon from '@mui/icons-material/Folder';
// import ArrowBackIcon from '@mui/icons-material/ArrowBackIosNew';
// import {
//   Box,
//   List,
//   Chip,
//   Stack,
//   Button,
//   TextField,
//   Typography,
//   DialogTitle,
//   ListItemText,
//   DialogContent,
//   DialogActions,
//   ListItemButton,
// } from '@mui/material';

// import {
//   upFile,
//   getFolders,
//   getFileBlob,
//   // createFolder,
//   datMaBaoMat,
//   upFileDinhKem,
// } from 'src/apis/soHoa';

// import { showAlert } from 'src/components/alert';
// import { Iconify } from 'src/components/iconify';
// import { KhoaFileDialog } from 'src/components/khoaBaoMat/khoaBaoMat';

// import type { ViewSoHoaProps } from './type';

// // ----------------------------------------------------------------------

// const MAX_SIZE_MB = 20;

// // Icon ổ khoá đã đăng ký sẵn trong project
// const LOCK_ICON = 'custom:admin-role-permission';

// const layLoi = (e: any): string =>
//   e?.response?.data?.message ?? e?.message ?? String(e);

// // data: { target: 'soHoa' | 'dinhKem', id, file, coMaBaoMat }
// export function ViewFile({ data, handleClose }: ViewSoHoaProps) {
//   console.log(data);

//   const queryClient = useQueryClient();

//   // data có thể null nên lấy ra trước
//   const target = data?.target ?? 'soHoa';
//   const id = data?.id ?? 0;

//   const [currentFile, setCurrentFile] = useState<string>(data?.file ?? '');
//   const [previewUrl, setPreviewUrl] = useState<string>('');

//   // ---- Bảo mật ----
//   const [coMa, setCoMa] = useState<boolean>(
//     Boolean((data as unknown as { coMaBaoMat?: boolean } | null)?.coMaBaoMat)
//   );
//   // PDF của file có mã, chỉ có sau khi nhập đúng mã
//   const [blobBaoMat, setBlobBaoMat] = useState<Blob | null>(null);
//   const [maNhap, setMaNhap] = useState('');
//   const [loiMa, setLoiMa] = useState('');
//   const [dangMo, setDangMo] = useState(false);
//   const [moDialogKhoa, setMoDialogKhoa] = useState(false);
//   // Mã đang dùng để mở file này (cần khi thay file đang khoá)
//   const maDangDung = useRef('');
//   // Mã bảo mật đặt cho file sắp up (tuỳ chọn)
//   const [maUp, setMaUp] = useState('');

//   const biKhoa = coMa && !blobBaoMat;

//   // Thư mục đang chọn, tính từ thư mục gốc (27_SERVICES). Ví dụ ['CNTT', '2026']
//   // Đã có file thì mở sẵn thư mục chứa file đó (bỏ tên file ở cuối)
//   const [folderPath, setFolderPath] = useState<string[]>(() =>
//     (data?.file ?? '').split('/').filter(Boolean).slice(0, -1)
//   );
//   // Chưa có file thì mở sẵn danh sách thư mục để chọn
//   const [showFolders, setShowFolders] = useState(!data?.file);
//   // Đã có file thì chỉ xem; bấm "Up file mới" mới hiện đường dẫn lưu và cho chọn file
//   const [uploadMode, setUploadMode] = useState<boolean>(!data?.file);
//   const folder = folderPath.join('/');

//   // ---- Xem file hiện tại (file không có mã) ----
//   const { data: blob, isFetching } = useQuery({
//     queryKey: ['soHoaFile', target, id, currentFile],
//     queryFn: () => getFileBlob(target, id),
//     enabled: Boolean(currentFile && id) && !coMa,
//     retry: false,
//   });

//   const blobHienThi: Blob | null = coMa ? blobBaoMat : (blob ?? null);

//   useEffect(() => {
//     if (!blobHienThi) {
//       setPreviewUrl('');
//       return undefined;
//     }
//     const url = URL.createObjectURL(blobHienThi);
//     setPreviewUrl(url);
//     return () => URL.revokeObjectURL(url);
//   }, [blobHienThi]);

//   // Nhập mã để mở file có mã bảo mật
//   const moKhoa = async (ma: string) => {
//     if (!ma.trim()) {
//       setLoiMa('Vui lòng nhập mã');
//       return;
//     }
//     setLoiMa('');
//     setDangMo(true);
//     try {
//       const b = await getFileBlob(target, id, ma.trim());
//       maDangDung.current = ma.trim();
//       setBlobBaoMat(b);
//       setMaNhap('');
//     } catch (e) {
//       setLoiMa(layLoi(e));
//     } finally {
//       setDangMo(false);
//     }
//   };

//   // ---- Danh sách thư mục con để chọn nơi lưu ----
//   const {
//     data: listing,
//     isFetching: loadingFolders,
//     error: folderError,
//   } = useQuery({
//     queryKey: ['soHoaFolders', folder],
//     queryFn: () => getFolders(folder),
//     enabled: showFolders,
//     retry: false,
//   });

//   // ---- Tạo thư mục mới ----
//   // const [tenMoi, setTenMoi] = useState('');
//   // const { mutate: taoThuMuc, isPending: dangTao } = useMutation({
//   //   mutationFn: (name: string) => createFolder({ path: folder, name }),
//   //   onSuccess: (_res, name) => {
//   //     setTenMoi('');
//   //     queryClient.invalidateQueries({ queryKey: ['soHoaFolders'] });
//   //     // Vào luôn thư mục vừa tạo để người dùng lưu file vào đó
//   //     setFolderPath((prev) => [...prev, name.trim().replace(/\s+/g, ' ')]);
//   //     showAlert({ type: 'success', message: 'Đã tạo thư mục' });
//   //   },
//   //   onError: (error) => {
//   //     showAlert({ type: 'error', message: layLoi(error) });
//   //   },
//   // });

//   // ---- Upload ----
//   const { mutate, isPending } = useMutation({
//     mutationFn: ({ file, ma }: { file: File; ma: string }) =>
//       target === 'soHoa'
//         ? upFile(id, file, folder, ma, maDangDung.current)
//         : upFileDinhKem(id, file, folder, ma, maDangDung.current),
//     onSuccess: (response, vars) => {
//       const res = response as any;
//       // BE quyết định đường dẫn lưu và trả về
//       setCurrentFile(res?.file ?? res?.data?.file ?? vars.file.name);
//       const co = Boolean(res?.coMaBaoMat ?? res?.data?.coMaBaoMat);
//       setCoMa(co);
//       setBlobBaoMat(null);
//       maDangDung.current = '';
//       setMaUp('');
//       showAlert({ type: 'success', message: 'Upload thành công' });
//       setUploadMode(false);
//       setShowFolders(false);
//       queryClient.invalidateQueries({ queryKey: ['dataSoHoa'] });
//       // Vừa đặt mã nên mở luôn bằng mã đó, người up không phải nhập lại
//       if (co) moKhoa(vars.ma);
//     },
//     onError: (error) => {
//       showAlert({ type: 'error', message: layLoi(error) });
//     },
//   });

//   const handleSelectFile = async (e: React.ChangeEvent<HTMLInputElement>) => {
//     const file = e.target.files?.[0];
//     e.target.value = '';
//     if (!file) return;

//     if (file.type !== 'application/pdf' && !file.name.toLowerCase().endsWith('.pdf')) {
//       showAlert({ type: 'error', message: 'Chỉ cho phép file PDF' });
//       return;
//     }

//     if (file.size > MAX_SIZE_MB * 1024 * 1024) {
//       showAlert({ type: 'error', message: `File không được lớn hơn ${MAX_SIZE_MB}MB` });
//       return;
//     }

//     const saveTo = [listing?.root, ...folderPath].filter(Boolean).join(' / ');
//     const ma = maUp.trim();

//     const result = await Swal.fire({
//       title: currentFile ? 'Bạn có muốn thay file cũ?' : 'Upload file này?',
//       html: `${file.name}<br/>Lưu vào: <b>${saveTo}</b>${
//         ma ? '<br/>File sẽ được đặt mã bảo mật' : ''
//       }`,
//       showCancelButton: true,
//       cancelButtonText: 'Huỷ',
//       confirmButtonText: 'Xác nhận',
//       // Dialog MUI có z-index 1300 nên phải nâng Swal lên trên để không bị che
//       didOpen: () => {
//         const container = Swal.getContainer();
//         if (container) container.style.zIndex = '2000';
//       },
//     });

//     if (result.isConfirmed) {
//       mutate({ file, ma });
//     }
//   };

//   // Chưa chọn thư mục, hoặc NAS chỉ cho xem thư mục này thì không cho up
//   const khongUpDuoc = folderPath.length === 0 || listing?.canWrite === false;

//   return (
//     <>
//       {/* DialogTitle đã là thẻ h2, không đặt thêm h2 bên trong */}
//       <DialogTitle>File số hoá</DialogTitle>
//       <DialogContent>
//         {/* Chọn thư mục lưu: chỉ hiện khi đang ở chế độ up file */}
//         {uploadMode && (
//           <Box sx={{ mb: 2 }}>
//             <Stack direction="row" alignItems="center" spacing={1} sx={{ flexWrap: 'wrap' }}>
//               <Typography variant="subtitle2">Lưu vào:</Typography>
//               <Chip
//                 size="small"
//                 label={listing?.root ?? 'Thư mục gốc'}
//                 onClick={() => {
//                   setFolderPath([]);
//                   setShowFolders(true);
//                 }}
//               />
//               {folderPath.map((name, index) => (
//                 <Chip
//                   key={`${name}-${index}`}
//                   size="small"
//                   label={name}
//                   onClick={() => setFolderPath(folderPath.slice(0, index + 1))}
//                 />
//               ))}
//               <Button size="small" onClick={() => setShowFolders((v) => !v)}>
//                 {showFolders ? 'Ẩn thư mục' : 'Chọn thư mục'}
//               </Button>
//             </Stack>

//             {folderPath.length === 0 && (
//               <Typography variant="caption" color="text.secondary">
//                 Bấm vào một thư mục bên dưới để chọn nơi lưu file. Muốn tạo thư mục mới thì vào
//                 thư mục cha trước.
//               </Typography>
//             )}
//             {listing?.canWrite === false && folderPath.length > 0 && (
//               <Typography variant="caption" color="error">
//                 Bạn chỉ có quyền xem thư mục này, hãy chọn thư mục khác
//               </Typography>
//             )}

//             {showFolders && (
//               <Box
//                 sx={{
//                   mt: 1,
//                   maxHeight: 180,
//                   overflow: 'auto',
//                   border: 1,
//                   borderColor: 'divider',
//                   borderRadius: 1,
//                 }}
//               >
//                 {loadingFolders && <Typography sx={{ p: 1 }}>Đang tải thư mục...</Typography>}
//                 {!!folderError && (
//                   <Typography color="error" sx={{ p: 1 }}>
//                     {layLoi(folderError)}
//                   </Typography>
//                 )}
//                 {!loadingFolders && !folderError && (
//                   <List dense disablePadding>
//                     {folderPath.length > 0 && (
//                       <ListItemButton onClick={() => setFolderPath(folderPath.slice(0, -1))}>
//                         <ArrowBackIcon sx={{ mr: 1, fontSize: 18 }} />
//                         <ListItemText primary="Quay lại" />
//                       </ListItemButton>
//                     )}
//                     {((listing?.folders ?? []) as string[]).map((name: string) => (
//                       <ListItemButton
//                         key={name}
//                         onClick={() => setFolderPath([...folderPath, name])}
//                       >
//                         <FolderIcon sx={{ mr: 1, fontSize: 20 }} />
//                         <ListItemText primary={name} />
//                       </ListItemButton>
//                     ))}
//                     {(listing?.folders ?? []).length === 0 && (
//                       <Typography variant="body2" color="text.secondary" sx={{ p: 1 }}>
//                         Không có thư mục con. File sẽ lưu vào đường dẫn này.
//                       </Typography>
//                     )}
//                   </List>
//                 )}
//               </Box>
//             )}

//             {/* Tạo thư mục mới trong thư mục đang chọn (cần quyền ghi trên NAS, không tạo ở gốc) */}
//             {/* {showFolders && folderPath.length > 0 && listing?.canWrite && (
//               <Stack direction="row" spacing={1} sx={{ mt: 1 }}>
//                 <TextField
//                   size="small"
//                   fullWidth
//                   label="Tên thư mục mới"
//                   value={tenMoi}
//                   onChange={(e) => setTenMoi(e.target.value)}
//                   onKeyDown={(e) => {
//                     if (e.key === 'Enter' && tenMoi.trim() && !dangTao) taoThuMuc(tenMoi);
//                   }}
//                   disabled={dangTao}
//                 />
//                 <Button
//                   variant="outlined"
//                   onClick={() => taoThuMuc(tenMoi)}
//                   disabled={dangTao || !tenMoi.trim()}
//                   sx={{ whiteSpace: 'nowrap' }}
//                 >
//                   {dangTao ? 'Đang tạo...' : 'Tạo thư mục'}
//                 </Button>
//               </Stack>
//             )} */}

//             {/* Mã bảo mật: tuỳ chọn, để trống thì file không khoá */}
//             {/* <TextField
//               size="small"
//               fullWidth
//               type="password"
//               label="Mã bảo mật (không bắt buộc, 4 - 32 ký tự)"
//               value={maUp}
//               onChange={(e) => setMaUp(e.target.value)}
//               autoComplete="new-password"
//               sx={{ mt: 2 }}
//             /> */}
//           </Box>
//         )}

//         {currentFile ? (
//           biKhoa ? (
//             // File có mã: không tải PDF, không hiện đường dẫn, chỉ hiện nội dung bảo mật
//             <Stack
//               alignItems="center"
//               spacing={2}
//               sx={{
//                 py: 8,
//                 border: 1,
//                 borderColor: 'divider',
//                 borderRadius: 1,
//                 bgcolor: 'action.hover',
//               }}
//             >
//               <Iconify width={48} icon={LOCK_ICON} sx={{ color: 'warning.main' }} />
//               <Typography variant="h6">Nội dung bảo mật</Typography>
//               <Typography variant="body2" color="text.secondary">
//                 Nhập mã bảo mật để xem file
//               </Typography>

//               <Stack direction="row" spacing={1}>
//                 <TextField
//                   size="small"
//                   type="password"
//                   label="Mã bảo mật"
//                   value={maNhap}
//                   onChange={(e) => setMaNhap(e.target.value)}
//                   onKeyDown={(e) => {
//                     if (e.key === 'Enter') moKhoa(maNhap);
//                   }}
//                   autoComplete="off"
//                   error={!!loiMa}
//                 />
//                 <Button variant="contained" onClick={() => moKhoa(maNhap)} disabled={dangMo}>
//                   {dangMo ? 'Đang mở...' : 'Mở khoá'}
//                 </Button>
//               </Stack>

//               {!!loiMa && (
//                 <Typography variant="body2" color="error">
//                   {loiMa}
//                 </Typography>
//               )}
//             </Stack>
//           ) : (
//             <>
//               <Typography variant="caption" color="text.secondary">
//                 {currentFile}
//               </Typography>
//               <iframe
//                 title="File số hoá"
//                 src={previewUrl}
//                 width="100%"
//                 height="500px"
//                 style={{ border: 'none' }}
//               />
//               {isFetching && <div>Đang tải file...</div>}
//             </>
//           )
//         ) : (
//           <div>
//             <h4>Chưa upload file</h4>
//           </div>
//         )}
//       </DialogContent>
//       <DialogActions>
//         <Button onClick={handleClose} disabled={isPending}>
//           Đóng
//         </Button>

//         {/* Đang xem file: nút khoá nằm kế bên "Up file mới" */}
//         {!uploadMode && currentFile && (
//           <Button
//             color={coMa ? 'warning' : 'inherit'}
//             startIcon={<Iconify icon={LOCK_ICON} />}
//             onClick={() => setMoDialogKhoa(true)}
//           >
//             {coMa ? 'Đổi / bỏ mã' : 'Bảo mật'}
//           </Button>
//         )}

//         {/* Đang xem file: bấm "Up file mới" mới hiện đường dẫn lưu.
//             File đang khoá thì phải mở khoá (nhập mã) trước mới được thay file */}
//         {!uploadMode && (
//           <Button variant="contained" onClick={() => setUploadMode(true)} disabled={biKhoa}>
//             Up file mới
//           </Button>
//         )}

//         {uploadMode && (
//           <>
//             {/* Chỉ có nút Huỷ up khi đã có file để quay lại xem */}
//             {currentFile && (
//               <Button
//                 color="inherit"
//                 onClick={() => {
//                   setUploadMode(false);
//                   setShowFolders(false);
//                 }}
//                 disabled={isPending}
//               >
//                 Huỷ up
//               </Button>
//             )}
//             <Button
//               variant="contained"
//               component="label"
//               disabled={isPending || khongUpDuoc}
//             >
//               {isPending ? 'Đang upload...' : 'Chọn file để up'}
//               <input type="file" hidden accept=".pdf,application/pdf" onChange={handleSelectFile} />
//             </Button>
//           </>
//         )}
//       </DialogActions>

//       <KhoaFileDialog
//         open={moDialogKhoa}
//         coMa={coMa}
//         onClose={() => setMoDialogKhoa(false)}
//         onSubmit={async (maMoi: string, maCu: string) => {
//           await datMaBaoMat({ target, id, maMoi, maCu });
//           maDangDung.current = '';
//           // Đặt mã mới thì khoá lại ngay: ẩn file, chỉ còn "Nội dung bảo mật"
//           setBlobBaoMat(null);
//           setLoiMa('');
//           setCoMa(Boolean(maMoi));
//           queryClient.invalidateQueries({ queryKey: ['dataSoHoa'] });
//         }}
//       />
//     </>
//   );
// }

import Swal from 'sweetalert2';
import { useRef, useState, useEffect } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';

import FolderIcon from '@mui/icons-material/Folder';
import ArrowBackIcon from '@mui/icons-material/ArrowBackIosNew';
import {
  Box,
  List,
  Chip,
  Stack,
  Button,
  TextField,
  Typography,
  DialogTitle,
  ListItemText,
  DialogContent,
  DialogActions,
  ListItemButton,
} from '@mui/material';

import {
  upFile,
  getFolders,
  getFileBlob,
  createFolder,
  datMaBaoMat,
  upFileDinhKem,
} from 'src/apis/soHoa';

import { showAlert } from 'src/components/alert';
import { Iconify } from 'src/components/iconify';
import { KhoaFileDialog } from 'src/components/khoaBaoMat/khoaBaoMat';

import type { ViewSoHoaProps } from './type';

// ----------------------------------------------------------------------

const MAX_SIZE_MB = 20;

// Icon ổ khoá đã đăng ký sẵn trong project
const LOCK_ICON = 'custom:admin-role-permission';

// Tên file đưa vào html của Swal phải được escape
const esc = (v: string) =>
  v.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

const MAX_FILE_MOT_LAN = 10;

const layLoi = (e: any): string => e?.response?.data?.message ?? e?.message ?? String(e);

// data: { target: 'soHoa' | 'dinhKem', id, file, coMaBaoMat }
export function ViewFile({ data, handleClose }: ViewSoHoaProps) {
  const queryClient = useQueryClient();

  // data có thể null nên lấy ra trước
  const target = data?.target ?? 'soHoa';
  const id = data?.id ?? 0;

  const [currentFile, setCurrentFile] = useState<string>(data?.file ?? '');
  // Hồ sơ đính kèm có thể gồm nhiều file, xem sẽ nối liền thành 1 PDF
  const [soLuongFile, setSoLuongFile] = useState<number>(
    Number(
      (data as unknown as { soLuongFile?: number } | null)?.soLuongFile ?? (data?.file ? 1 : 0)
    )
  );
  // true: đang THÊM file vào bộ file hiện có (không thay file cũ)
  const [themMode, setThemMode] = useState(false);
  // Tăng lên sau mỗi lần up để tải lại bản nối mới
  const [phienBan, setPhienBan] = useState(0);
  const [previewUrl, setPreviewUrl] = useState<string>('');

  // ---- Bảo mật ----
  const [coMa, setCoMa] = useState<boolean>(
    Boolean((data as unknown as { coMaBaoMat?: boolean } | null)?.coMaBaoMat)
  );
  // PDF của file có mã, chỉ có sau khi nhập đúng mã
  const [blobBaoMat, setBlobBaoMat] = useState<Blob | null>(null);
  const [maNhap, setMaNhap] = useState('');
  const [loiMa, setLoiMa] = useState('');
  const [dangMo, setDangMo] = useState(false);
  const [moDialogKhoa, setMoDialogKhoa] = useState(false);
  // Mã đang dùng để mở file này (cần khi thay file đang khoá)
  const maDangDung = useRef('');
  // Mã bảo mật đặt cho file sắp up (tuỳ chọn)
  const [maUp, setMaUp] = useState('');

  const biKhoa = coMa && !blobBaoMat;

  // Thư mục đang chọn, tính từ thư mục gốc (27_SERVICES). Ví dụ ['CNTT', '2026']
  // Đã có file thì mở sẵn thư mục chứa file đó (bỏ tên file ở cuối)
  const [folderPath, setFolderPath] = useState<string[]>(() =>
    (data?.file ?? '').split('/').filter(Boolean).slice(0, -1)
  );
  // Chưa có file thì mở sẵn danh sách thư mục để chọn
  const [showFolders, setShowFolders] = useState(!data?.file);
  // Đã có file thì chỉ xem; bấm "Up file mới" mới hiện đường dẫn lưu và cho chọn file
  const [uploadMode, setUploadMode] = useState<boolean>(!data?.file);
  const folder = folderPath.join('/');

  // ---- Xem file hiện tại (file không có mã) ----
  const { data: blob, isFetching } = useQuery({
    queryKey: ['soHoaFile', target, id, currentFile, phienBan],
    queryFn: () => getFileBlob(target, id),
    enabled: Boolean(currentFile && id) && !coMa,
    retry: false,
  });

  const blobHienThi: Blob | null = coMa ? blobBaoMat : (blob ?? null);

  useEffect(() => {
    if (!blobHienThi) {
      setPreviewUrl('');
      return undefined;
    }
    const url = URL.createObjectURL(blobHienThi);
    setPreviewUrl(url);
    return () => URL.revokeObjectURL(url);
  }, [blobHienThi]);

  // Nhập mã để mở file có mã bảo mật
  const moKhoa = async (ma: string) => {
    if (!ma.trim()) {
      setLoiMa('Vui lòng nhập mã');
      return;
    }
    setLoiMa('');
    setDangMo(true);
    try {
      const b = await getFileBlob(target, id, ma.trim());
      maDangDung.current = ma.trim();
      setBlobBaoMat(b);
      setMaNhap('');
    } catch (e) {
      setLoiMa(layLoi(e));
    } finally {
      setDangMo(false);
    }
  };

  // ---- Danh sách thư mục con để chọn nơi lưu ----
  const {
    data: listing,
    isFetching: loadingFolders,
    error: folderError,
  } = useQuery({
    queryKey: ['soHoaFolders', folder],
    queryFn: () => getFolders(folder),
    enabled: showFolders,
    retry: false,
  });

  // ---- Tạo thư mục mới ----
  const [tenMoi, setTenMoi] = useState('');
  const { mutate: taoThuMuc, isPending: dangTao } = useMutation({
    mutationFn: (name: string) => createFolder({ path: folder, name }),
    onSuccess: (_res, name) => {
      setTenMoi('');
      queryClient.invalidateQueries({ queryKey: ['soHoaFolders'] });
      // Vào luôn thư mục vừa tạo để người dùng lưu file vào đó
      setFolderPath((prev) => [...prev, name.trim().replace(/\s+/g, ' ')]);
      showAlert({ type: 'success', message: 'Đã tạo thư mục' });
    },
    onError: (error) => {
      showAlert({ type: 'error', message: layLoi(error) });
    },
  });

  // ---- Upload (có thể nhiều file, up lần lượt từng file) ----
  const { mutate, isPending } = useMutation({
    mutationFn: async ({ files, ma, them }: { files: File[]; ma: string; them: boolean }) => {
      let first: any;
      let last: any;

      for (let i = 0; i < files.length; i += 1) {
        try {
          // Thêm vào bộ: mọi file đều là "thêm". Thay cả bộ: file đầu thay, các file sau thêm vào
          const themFile = them || i > 0;
          // Các file thêm sau khi vừa đặt mã mới phải dùng mã mới
          const maCu = !them && i > 0 ? ma : maDangDung.current;

          last =
            target === 'soHoa'
              ? // eslint-disable-next-line no-await-in-loop
                await upFile(id, files[i], folder, !them && i === 0 ? ma : '', maCu, themFile)
              : // eslint-disable-next-line no-await-in-loop
                await upFileDinhKem(
                  id,
                  files[i],
                  folder,
                  !them && i === 0 ? ma : '',
                  maCu,
                  themFile
                );

          if (i === 0) first = last;
        } catch (e) {
          throw new Error(
            files.length > 1
              ? `Đã up ${i}/${files.length} file, lỗi ở "${files[i].name}": ${layLoi(e)}`
              : layLoi(e)
          );
        }
      }

      return { first, last };
    },
    onSuccess: ({ first, last }, vars) => {
      const resFirst = first as any;
      const resLast = last as any;

      if (!vars.them) {
        // BE quyết định đường dẫn lưu và trả về
        setCurrentFile(resFirst?.file ?? resFirst?.data?.file ?? vars.files[0].name);
      }

      // Thêm vào bộ thì mã của cả bộ không đổi; thay cả bộ thì theo mã vừa đặt
      const co = Boolean(
        vars.them ? resLast?.coMaBaoMat : (resFirst?.coMaBaoMat ?? resFirst?.data?.coMaBaoMat)
      );
      const maMo = vars.them ? maDangDung.current : vars.ma;

      setSoLuongFile((n) => (vars.them ? n + vars.files.length : vars.files.length));
      setCoMa(co);
      setBlobBaoMat(null);
      maDangDung.current = '';
      setMaUp('');
      setThemMode(false);
      setPhienBan((v) => v + 1);
      showAlert({
        type: 'success',
        message:
          vars.files.length > 1
            ? `Upload thành công ${vars.files.length} file`
            : 'Upload thành công',
      });
      setUploadMode(false);
      setShowFolders(false);
      queryClient.invalidateQueries({ queryKey: ['dataSoHoa'] });
      // File có mã: mở lại ngay bằng mã đó, người up không phải nhập lại
      if (co && maMo) moKhoa(maMo);
    },
    onError: (error) => {
      showAlert({ type: 'error', message: layLoi(error) });
      // Có thể đã up được một số file trước khi lỗi
      setPhienBan((v) => v + 1);
      queryClient.invalidateQueries({ queryKey: ['dataSoHoa'] });
    },
  });

  const handleSelectFile = async (e: React.ChangeEvent<HTMLInputElement>) => {
    // Văn bản chính và hồ sơ đính kèm đều chọn được nhiều file
    const files = Array.from(e.target.files ?? []).slice(0, MAX_FILE_MOT_LAN);
    e.target.value = '';
    if (files.length === 0) return;

    const khongHopLe = files.find(
      (f) => f.type !== 'application/pdf' && !f.name.toLowerCase().endsWith('.pdf')
    );
    if (khongHopLe) {
      showAlert({ type: 'error', message: `Chỉ cho phép file PDF: ${khongHopLe.name}` });
      return;
    }

    const quaLon = files.find((f) => f.size > MAX_SIZE_MB * 1024 * 1024);
    if (quaLon) {
      showAlert({
        type: 'error',
        message: `File "${quaLon.name}" lớn hơn ${MAX_SIZE_MB}MB`,
      });
      return;
    }

    const saveTo = [listing?.root, ...folderPath].filter(Boolean).join(' / ');
    const ma = themMode ? '' : maUp.trim();
    const danhSachTen = files.map((f) => esc(f.name)).join('<br/>');

    let tieuDe = 'Upload file này?';
    if (themMode) tieuDe = `Thêm ${files.length} file vào bộ file này?`;
    else if (currentFile) tieuDe = 'Bạn có muốn thay toàn bộ file cũ?';
    else if (files.length > 1) tieuDe = `Upload ${files.length} file này?`;

    const result = await Swal.fire({
      title: tieuDe,
      html: `${danhSachTen}<br/>Lưu vào: <b>${esc(saveTo)}</b>${
        files.length > 1 ? '<br/>Các file sẽ được nối liền theo thứ tự này khi xem' : ''
      }${ma ? '<br/>File sẽ được đặt mã bảo mật' : ''}`,
      showCancelButton: true,
      cancelButtonText: 'Huỷ',
      confirmButtonText: 'Xác nhận',
      // Dialog MUI có z-index 1300 nên phải nâng Swal lên trên để không bị che
      didOpen: () => {
        const container = Swal.getContainer();
        if (container) container.style.zIndex = '2000';
      },
    });

    if (result.isConfirmed) {
      mutate({ files, ma, them: themMode });
    }
  };

  // Chưa chọn thư mục, hoặc NAS chỉ cho xem thư mục này thì không cho up
  const khongUpDuoc = folderPath.length === 0 || listing?.canWrite === false;

  return (
    <>
      {/* DialogTitle đã là thẻ h2, không đặt thêm h2 bên trong */}
      <DialogTitle>File số hoá</DialogTitle>
      <DialogContent>
        {/* Chọn thư mục lưu: chỉ hiện khi đang ở chế độ up file */}
        {uploadMode && (
          <Box sx={{ mb: 2 }}>
            <Stack direction="row" alignItems="center" spacing={1} sx={{ flexWrap: 'wrap' }}>
              <Typography variant="subtitle2">Lưu vào:</Typography>
              <Chip
                size="small"
                label={listing?.root ?? 'Thư mục gốc'}
                onClick={() => {
                  setFolderPath([]);
                  setShowFolders(true);
                }}
              />
              {folderPath.map((name, index) => (
                <Chip
                  key={`${name}-${index}`}
                  size="small"
                  label={name}
                  onClick={() => setFolderPath(folderPath.slice(0, index + 1))}
                />
              ))}
              <Button size="small" onClick={() => setShowFolders((v) => !v)}>
                {showFolders ? 'Ẩn thư mục' : 'Chọn thư mục'}
              </Button>
            </Stack>

            {folderPath.length === 0 && (
              <Typography variant="caption" color="text.secondary">
                Bấm vào một thư mục bên dưới để chọn nơi lưu file. Muốn tạo thư mục mới thì vào thư
                mục cha trước.
              </Typography>
            )}
            {listing?.canWrite === false && folderPath.length > 0 && (
              <Typography variant="caption" color="error">
                Bạn chỉ có quyền xem thư mục này, hãy chọn thư mục khác
              </Typography>
            )}

            {showFolders && (
              <Box
                sx={{
                  mt: 1,
                  maxHeight: 180,
                  overflow: 'auto',
                  border: 1,
                  borderColor: 'divider',
                  borderRadius: 1,
                }}
              >
                {loadingFolders && <Typography sx={{ p: 1 }}>Đang tải thư mục...</Typography>}
                {!!folderError && (
                  <Typography color="error" sx={{ p: 1 }}>
                    {layLoi(folderError)}
                  </Typography>
                )}
                {!loadingFolders && !folderError && (
                  <List dense disablePadding>
                    {folderPath.length > 0 && (
                      <ListItemButton onClick={() => setFolderPath(folderPath.slice(0, -1))}>
                        <ArrowBackIcon sx={{ mr: 1, fontSize: 18 }} />
                        <ListItemText primary="Quay lại" />
                      </ListItemButton>
                    )}
                    {((listing?.folders ?? []) as string[]).map((name: string) => (
                      <ListItemButton
                        key={name}
                        onClick={() => setFolderPath([...folderPath, name])}
                      >
                        <FolderIcon sx={{ mr: 1, fontSize: 20 }} />
                        <ListItemText primary={name} />
                      </ListItemButton>
                    ))}
                    {(listing?.folders ?? []).length === 0 && (
                      <Typography variant="body2" color="text.secondary" sx={{ p: 1 }}>
                        Không có thư mục con. File sẽ lưu vào thư mục đang chọn.
                      </Typography>
                    )}
                  </List>
                )}
              </Box>
            )}

            {/* Tạo thư mục mới trong thư mục đang chọn (cần quyền ghi trên NAS, không tạo ở gốc) */}
            {/* {showFolders && folderPath.length > 0 && listing?.canWrite && (
              <Stack direction="row" spacing={1} sx={{ mt: 1 }}>
                <TextField
                  size="small"
                  fullWidth
                  label="Tên thư mục mới"
                  value={tenMoi}
                  onChange={(e) => setTenMoi(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' && tenMoi.trim() && !dangTao) taoThuMuc(tenMoi);
                  }}
                  disabled={dangTao}
                />
                <Button
                  variant="outlined"
                  onClick={() => taoThuMuc(tenMoi)}
                  disabled={dangTao || !tenMoi.trim()}
                  sx={{ whiteSpace: 'nowrap' }}
                >
                  {dangTao ? 'Đang tạo...' : 'Tạo thư mục'}
                </Button>
              </Stack>
            )} */}

            {/* Mã bảo mật: tuỳ chọn, để trống thì file không khoá.
                Thêm file vào bộ thì dùng mã của cả bộ nên không nhập ở đây */}
            {/* {!themMode && (
              <TextField
                size="small"
                fullWidth
                type="password"
                label="Mã bảo mật (không bắt buộc, 4 - 32 ký tự)"
                value={maUp}
                onChange={(e) => setMaUp(e.target.value)}
                autoComplete="new-password"
                sx={{ mt: 2 }}
              />
            )} */}
          </Box>
        )}

        {currentFile ? (
          biKhoa ? (
            // File có mã: không tải PDF, không hiện đường dẫn, chỉ hiện nội dung bảo mật
            <Stack
              alignItems="center"
              spacing={2}
              sx={{
                py: 8,
                border: 1,
                borderColor: 'divider',
                borderRadius: 1,
                bgcolor: 'action.hover',
              }}
            >
              <Iconify width={48} icon={LOCK_ICON} sx={{ color: 'warning.main' }} />
              <Typography variant="h6">Nội dung bảo mật</Typography>
              <Typography variant="body2" color="text.secondary">
                Nhập mã bảo mật để xem file
              </Typography>

              <Stack direction="row" spacing={1}>
                <TextField
                  size="small"
                  type="password"
                  label="Mã bảo mật"
                  value={maNhap}
                  onChange={(e) => setMaNhap(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') moKhoa(maNhap);
                  }}
                  autoComplete="off"
                  error={!!loiMa}
                />
                <Button variant="contained" onClick={() => moKhoa(maNhap)} disabled={dangMo}>
                  {dangMo ? 'Đang mở...' : 'Mở khoá'}
                </Button>
              </Stack>

              {!!loiMa && (
                <Typography variant="body2" color="error">
                  {loiMa}
                </Typography>
              )}
            </Stack>
          ) : (
            <>
              <Typography variant="caption" color="text.secondary">
                {soLuongFile > 1
                  ? `${soLuongFile} file được nối liền theo thứ tự tải lên`
                  : currentFile}
              </Typography>
              <iframe
                title="File số hoá"
                src={previewUrl}
                width="100%"
                height="500px"
                style={{ border: 'none' }}
              />
              {isFetching && <div>Đang tải file...</div>}
            </>
          )
        ) : (
          <div>
            <h4>Chưa upload file</h4>
          </div>
        )}
      </DialogContent>
      <DialogActions>
        <Button onClick={handleClose} disabled={isPending}>
          Đóng
        </Button>

        {/* Đang xem file: nút khoá nằm kế bên "Up file mới" */}
        {!uploadMode && currentFile && (
          <Button
            color={coMa ? 'warning' : 'inherit'}
            startIcon={<Iconify icon={LOCK_ICON} />}
            onClick={() => setMoDialogKhoa(true)}
          >
            {coMa ? 'Đổi / bỏ mã' : 'Bảo mật'}
          </Button>
        )}

        {/* Đang xem file: bấm "Up file mới" mới hiện đường dẫn lưu.
            File đang khoá thì phải mở khoá (nhập mã) trước mới được thay file */}
        {/* Hồ sơ đính kèm đã có file: thêm file vào bộ (vd: báo giá gồm 3 file) */}
        {!uploadMode && currentFile && (
          <Button
            variant="outlined"
            onClick={() => {
              setThemMode(true);
              setUploadMode(true);
              setShowFolders(true);
            }}
            disabled={biKhoa}
          >
            Thêm file
          </Button>
        )}

        {!uploadMode && (
          <Button variant="contained" onClick={() => setUploadMode(true)} disabled={biKhoa}>
            {soLuongFile > 1 ? 'Up lại cả bộ' : 'Up file mới'}
          </Button>
        )}

        {uploadMode && (
          <>
            {/* Chỉ có nút Huỷ up khi đã có file để quay lại xem */}
            {currentFile && (
              <Button
                color="inherit"
                onClick={() => {
                  setUploadMode(false);
                  setShowFolders(false);
                  setThemMode(false);
                }}
                disabled={isPending}
              >
                Huỷ up
              </Button>
            )}
            <Button variant="contained" component="label" disabled={isPending || khongUpDuoc}>
              {isPending ? 'Đang upload...' : themMode ? 'Chọn file để thêm' : 'Chọn file để up'}
              <input
                type="file"
                hidden
                multiple
                accept=".pdf,application/pdf"
                onChange={handleSelectFile}
              />
            </Button>
          </>
        )}
      </DialogActions>

      <KhoaFileDialog
        open={moDialogKhoa}
        coMa={coMa}
        onClose={() => setMoDialogKhoa(false)}
        onSubmit={async (maMoi: string, maCu: string) => {
          await datMaBaoMat({ target, id, maMoi, maCu });
          maDangDung.current = '';
          // Đặt mã mới thì khoá lại ngay: ẩn file, chỉ còn "Nội dung bảo mật"
          setBlobBaoMat(null);
          setLoiMa('');
          setCoMa(Boolean(maMoi));
          queryClient.invalidateQueries({ queryKey: ['dataSoHoa'] });
        }}
      />
    </>
  );
}
