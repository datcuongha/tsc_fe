import fetcher from './fetcher';

// ----- LẤY TẤT CẢ DỮ LIỆU ----- //
export const getAllSoHoa = async (params) => {
  try {
    const response = await fetcher('/so-hoa/getAllSoHoa', {
      params,
    });
    return response.data;
  } catch (error) {
    throw error.response.data?.message;
  }
};

// ----- TẠO TÀI LIỆU SỐ HOÁ ----- //
export const createSoHoa = async (payload) => {
  try {
    const response = await fetcher.post('/so-hoa/createSoHoa', payload);
    return response.data;
  } catch (error) {
    throw error.response.data?.message;
  }
};

// ----- CẬP NHẬT TÀI LIỆU SỐ HOÁ ----- //
export const editSoHoa = async (payload) => {
  try {
    const response = await fetcher.post('/so-hoa/editSoHoa', payload);
    return response.data.content;
  } catch (error) {
    throw error.response.data?.message;
  }
};

// ----- HỒ SƠ ĐÍNH KÈM THEO LOẠI VĂN BẢN ----- //
// kemIds: id đang gắn vào văn bản (form sửa), luôn có trong danh sách
export const getDmHoSoDinhKem = async (loaiVbId, kemIds = []) => {
  try {
    const response = await fetcher('/danhMuc/dmHoSoDinhKem', {
      params: { loaiVbId, kemIds: kemIds.join(',') },
    });
    return response.data.content;
  } catch (error) {
    throw error.response?.data?.message ?? error.message;
  }
};

// Gõ tên mới thì lưu luôn vào loại văn bản đang chọn. Trả về { id, name, daCo }
export const themDmHoSoDinhKem = async (payload) => {
  try {
    const response = await fetcher.post('/danhMuc/themDmHoSoDinhKem', payload);
    return response.data.content;
  } catch (error) {
    throw error.response?.data?.message ?? error.message;
  }
};

// Với API trả file (blob), nội dung lỗi cũng là blob nên phải đọc ra mới có thông báo
const layLoiBlob = async (error, macDinh) => {
  const data = error.response?.data;
  if (data instanceof Blob) {
    try {
      const json = JSON.parse(await data.text());
      return json?.message || macDinh;
    } catch {
      return macDinh;
    }
  }
  return data?.message || macDinh;
};

// maBaoMat: mã đặt cho file (không bắt buộc, để trống = không khoá)
// maCu: mã hiện tại, chỉ cần khi THAY file đang có mã
export const upFile = async (id, file, folder = '', maBaoMat = '', maCu = '', them = false) => {
  try {
    const formData = new FormData();
    // Các trường chữ đặt trước file
    formData.append('maBaoMat', maBaoMat);
    formData.append('maCu', maCu);
    formData.append('file', file); // phải trùng với FileInterceptor('file')

    const response = await fetcher.post(`/so-hoa/uploadFileScan/`, formData, {
      params: { id, folder, ...(them ? { them: 1 } : {}) },
      headers: { 'Content-Type': 'multipart/form-data' },
    });

    return response.data;
  } catch (error) {
    throw error.response?.data?.message || 'Upload lỗi';
  }
};

// Upload file của HỒ SƠ ĐÍNH KÈM (id = id của soHoaDinhKem)
// them = true: THÊM file vào bộ file của hồ sơ này (không thay file cũ); mặc định là thay cả bộ
export const upFileDinhKem = async (
  id,
  file,
  folder = '',
  maBaoMat = '',
  maCu = '',
  them = false
) => {
  try {
    const formData = new FormData();
    formData.append('maBaoMat', maBaoMat);
    formData.append('maCu', maCu);
    formData.append('file', file);

    const response = await fetcher.post(`/so-hoa/uploadFileDinhKem/`, formData, {
      params: { id, folder, ...(them ? { them: 1 } : {}) },
      headers: { 'Content-Type': 'multipart/form-data' },
    });

    return response.data;
  } catch (error) {
    throw error.response?.data?.message || 'Upload lỗi';
  }
};

// Các thư mục con (một cấp) tính từ thư mục gốc 27_SERVICES.
// path = 'CNTT/2026', để trống = thư mục gốc. Chỉ hiện thư mục NAS cho người dùng thấy.
export const getFolders = async (path = '') => {
  try {
    const response = await fetcher.get(`/so-hoa/listFolders`, { params: { path } });
    return response.data;
  } catch (error) {
    throw error.response?.data?.message || 'Không lấy được danh sách thư mục';
  }
};

// Lấy file PDF về dạng blob để xem (iframe không tự gửi được token)
// Có maBaoMat thì gửi bằng POST (mã nằm trong body, không nằm trên URL)
export const getFileBlob = async (target, id, maBaoMat) => {
  try {
    if (maBaoMat) {
      const response = await fetcher.post(
        `/so-hoa/viewFileBaoMat`,
        { target, id, maBaoMat },
        { responseType: 'blob' }
      );
      return response.data;
    }

    const response = await fetcher.get(
      target === 'soHoa' ? `/so-hoa/viewFile/` : `/so-hoa/viewFileDinhKem/`,
      { params: { id }, responseType: 'blob' }
    );
    return response.data;
  } catch (error) {
    throw await layLoiBlob(error, 'Không tải được file');
  }
};

// Đặt / đổi / bỏ mã bảo mật của file đã upload.
// maMoi để trống = bỏ bảo mật; maCu bắt buộc nếu file đang có mã
export const datMaBaoMat = async ({ target, id, maMoi = '', maCu = '' }) => {
  try {
    const response = await fetcher.post('/so-hoa/datMaBaoMat', { target, id, maMoi, maCu });
    return response.data;
  } catch (error) {
    throw error.response?.data?.message || 'Không đặt được mã bảo mật';
  }
};

// ----- TẠO THƯ MỤC TRÊN NAS ----- //
export const createFolder = async ({ path = '', name }) => {
  try {
    const response = await fetcher.post('/so-hoa/createFolder', { path, name });
    return response.data;
  } catch (error) {
    throw error.response?.data?.message || 'Không tạo được thư mục';
  }
};

// ----- XOÁ DATA SỐ HOÁ ----- //
export const deleteSoHoa = async (id) => {
  try {
    const response = await fetcher.post('/so-hoa/deleteSoHoa', { id });
    return response.data;
  } catch (error) {
    throw error.response?.data?.message;
  }
};

// ----- GIÁM ĐỐC KHỐI CỦA VĂN BẢN ----- //
// Trả về { tenKhoi, giamDoc: { fullName, chucVu } | null }
export const getGiamDocKhoi = async (id) => {
  try {
    const response = await fetcher('/so-hoa/getGiamDocKhoi', { params: { id } });
    return response.data.content;
  } catch (error) {
    throw error.response?.data?.message ?? 'Không lấy được giám đốc khối';
  }
};

// ----- BÁO CÁO CHI PHÍ (hoá đơn XML của các phiếu đề xuất) ----- //
export const getBaoCaoChiPhi = async () => {
  try {
    const response = await fetcher('/invoice-it/getBaoCaoChiPhi');
    return response.data.content;
  } catch (error) {
    throw error.response?.data?.message ?? 'Không lấy được báo cáo chi phí';
  }
};

// ----- ĐỊNH MỨC CHI PHÍ THEO NĂM, TỪNG BỘ PHẬN + MÃ PHÍ ----- //
// Trả về { duocSua, cacNam, boPhan, ds: [{ maPhi, name, status }], dinhMuc: [{ boPhanId, maPhi, soTien }] }
export const getDinhMucChiPhi = async (nam) => {
  try {
    const response = await fetcher('/invoice-it/getDinhMucChiPhi', { params: { nam } });
    return response.data.content;
  } catch (error) {
    throw error.response?.data?.message ?? 'Không lấy được định mức';
  }
};

export const luuDinhMucChiPhi = async ({ nam, boPhanId, ds }) => {
  try {
    const response = await fetcher.post('/invoice-it/luuDinhMucChiPhi', {
      nam,
      boPhanId,
      ds,
    });
    return response.data;
  } catch (error) {
    throw error.response?.data?.message ?? 'Không lưu được định mức';
  }
};

// ----- CÁC HOÁ ĐƠN XML CỦA MỘT PHIẾU ĐỀ XUẤT ----- //
export const getXmlSoHoa = async (dataSoHoaId) => {
  try {
    const response = await fetcher('/invoice-it/getXmlSoHoa', { params: { dataSoHoaId } });
    return response.data.content;
  } catch (error) {
    throw error.response?.data?.message ?? 'Không lấy được hoá đơn XML';
  }
};

// ----- XOÁ HOÁ ĐƠN XML KHỎI PHIẾU ĐỀ XUẤT ----- //
export const xoaXmlSoHoa = async ({ dataSoHoaId, ids }) => {
  try {
    const response = await fetcher.post('/invoice-it/xoaXmlSoHoa', { dataSoHoaId, ids });
    return response.data.content;
  } catch (error) {
    throw error.response?.data?.message ?? 'Không xoá được hoá đơn XML';
  }
};

// ----- CHI PHÍ KHÔNG CÓ HOÁ ĐƠN XML (nhập tay) ----- //
// ds: [{ ngay, noiDung, tongTien, tienThue, tenNcc, soHd }]
export const themChiPhiTay = async ({ dataSoHoaId, ptThanhToan, ds }) => {
  try {
    const response = await fetcher.post('/so-hoa/themChiPhiTay', { dataSoHoaId, ptThanhToan, ds });
    return response.data.content;
  } catch (error) {
    throw error.response?.data?.message ?? 'Không lưu được chi phí nhập tay';
  }
};

// ----- KIỂM TRA FILE XML ĐÃ NHẬP CHƯA (không lưu) ----- //
// Trả về mảng theo đúng thứ tự file:
// { status: 'moi' | 'daNhap' | 'loi', phieuId?, hoaDonId?, message? }
export const kiemTraXmlSoHoa = async (files) => {
  try {
    const fd = new FormData();
    files.forEach((f) => fd.append('files', f));
    const response = await fetcher.post('/invoice-it/kiemTraXmlSoHoa', fd);
    return response.data.content;
  } catch (error) {
    throw error.response?.data?.message ?? 'Có lỗi xảy ra!';
  }
};

// ----- IMPORT XML ----- //
export const importXmlSoHoa = async ({ files, dataSoHoaId, ptThanhToan }) => {
  try {
    const fd = new FormData();
    files.forEach((f) => fd.append('files', f));
    fd.append('dataSoHoaId', dataSoHoaId);
    if (ptThanhToan) fd.append('ptThanhToan', ptThanhToan);
    // Không tự đặt Content-Type, để trình duyệt tự thêm boundary
    const response = await fetcher.post('/invoice-it/importXmlSoHoa', fd);
    return response.data.content; // { tong, thanhCong, trung, loi, ketQua }
  } catch (error) {
    throw error.response?.data?.message ?? 'Có lỗi xảy ra!';
  }
};
