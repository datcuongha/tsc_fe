export type EditBpProps = {
  handleClose: () => void;
  rowSelect: {
    id: number;
    maKhoi: string;
    maBp: string;
    name: string;
    quanLyBp: string;
    status: boolean;
  };
};

export type EditBpForm = {
  id: number;
  maKhoi: string;
  maBp: string;
  name: string;
  quanLyBp: string;
  status: boolean;
};
