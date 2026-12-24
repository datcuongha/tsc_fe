export type Props = {
  open: boolean;
  // File hiện đã có mã bảo mật hay chưa
  coMa: boolean;
  onClose: () => void;
  // Gọi API datMaBaoMat; ném lỗi nếu thất bại (hộp thoại sẽ hiện thông báo)
  onSubmit: (maMoi: string, maCu: string) => Promise<void>;
};
