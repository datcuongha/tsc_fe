import { useRef } from 'react';
import { useReactToPrint } from 'react-to-print';

import { Box, Button, DialogActions } from '@mui/material';

import type { InPhieuDeXuat } from './type';

export function InPhieuDeXuat({ rowSelect, handleClose }: InPhieuDeXuat) {
  const printRef = useRef<HTMLDivElement>(null);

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

          <Button variant="contained" onClick={() => handlePrint()}>
            In
          </Button>
        </DialogActions>

        <Box
          id="print-area"
          ref={printRef}
          sx={{
            width: '297mm',

            background: '#fff',
            color: '#000',

            p: 1,
            pb: '20mm',

            fontFamily: '"Times New Roman", serif',
            fontSize: 20,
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
              m: 9,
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
            <Box>TP. Hồ Chí Minh, ngày</Box>
          </Box>
          {/* TITLE */}
          <Box textAlign="center" mb={3}>
            <Box fontSize={30} fontWeight="bold">
              PHIẾU ĐỀ XUẤT
            </Box>
          </Box>

          {/* INFO */}
          <Box m={10}>
            <Box mb={1}>
              <b>Tôi tên:</b>
            </Box>

            <Box mb={1}>
              <b>Đề nghị:</b>
            </Box>

            <Box mb={1}>
              <b>Số tiền:</b>
            </Box>

            <Box mb={1}>
              <b>Lý do:</b>
            </Box>

            <Box mb={1}>
              <b>Mã phí:</b>
            </Box>

            <Box mb={1}>
              <b>Hình thức thanh toán:</b>
            </Box>
          </Box>

          <Box
            className="signature-section"
            sx={{
              display: 'flex',
              justifyContent: 'space-between',
              mt: 2,
              width: '100%',
              textAlign: 'center',
            }}
          >
            <Box sx={{ flex: 1 }}>
              <Box fontWeight="bold">Tổng Giám đốc</Box>

              <Box fontWeight="bold" mt={15}>
                {/* {data.tenNguoiGui} */}
              </Box>
              {/* 
              {data.ngayGui && (
                <Box mt={0.5}>Ngày đề xuất: {new Date(data.ngayGui).toLocaleString('vi-VN')}</Box>
              )} */}
            </Box>

            <Box sx={{ flex: 1 }}>
              <Box fontWeight="bold">Kế toán trưởng</Box>

              <Box fontWeight="bold" mt={15}>
                {/* {duyetCap1?.users?.fullName ?? ''} */}
              </Box>

              {/* {duyetCap1?.ngayDuyet && (
                <Box mt={0.5}>
                  Ngày duyệt: {new Date(duyetCap1.ngayDuyet).toLocaleString('vi-VN')}
                </Box>
              )} */}
            </Box>

            <Box sx={{ flex: 1 }}>
              <Box fontWeight="bold">Phó Tổng Giám đốc</Box>
              <Box fontWeight="bold">Kiêm Giám đốc HC-TH</Box>

              {/* <Box fontWeight="bold" mt={15}>
                {duyetCap2?.users?.fullName ?? ''}
              </Box>

              {duyetCap2?.ngayDuyet && (
                <Box mt={0.5}>
                  Ngày duyệt: {new Date(duyetCap2.ngayDuyet).toLocaleString('vi-VN')}
                </Box>
              )} */}
            </Box>

            <Box sx={{ flex: 1 }}>
              <Box fontWeight="bold">Người đề xuất</Box>
            </Box>
          </Box>
        </Box>
      </Box>

      {/* <LoadingBackdrop open={sendMutation.isPending} message="Đang xử lý, vui lòng chờ..." /> */}
    </>
  );
}
