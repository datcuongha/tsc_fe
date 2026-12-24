export type EditSoHoaProps = {
  handleClose: () => void;
  rowSelect: {
    id: number;
    dmLoaiVbId:number;
    loaiVb: string;
    dmLoaiVb: {
      id: number;
      name: string;
    };
    soVb: string;
    ngayVb: string;
    noiDung: string;
    ngayKy: string;
    maPhi?: number;
    boPhan?: {
      id: number;
      name: string;
      status: boolean;
      createDate: string;
      modifiedDate: string | null;
    };
    // file: string;
    parentId: number | null;
  };
};

export type FormValues = {
  soVb?: string;
  ngayVb: string;
  ngayKy: string;
  noiDung: string;
};
