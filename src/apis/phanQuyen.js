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
