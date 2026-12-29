import Swal from 'sweetalert2';
import { useState, useEffect } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';

import { Button, DialogTitle, DialogActions, DialogContent } from '@mui/material';

import { hasPermission } from 'src/routes/authGuard';

import { upFile, xemFileScan } from 'src/apis/it';

import { showAlert } from 'src/components/alert';

import type { ViewXmlForm, ViewXmlProps } from './type';

export function ViewXml({ handleClose, rowSelect }: ViewXmlProps) {
  const queryClient = useQueryClient();
  const id = rowSelect?.id;
  const fileName = rowSelect?.file ?? '';

  const { data: scan, isError } = useQuery<Blob>({
    queryKey: ['fileScan', id, fileName],
    queryFn: () => xemFileScan(id),
    enabled: !!id && !!fileName,
    retry: false,
  });

  const [url, setUrl] = useState('');
  useEffect(() => {
    if (!scan) return undefined;
    const link = URL.createObjectURL(scan);
    setUrl(link);
    return () => URL.revokeObjectURL(link);
  }, [scan]);

  const { mutate } = useMutation({
    mutationFn: (value: ViewXmlForm) => upFile(value.id, value.file),
    onError: (error) => {
      showAlert({ type: 'error', message: String(error) });
    },
    onSuccess: () => {
      showAlert({ type: 'success', message: 'Đã upload file thành công' });
      queryClient.invalidateQueries({ queryKey: ['dataXml'] });
    },
  });

  const handleUploadFile = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (!id) {
      showAlert({ type: 'error', message: 'Không xác định được ID hóa đơn' });
      return;
    }

    // Nếu đã có file cũ -> hỏi có ghi đè không
    if (fileName) {
      Swal.fire({
        title: 'Bạn có muốn ghi đè file cũ?',
        text: `File hiện tại: ${fileName}`,
        showCancelButton: true,
        cancelButtonText: 'Huỷ',
        confirmButtonText: 'Xác nhận',
        heightAuto: false, // FIX 1
        didOpen: () => {
          const container = Swal.getContainer();
          if (container) container.style.zIndex = '2000';
        },
      }).then((result) => {
        if (result.isConfirmed) {
          mutate({ id, file });
          handleClose();
        }
      });
    } else {
      // Chưa có file -> upload luôn
      mutate({ id, file });
      handleClose();
    }
  };
  return (
    <>
      <DialogTitle>
        <h2>View Invoice </h2>
      </DialogTitle>

      <DialogContent>
        {fileName && isError ? (
          <h4>Không mở được file scan, vui lòng upload lại</h4>
        ) : fileName ? (
          <iframe
            title="File scan hoá đơn"
            src={url || undefined}
            width="100%"
            height="600px"
            style={{ border: 'none' }}
          />
        ) : (
          <div>
            <h4>Chưa có upload file scan</h4>
          </div>
        )}
      </DialogContent>

      <DialogActions>
        <Button onClick={handleClose}>Hủy</Button>
        {hasPermission('INVOICE_EDIT') && (
          <Button variant="contained" component="label">
            Upload File Scan
            <input type="file" hidden accept=".pdf" onChange={handleUploadFile} />
          </Button>
        )}
      </DialogActions>
    </>
  );
}
