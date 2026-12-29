import type { SoHoaProps } from './soHoa-table-row';

// ----------------------------------------------------------------------

export const visuallyHidden = {
  border: 0,
  margin: -1,
  padding: 0,
  width: '1px',
  height: '1px',
  overflow: 'hidden',
  position: 'absolute',
  whiteSpace: 'nowrap',
  clip: 'rect(0 0 0 0)',
} as const;

// ----------------------------------------------------------------------

// Viết hoa chữ đầu, giữ nguyên phần còn lại (số hợp đồng, tên riêng... không bị đổi thành chữ thường)
export const vietHoaDau = (v?: string) => {
  const text = (v ?? '').trim();
  return text.charAt(0).toUpperCase() + text.slice(1);
};

// ----------------------------------------------------------------------

export function emptyRows(page: number, rowsPerPage: number, arrayLength: number) {
  return page ? Math.max(0, (1 + page) * rowsPerPage - arrayLength) : 0;
}

// ----------------------------------------------------------------------

function descendingComparator<T>(a: T, b: T, orderBy: keyof T) {
  if (b[orderBy] < a[orderBy]) {
    return -1;
  }
  if (b[orderBy] > a[orderBy]) {
    return 1;
  }
  return 0;
}

// ----------------------------------------------------------------------

export function getComparator<Key extends keyof any>(
  order: 'asc' | 'desc',
  orderBy: Key
): (
  a: {
    [key in Key]: number | string;
  },
  b: {
    [key in Key]: number | string;
  }
) => number {
  return order === 'desc'
    ? (a, b) => descendingComparator(a, b, orderBy)
    : (a, b) => -descendingComparator(a, b, orderBy);
}

type ApplyFilterProps = {
  inputData: SoHoaProps[];
  filterName: string;
  comparator: (a: any, b: any) => number;

  filters?: {
    boPhanId: number[];
    file: string;
    fromDate: string;
    toDate: string;
    month: string;
    year: string;
  };
};

const toYmd = (value?: string | Date | null) => {
  if (!value) return '';
  return typeof value === 'string' ? value.slice(0, 10) : value.toISOString().slice(0, 10);
};

export function applyFilter({ inputData, comparator, filterName, filters }: ApplyFilterProps) {
  const stabilizedThis = inputData.map((el, index) => [el, index] as const);

  stabilizedThis.sort((a, b) => {
    const order = comparator(a[0], b[0]);
    if (order !== 0) return order;
    return a[1] - b[1];
  });

  let result = stabilizedThis.map((el) => el[0]);
  
  if (filterName) {
    const keyword = filterName.toLowerCase();

    result = result.filter(
      (item) =>
        (item.soVb ?? '').toLowerCase().includes(keyword) ||
        (item.noiDung ?? '').toLowerCase().includes(keyword)
    );
  }

  const { boPhanId, file, fromDate, toDate, month, year } = filters ?? {};

  if (boPhanId?.length) {
    result = result.filter((item) => boPhanId.includes(item.boPhanId));
  }

  if (file) {
    result = result.filter((item) => {
      const coFile = Boolean(item.file) || (item.children ?? []).some((c) => Boolean(c.file));      
      return file === 'Đã có file' ? coFile : !coFile;
    });
  }
  
  if (fromDate) {
    result = result.filter((item) => {
      const ngay = toYmd(item.ngayVb);
      return ngay !== '' && ngay >= fromDate;
    });
  }

  if (toDate) {
    result = result.filter((item) => {
      const ngay = toYmd(item.ngayVb);
      return ngay !== '' && ngay <= toDate;
    });
  }

  if (month) {
    result = result.filter((item) => toYmd(item.ngayVb).slice(5, 7) === month);
  }

  if (year) {
    result = result.filter((item) => toYmd(item.ngayVb).slice(0, 4) === year);
  }

  return result;
  
}
