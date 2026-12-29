export type InPhieuDeXuat = {
  handleClose: () => void;
  rowSelect: InPhieuDeXuatData;
};

// Dòng phiếu đề xuất từ getAllSoHoa (chỉ khai báo các trường dùng để in)
export type InPhieuDeXuatData = {
  id: number;
  noiDung?: string | null;
  ngayVb?: string | null;
  dmMaPhi?: { id: number; maPhi?: number | null; name?: string | null } | null;
  /** Người tạo phiếu */
  users?: {
    userId: number;
    userName?: string | null;
    fullName?: string | null;
    chucVu?: string | null;
  } | null;
  boPhan?: { id: number; name?: string | null } | null;
};

export type GiamDocKhoi = {
  tenKhoi: string | null;
  giamDoc: { fullName?: string | null; chucVu?: string | null } | null;
};
