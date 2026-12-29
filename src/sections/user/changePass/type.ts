export type EditChangePassProps = {
  handleClose: () => void;
  data: EditChangePassForm | null;
};

export type EditChangePassForm = {
  userId?: string;
  pass: string;
  passCu?: string;
};

