export type InPhieuDeXuat = {
  handleClose: () => void;
  rowSelect: InPhieuDeXuatData;
};

export type BoPhanData = {
  id: string;
  maBp: string;
  name: string;
};

export type DmLoaiVbData = {
  id: string;
  maLoaiVb: string;
  name: string;
};

export type MaPhiData = {
  id: string;
  maPhi: number;
  name: string;
  noiDung: string;
};

export type InPhieuDeXuatData = {
  id: string;
  soVb: string;
  noiDung: string;
  ngayVb: string;
  boPhan: BoPhanData[];
  dmLoaiVb: DmLoaiVbData[];
  maPhi: MaPhiData[];
};
