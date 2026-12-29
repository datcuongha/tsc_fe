export type SoHoaFiltersState = {
  boPhanId: string[];
  loaiVbId: string[];
  file: string;
  fromDate: string;
  toDate: string;
  month: string;
  year: string;
};

export const INITIAL_FILTERS: SoHoaFiltersState = {
  boPhanId: [],
  loaiVbId: [],
  file: '',
  fromDate: '',
  toDate: '',
  month: '',
  year: '',
};
