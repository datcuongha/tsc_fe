// Trong type.ts: thay ViewSoHoaProps cũ bằng bản này

export type SoHoaFileTarget = 'soHoa' | 'dinhKem';

// Dữ liệu truyền vào modal xem / up file
export type ViewFileData = {
  target: SoHoaFileTarget; // 'soHoa' = file của văn bản, 'dinhKem' = file của hồ sơ đính kèm
  id: number; // id của văn bản hoặc của hồ sơ đính kèm (soHoaDinhKem.id)
  file?: string | null;
};

export type ViewSoHoaProps = {
  data: ViewFileData | null;
  handleClose: () => void;
};
