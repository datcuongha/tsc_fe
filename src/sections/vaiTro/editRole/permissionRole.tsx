import { useState } from 'react';

import {
  Box,
  Chip,
  Checkbox,
  Accordion,
  Typography,
  AccordionSummary,
  AccordionDetails,
  FormControlLabel,
} from '@mui/material';

import { REPORT_GROUPS, getGroupPermission } from 'src/routes/reportPermission';

import { Iconify } from 'src/components/iconify';

// ----------------------------------------------------------------------

export type ReportItem = {
  id: number;
  title: string;
  nhom: string;
  code: string; // mã quyền xem của báo cáo
};

type Props = {
  reports: ReportItem[];
  selected: string[]; // danh sách mã quyền đang chọn (đã viết hoa)
  onToggle: (code: string) => void;
};

const up = (v: string) =>
  String(v ?? '')
    .trim()
    .toUpperCase();

export function ReportPermissionPicker({ reports, selected, onToggle }: Props) {
  const [expanded, setExpanded] = useState<string | false>(false);

  return (
    <Box sx={{ mt: 3 }}>
      <Typography variant="subtitle1" sx={{ fontWeight: 600, mb: 1 }}>
        Quyền xem báo cáo
      </Typography>

      {REPORT_GROUPS.map((group) => {
        const groupCode = up(getGroupPermission(group.nhom));
        const items = reports.filter((r) => (r.nhom || 'BTD') === group.nhom);
        const groupChecked = selected.includes(groupCode);
        const chosen = items.filter((r) => selected.includes(up(r.code))).length;

        return (
          <Accordion
            key={group.nhom}
            disableGutters
            expanded={expanded === group.nhom}
            onChange={(_, isOpen) => setExpanded(isOpen ? group.nhom : false)}
          >
            <AccordionSummary expandIcon={<Iconify icon="eva:arrow-ios-downward-fill" />}>
              {/* Tick ở tiêu đề nhóm = được xem tất cả báo cáo trong nhóm */}
              <FormControlLabel
                onClick={(e) => e.stopPropagation()}
                onFocus={(e) => e.stopPropagation()}
                control={
                  <Checkbox
                    checked={groupChecked}
                    indeterminate={!groupChecked && chosen > 0}
                    onChange={() => onToggle(groupCode)}
                  />
                }
                label={<Typography sx={{ fontWeight: 600 }}>{group.label}</Typography>}
              />
              <Chip
                size="small"
                sx={{ ml: 1, alignSelf: 'center' }}
                label={groupChecked ? 'Tất cả' : `${chosen}/${items.length}`}
              />
            </AccordionSummary>

            <AccordionDetails sx={{ display: 'flex', flexDirection: 'column', pl: 6 }}>
              {items.length === 0 && (
                <Typography variant="body2" sx={{ color: 'text.secondary' }}>
                  Chưa có báo cáo trong nhóm này
                </Typography>
              )}

              {items.map((r) => (
                <FormControlLabel
                  key={r.id}
                  label={r.title}
                  control={
                    <Checkbox
                      // Có quyền cả nhóm thì mặc định xem được hết, không tick riêng nữa
                      checked={groupChecked || selected.includes(up(r.code))}
                      disabled={groupChecked}
                      onChange={() => onToggle(r.code)}
                    />
                  }
                />
              ))}
            </AccordionDetails>
          </Accordion>
        );
      })}
    </Box>
  );
}
