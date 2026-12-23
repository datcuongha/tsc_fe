// → src/sections/.../phanQuyenUser/PermissionTree.tsx
import { useRef, useMemo, useState } from 'react';

import Box from '@mui/material/Box';
import Chip from '@mui/material/Chip';
import Paper from '@mui/material/Paper';
import Checkbox from '@mui/material/Checkbox';
import Typography from '@mui/material/Typography';
import ButtonBase from '@mui/material/ButtonBase';
import FormControlLabel from '@mui/material/FormControlLabel';

// ----------------------------------------------------------------------

export type PermissionItem = {
  id: number;
  code: string;
  name?: string | null;
  module?: string | null;
};

export const normalizeCode = (value: unknown): string =>
  String(value ?? '')
    .trim()
    .toUpperCase()
    .replace(/[.\-:/\s]+/g, '_');

type ModuleBlock = { key: string; label: string; items: PermissionItem[] };
type Section = { key: string; title: string; modules: ModuleBlock[] };

// "Báo cáo: Doanh thu" -> nhóm "Báo cáo", mục "Doanh thu"; module không có ":" thì tự là 1 nhóm
function buildSections(permissions: PermissionItem[]): Section[] {
  const sections = new Map<string, Section>();

  permissions.forEach((permission) => {
    const moduleName = String(permission.module ?? 'KHÁC').trim() || 'KHÁC';
    const [head, ...rest] = moduleName.split(':');
    const groupTitle = head.trim() || 'KHÁC';
    const label = rest.join(':').trim();

    if (!sections.has(groupTitle)) {
      sections.set(groupTitle, { key: groupTitle, title: groupTitle, modules: [] });
    }

    const section = sections.get(groupTitle)!;
    let block = section.modules.find((m) => m.key === moduleName);

    if (!block) {
      block = { key: moduleName, label, items: [] };
      section.modules.push(block);
    }

    block.items.push(permission);
  });

  return [...sections.values()];
}

// ----------------------------------------------------------------------

type Props = {
  permissions: PermissionItem[];
  /** Mã quyền (đã chuẩn hoá) đang được chọn */
  selected: Set<string>;
  /** Quyền riêng đã chỉnh so với vai trò: hiện nhãn "Thêm riêng" / "Đã bỏ" */
  marks?: Record<string, 'ALLOW' | 'DENY'>;
  readOnly?: boolean;
  /** Từ khoá lọc theo tên/mã quyền */
  keyword?: string;
  onToggleMany?: (codes: string[], checked: boolean) => void;
  height?: number | string;
};

export function PermissionTree({
  permissions,
  selected,
  marks = {},
  readOnly = false,
  keyword = '',
  onToggleMany,
  height = '62vh',
}: Props) {
  const scrollRef = useRef<HTMLDivElement | null>(null);
  const sectionRefs = useRef<Record<string, HTMLDivElement | null>>({});
  const [activeKey, setActiveKey] = useState<string>('');

  const sections = useMemo(() => {
    const q = keyword.trim().toLowerCase();

    const filtered = q
      ? permissions.filter(
          (p) =>
            String(p.name ?? '')
              .toLowerCase()
              .includes(q) ||
            String(p.code ?? '')
              .toLowerCase()
              .includes(q) ||
            String(p.module ?? '')
              .toLowerCase()
              .includes(q)
        )
      : permissions;

    return buildSections(filtered);
  }, [permissions, keyword]);

  const goTo = (key: string) => {
    setActiveKey(key);
    sectionRefs.current[key]?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  if (sections.length === 0) {
    return (
      <Typography variant="body2" sx={{ color: 'text.secondary', py: 4, textAlign: 'center' }}>
        Không có quyền nào phù hợp
      </Typography>
    );
  }

  return (
    <Box sx={{ display: 'flex', gap: 3, height }}>
      {/* ---------- Nội dung ---------- */}
      <Box ref={scrollRef} sx={{ flex: 1, minWidth: 0, overflowY: 'auto', pr: 1 }}>
        {sections.map((section) => (
          <Box
            key={section.key}
            ref={(el: HTMLDivElement | null) => {
              sectionRefs.current[section.key] = el;
            }}
            sx={{ mb: 3, scrollMarginTop: 4 }}
          >
            <Typography variant="h6" sx={{ mb: 1.5 }}>
              {section.title}
            </Typography>

            {section.modules.map((block) => {
              const codes = block.items.map((i) => normalizeCode(i.code)).filter(Boolean);
              const count = codes.filter((c) => selected.has(c)).length;
              const all = codes.length > 0 && count === codes.length;
              const some = count > 0 && count < codes.length;

              return (
                <Paper key={block.key} variant="outlined" sx={{ p: 2, mb: 1.5, borderRadius: 2 }}>
                  <FormControlLabel
                    sx={{ mb: 1 }}
                    label={
                      <Typography variant="subtitle2">
                        {block.label || `Tất cả quyền ${section.title}`}
                      </Typography>
                    }
                    control={
                      <Checkbox
                        checked={all}
                        indeterminate={some}
                        disabled={readOnly}
                        onChange={(e) => onToggleMany?.(codes, e.target.checked)}
                      />
                    }
                  />

                  <Box sx={{ display: 'flex', flexDirection: 'column', gap: 0.75 }}>
                    {block.items.map((item) => {
                      const code = normalizeCode(item.code);
                      const mark = marks[code];

                      return (
                        <Box
                          key={item.id}
                          sx={{
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'space-between',
                            px: 1,
                            borderRadius: 1.5,
                            bgcolor: 'action.hover',
                          }}
                        >
                          <FormControlLabel
                            sx={{ flex: 1, m: 0 }}
                            label={
                              <Box>
                                <Typography variant="body2">{item.name || item.code}</Typography>
                                <Typography variant="caption" sx={{ color: 'text.disabled' }}>
                                  {item.code}
                                </Typography>
                              </Box>
                            }
                            control={
                              <Checkbox
                                checked={selected.has(code)}
                                disabled={readOnly}
                                onChange={(e) => onToggleMany?.([code], e.target.checked)}
                              />
                            }
                          />

                          {mark === 'ALLOW' && (
                            <Chip size="small" color="success" variant="outlined" label="Thêm riêng" />
                          )}
                          {mark === 'DENY' && (
                            <Chip size="small" color="error" variant="outlined" label="Đã bỏ" />
                          )}
                        </Box>
                      );
                    })}
                  </Box>
                </Paper>
              );
            })}
          </Box>
        ))}
      </Box>

      {/* ---------- Điều hướng nhanh ---------- */}
      <Box
        sx={{
          width: 180,
          flexShrink: 0,
          display: { xs: 'none', md: 'block' },
          overflowY: 'auto',
        }}
      >
        <Paper variant="outlined" sx={{ p: 1, borderRadius: 2 }}>
          {sections.map((section) => {
            const active = (activeKey || sections[0].key) === section.key;

            return (
              <ButtonBase
                key={section.key}
                onClick={() => goTo(section.key)}
                sx={{
                  display: 'block',
                  width: '100%',
                  textAlign: 'left',
                  px: 1.5,
                  py: 1,
                  borderRadius: 1,
                  borderLeft: 3,
                  borderColor: active ? 'primary.main' : 'transparent',
                  color: active ? 'primary.main' : 'text.primary',
                  typography: 'body2',
                  fontWeight: active ? 600 : 400,
                }}
              >
                {section.title}
              </ButtonBase>
            );
          })}
        </Paper>
      </Box>
    </Box>
  );
}
