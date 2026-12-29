import type { ReactNode } from 'react';

import { useRef } from 'react';
import { useReactToPrint } from 'react-to-print';
import { useQuery } from '@tanstack/react-query';
import { doReadNumber, ReadingConfig } from 'read-vietnamese-number';

import {
  Box,
  Alert,
  Button,
  DialogActions,
} from '@mui/material';

import { getXmlSoHoa, getGiamDocKhoi } from 'src/apis/soHoa';

import type { GiamDocKhoi, InPhieuDeXuat } from './type';
import type { HoaDonXml } from '../editSoHoa/hoaDonXmlList';

// ----------------------------------------------------------------------

const HINH_THUC: Record<string, string> = { tm: 'Tiền mặt', ck: 'Chuyển khoản' };

// Người ký cố định trên mẫu phiếu; đổi nhân sự thì sửa ở đây.
// Giám đốc khối không cố định: lấy theo khối của phiếu
const NGUOI_KY = [
  { chucDanh: ['Tổng Giám đốc'], ten: 'Nguyễn Ngọc Hạnh' },
  { chucDanh: ['Kế toán trưởng'], ten: 'Nguyễn Thanh Nhựt' },
];

// Chỗ trống để điền tay khi không có dữ liệu
const CHO_TRONG = '........................................';

const tien = (v?: string | number | null) =>
  v == null || v === '' ? '' : Number(v).toLocaleString('vi-VN');

const docTien = (v: number) => {
  const config = new ReadingConfig();
  config.unit = ['đồng'];
  const chu = doReadNumber(String(Math.round(v)), config);
  return chu.charAt(0).toUpperCase() + chu.slice(1);
};

// 2026-12-28T00:00:00.000Z -> "28 tháng 12 năm 2026"
const ngayChu = (v?: string | null) => {
  const [nam, thang, ngay] = String(v ?? '').slice(0, 10).split('-');
  return ngay ? `${ngay} tháng ${thang} năm ${nam}` : '';
};

const khongTrung = (ds: (string | null | undefined)[]) => [
  ...new Set(ds.filter((x): x is string => !!x)),
];

// In đậm số hợp đồng trong lý do: "... hợp đồng số 261201.FSG/HĐDVMC-BT ký ngày ..."
const lyDoDamSoHd = (v?: string | null) =>
  String(v ?? '')
    .split(/(?<=hợp đồng số:?\s+)(\S+)/i)
    .map((x, i) => (i % 2 ? <b key={i}>{x}</b> : x));

// Một dòng "Nhãn : nội dung", nội dung dài thì xuống dòng thẳng cột
const Dong = ({ label, children }: { label: string; children: ReactNode }) => (
  <Box sx={{ display: 'flex', lineHeight: 1.6 }}>
    <Box sx={{ width: 150, flexShrink: 0 }}>{label}</Box>
    <Box sx={{ mr: 0.5 }}>:</Box>
    <Box sx={{ flex: 1 }}>{children}</Box>
  </Box>
);

export function InPhieuDeXuat({ rowSelect, handleClose }: InPhieuDeXuat) {
  const printRef = useRef<HTMLDivElement>(null);

  // Hoá đơn XML đã import của phiếu: lấy nhà cung cấp, số tiền, hình thức thanh toán
  const {
    data: hoaDon = [],
    isFetching,
    error,
  } = useQuery<HoaDonXml[]>({
    queryKey: ['xmlSoHoa', rowSelect.id],
    queryFn: () => getXmlSoHoa(rowSelect.id),
  });

  const {
    data: khoi,
    isFetching: dangLayKhoi,
    error: loiKhoi,
  } = useQuery<GiamDocKhoi>({
    queryKey: ['giamDocKhoi', rowSelect.id],
    queryFn: () => getGiamDocKhoi(rowSelect.id),
  });

  // "Khối HC-TH" hay "HC-TH" đều ra "Giám đốc khối HC-TH"
  const tenKhoi = (khoi?.tenKhoi ?? '').trim().replace(/^khối\s+/i, '');
  const gdKhoi = `Giám đốc khối ${tenKhoi || '..........'}`;
  const laPhoTgd = /phó\s+tổng\s+giám\s+đốc/i.test(khoi?.giamDoc?.chucVu ?? '');
  const nguoiKy = [
    ...NGUOI_KY,
    {
      chucDanh: laPhoTgd ? ['Phó Tổng Giám đốc', `Kiêm ${gdKhoi}`] : [gdKhoi],
      ten: khoi?.giamDoc?.fullName ?? '',
    },
  ];

  const coHoaDon = hoaDon.length > 0;
  const tongTien = hoaDon.reduce((s, x) => s + Number(x.tongTien ?? 0), 0);
  const hinhThuc = khongTrung(hoaDon.map((x) => x.ptThanhToan))
    .map((x) => HINH_THUC[x] ?? x)
    .join(', ');
  const nguoiTao = rowSelect.users?.fullName || rowSelect.users?.userName || '';

  // Thông tin chuyển khoản: gộp theo nhà cung cấp + tài khoản
  const taiKhoan = [
    ...hoaDon
      .filter((x) => x.ptThanhToan === 'ck')
      .reduce((m, x) => {
        const khoa = [x.mst, x.tenNcc, x.stk, x.nganHang].join('|');
        const cu = m.get(khoa);
        m.set(khoa, { ...x, khoa, soTien: (cu?.soTien ?? 0) + Number(x.tongTien ?? 0) });
        return m;
      }, new Map<string, HoaDonXml & { khoa: string; soTien: number }>())
      .values(),
  ];

  const handlePrint = useReactToPrint({
    contentRef: printRef,
    documentTitle: `Phieu De Xuat`,

    pageStyle: `
        @page {
          size: A4 landscape;
          margin: 6mm 10mm;
        }
    
        @media print {
          html,
          body {
            margin: 0 !important;
            padding: 0 !important;
            background: #fff !important;
            font-family: "Times New Roman", serif !important;
            -webkit-print-color-adjust: exact;
            print-color-adjust: exact;
          }
    
          * {
            box-sizing: border-box;
            font-family: "Times New Roman", serif !important;
          }
    
          .print-content {
            width: 100% !important;
            min-height: auto !important;
            margin: 0 !important;
            padding: 0 !important;
            box-shadow: none !important;
            overflow: visible !important;
          }
    
          table {
            width: 100% !important;
            border-collapse: collapse !important;
            table-layout: auto !important;
            page-break-inside: auto;
            font-size: 11px !important;
    
          }
    
          thead {
            display: table-header-group !important;
          }
    
          tbody {
            display: table-row-group !important;
          }
    
          tr {
            page-break-inside: avoid !important;
            break-inside: avoid !important;
          }
    
          th,
          td {
            padding: 1.5px !important;
            line-height: 1.15 !important;
            font-size: 10px !important;
            page-break-inside: avoid !important;
            break-inside: avoid !important;
          }
    
          .keep-together {
            page-break-inside: avoid !important;
            break-inside: avoid !important;
          }
    
          .no-print {
            display: none !important;
          }
        }
      `,
  });
  return (
    <>
      <Box ref={printRef} className="print-content">
        <DialogActions className="no-print">
          <Button onClick={handleClose}>Đóng</Button>

          {/* <Button
            color={editMode ? 'success' : 'warning'}
            disabled={isChoDuyet || daDuyet}
            variant="contained"
            onClick={() => {
              if (editMode) {
                handleUpdate();
              } else {
                setEditMode(true);
              }
            }}
          >
            {editMode ? 'Lưu' : 'Sửa thông tin'}
          </Button> */}

          <Button
            variant="contained"
            disabled={isFetching || dangLayKhoi || !!error}
            onClick={() => handlePrint()}
          >
            {isFetching || dangLayKhoi ? 'Đang tải...' : 'In'}
          </Button>
        </DialogActions>

        {!dangLayKhoi && !khoi?.giamDoc?.fullName && (
          <Alert className="no-print" severity="warning" sx={{ mx: 2, mb: 2 }}>
            {loiKhoi
              ? String(loiKhoi)
              : `Chưa xác định được giám đốc khối ${tenKhoi}. Tên người ký sẽ để trống.`}
          </Alert>
        )}

        {error && (
          <Alert className="no-print" severity="error" sx={{ mx: 2, mb: 2 }}>
            Không lấy được hoá đơn XML: {String(error)}
          </Alert>
        )}

        <Box
          id="print-area"
          ref={printRef}
          sx={{
            width: '297mm',

            background: '#fff',
            color: '#000',

            p: 1,
            pb: 2,

            fontFamily: '"Times New Roman", serif',
            fontSize: 20,
            // Cố định để không ăn theo giao diện web, giữ phiếu gọn trong 1 trang
            lineHeight: 1.2,
            boxSizing: 'border-box',

            margin: '0 auto',

            '@media screen': {
              boxShadow: 3,
            },
          }}
        >
          {/* HEADER */}
          <Box
            sx={{
              display: 'flex',
              justifyContent: 'space-between',
              mx: 9,
              mt: 2,
              mb: 3,
              fontSize: 23,
            }}
          >
            <Box textAlign="center" fontWeight="bold">
              <Box>CÔNG TY CỔ PHẦN</Box>
              <Box>THƯƠNG MẠI DỊCH VỤ BẾN THÀNH</Box>
              <Box>------------------------</Box>
            </Box>

            <Box textAlign="center" fontWeight="bold">
              <Box>CỘNG HÒA XÃ HỘI CHỦ NGHĨA VIỆT NAM</Box>
              <Box>Độc lập - Tự do - Hạnh phúc</Box>
              <Box>------------------------</Box>
            </Box>
          </Box>

          <Box textAlign="right">
            <Box>TP. Hồ Chí Minh, ngày {ngayChu(rowSelect.ngayVb)}</Box>
          </Box>
          {/* TITLE */}
          <Box textAlign="center" mb={3}>
            <Box fontSize={30} fontWeight="bold">
              PHIẾU ĐỀ XUẤT
            </Box>
          </Box>

          {/* INFO */}
          <Box sx={{ mx: 10, my: 2 }}>
            <Dong label="Tôi tên">
              {nguoiTao}
              <Box component="span" sx={{ ml: 12 }}>
                Thuộc: {rowSelect.boPhan?.name}
              </Box>
            </Dong>
            <Dong label="Đề nghị">Tổng Giám Đốc, Kế toán trưởng, {gdKhoi} duyệt chi</Dong>
            <Dong label="Số tiền">
              {coHoaDon ? `${tien(tongTien)} (${docTien(tongTien)})` : CHO_TRONG}
            </Dong>
            <Dong label="Lý do">{lyDoDamSoHd(rowSelect.noiDung)}</Dong>
            <Box sx={{ lineHeight: 1.6 }}>
              Hình thức thanh toán: {hinhThuc ? `${hinhThuc}.` : CHO_TRONG}
            </Box>
          </Box>

          {/* CHỮ KÝ */}
          <Box
            className="signature-section keep-together"
            sx={{ display: 'flex', width: '100%', fontWeight: 'bold', textAlign: 'center' }}
          >
            {[...nguoiKy, { chucDanh: ['Người đề xuất'], ten: nguoiTao }].map((x) => (
              <Box
                key={x.chucDanh[0]}
                sx={{
                  flex: 1,
                  minHeight: 240,
                  display: 'flex',
                  flexDirection: 'column',
                  justifyContent: 'space-between',
                }}
              >
                <Box>
                  {x.chucDanh.map((d) => (
                    <Box key={d}>{d}</Box>
                  ))}
                </Box>
                <Box>{x.ten}</Box>
              </Box>
            ))}
          </Box>

          {/* THÔNG TIN CHUYỂN KHOẢN */}
          {taiKhoan.length > 0 && (
            <Box sx={{ mt: 3, mx: 3, fontSize: 16 }}>
              <Box>Thông tin chuyển khoản :</Box>
              {taiKhoan.map((x) => (
                <Box key={x.khoa} className="keep-together" sx={{ mb: 1 }}>
                  <Box>Đơn vị thụ hưởng : {x.tenNcc || CHO_TRONG}</Box>
                  <Box>Tài khoản số : {x.stk || CHO_TRONG}</Box>
                  <Box>Ngân hàng : {x.nganHang || CHO_TRONG}</Box>
                  {taiKhoan.length > 1 && <Box>Số tiền : {tien(x.soTien)} đồng</Box>}
                </Box>
              ))}
            </Box>
          )}
        </Box>
      </Box>

      {/* <LoadingBackdrop open={sendMutation.isPending} message="Đang xử lý, vui lòng chờ..." /> */}
    </>
  );
}
