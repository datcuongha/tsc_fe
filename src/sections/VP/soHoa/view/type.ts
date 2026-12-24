export type SoHoaFiltersState = {
  boPhanId: string[];
  file: string;
  fromDate: string;
  toDate: string;
  month: string;
  year: string;
};

export const INITIAL_FILTERS: SoHoaFiltersState = {
  boPhanId: [],
  file: '',
  fromDate: '',
  toDate: '',
  month: '',
  year: '',
};

export const FILE_OPTIONS = [
  { value: 'Đã có file', label: 'Đã có file' },
  { value: 'Chưa có file', label: 'Chưa có file' },
];