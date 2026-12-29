import type { SoHoaProps } from '../soHoa-table-row';

export type FilterDataBp = {
  id: number;
  status: boolean;
  name: string;
};

// Dữ liệu danh mục hồ sơ đính kèm do API trả về
export type HoSoDinhKem = {
  id: number;
  name: string;
  status: boolean;
};

export type CreataSoHoaPayload = {
  parentId?: string;
  loaiVb: string;
  hoSoDinhKem?: string[];
  soVb?: string;
  soVbName?: string;
  ngayVb: string;
  noiDung: string;
  ngayKy?: string;
  boPhan?: string;
  // Chỉ có khi là phiếu đề xuất (loại 3)
  maPhi?: string;
  hinhThucThanhToan?: string;
};

export type CreateSoHoaProps = {
  handleClose: () => void;
  /** Gọi sau khi tạo xong, để trang danh sách đưa về chỗ thấy được dòng mới */
  onCreated?: () => void;
  // Có = đang thêm văn bản con của dòng này; không có = tạo văn bản gốc
  parent?: SoHoaProps | null;
};
