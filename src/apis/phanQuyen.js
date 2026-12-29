import fetcher from './fetcher';

// ----- LẤY DANH SÁCH PHÂN QUYỀN ----- //
export const getAllPq = async () => {
  try {
    const response = await fetcher.get('/phanquyen/getAllPq');
    return response.data.content;
  } catch (error) {
    throw error.response.data?.message;
  }
};

// ----- TẠO PHÂN QUYỀN ----- //
export const createPq = async (payload) => {
  try {
    const response = await fetcher.post('/phanquyen/createPq', payload);
    return response.data.content;
  } catch (error) {
    throw error.response.data?.message;
  }
};

// ----- LẤY VAI TRÒ + QUYỀN RIÊNG CỦA 1 NGƯỜI ----- //
export const getQuyenUser = async (userId) => {
  try {
    const response = await fetcher(`/phanquyen/getQuyenUser/${userId}`);
    return response.data.content;
  } catch (error) {
    throw error.response.data?.message;
  }
};

// ----- LƯU VAI TRÒ + QUYỀN RIÊNG CỦA 1 NGƯỜI ----- //
// payload: { userId, vaiTroId, quyenRieng: [{ code, loai: 'ALLOW' | 'DENY' }] }
export const luuQuyenUser = async (payload) => {
  try {
    const response = await fetcher.post('/phanquyen/luuQuyenUser', payload);
    return response.data; // { message, dangXuat, them, bot }
  } catch (error) {
    throw error.response.data?.message;
  }
};

// ----- LẤY PHẠM VI XEM (khối / bộ phận / thư ký của ai) + DANH MỤC ĐỂ CHỌN ----- //
// Trả về { khoi: string[], boPhan: number[], thuKyCuaId, danhMuc: { khoi, boPhan, nguoiDung } }
export const getPhamViXem = async (userId) => {
  try {
    const response = await fetcher(`/phanquyen/getPhamViXem/${userId}`);
    return response.data.content;
  } catch (error) {
    throw error.response?.data?.message ?? error.message;
  }
};

// ----- LƯU PHẠM VI XEM ----- //
// payload: { userId, khoi: string[], boPhan: number[], thuKyCuaId: number | null }
export const luuPhamViXem = async (payload) => {
  try {
    const response = await fetcher.post('/phanquyen/luuPhamViXem', payload);
    return response.data; // { message }
  } catch (error) {
    throw error.response?.data?.message ?? error.message;
  }
};