import fetcher from './fetcher';

export const getAllHistory = async (params) => {
  try {
    const response = await fetcher('/history/getAllHistory', { params });
    return response.data;
  } catch (error) {
    throw error.response.data?.message;
  }
};
