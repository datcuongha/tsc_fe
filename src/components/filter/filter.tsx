import Box from '@mui/material/Box';
import Stack from '@mui/material/Stack';
import Badge from '@mui/material/Badge';
import Drawer from '@mui/material/Drawer';
import Divider from '@mui/material/Divider';
import TextField from '@mui/material/TextField';
import Typography from '@mui/material/Typography';
import IconButton from '@mui/material/IconButton';
import Autocomplete from '@mui/material/Autocomplete';

import { Iconify } from 'src/components/iconify';
import { Scrollbar } from 'src/components/scrollbar';

// ----------------------------------------------------------------------

export type FilterOption = { value: string; label: string };

export type FilterField =
  | { type: 'multiSelect'; key: string; label: string; options: FilterOption[] }
  | { type: 'select'; key: string; label: string; options: FilterOption[] }
  | { type: 'date'; key: string; label: string }
  | { type: 'divider'; key: string };

type Props<T extends Record<string, any>> = {
  title?: string;
  width?: number;
  open: boolean;
  filters: T;
  fields: FilterField[];
  canReset: boolean;
  onClose: () => void;
  onReset: () => void;
  onSetFilters: (update: Partial<T>) => void;
};

// ----------------------------------------------------------------------

export function FiltersDrawer<T extends Record<string, any>>({
  title = 'Bộ lọc',
  width = 400,
  open,
  filters,
  fields,
  canReset,
  onClose,
  onReset,
  onSetFilters,
}: Props<T>) {
  const setValue = (key: string, value: unknown) => onSetFilters({ [key]: value } as Partial<T>);

  const renderField = (field: FilterField) => {
    switch (field.type) {
      case 'divider':
        return <Divider key={field.key} />;
        
      case 'multiSelect': {
        const selected = (filters[field.key] as string[]) ?? [];

        return (
          <Autocomplete
            key={field.key}
            multiple
            options={field.options}
            getOptionLabel={(option) => option.label}
            isOptionEqualToValue={(option, value) => option.value === value.value}
            value={field.options.filter((o) => selected.includes(o.value))}
            onChange={(_, options) =>
              setValue(
                field.key,
                options.map((o) => o.value)
              )
            }
            renderInput={(params) => <TextField {...params} label={field.label} size="small" />}
          />
        );
      }

      case 'select':
        return (
          <Autocomplete
            key={field.key}
            options={field.options}
            getOptionLabel={(option) => option.label}
            isOptionEqualToValue={(option, value) => option.value === value.value}
            value={field.options.find((o) => o.value === filters[field.key]) ?? null}
            onChange={(_, option) => setValue(field.key, option?.value ?? '')}
            renderInput={(params) => <TextField {...params} label={field.label} size="small" />}
          />
        );

      case 'date':
        return (
          <TextField
            key={field.key}
            label={field.label}
            type="date"
            size="small"
            value={(filters[field.key] as string) ?? ''}
            onChange={(e) => setValue(field.key, e.target.value)}
            slotProps={{ inputLabel: { shrink: true } }}
          />
        );

      default:
        return null;
    }
  };

  return (
    <Drawer
      anchor="right"
      open={open}
      onClose={onClose}
      slotProps={{ paper: { sx: { width, overflow: 'hidden' } } }}
    >
      <Box
        sx={{
          py: 2,
          px: 2.5,
          display: 'flex',
          alignItems: 'center',
          borderBottom: '1px solid',
          borderColor: 'divider',
        }}
      >
        <Typography variant="h6" sx={{ flexGrow: 1 }}>
          {title}
        </Typography>

        <IconButton onClick={onReset}>
          <Badge color="error" variant="dot" invisible={!canReset}>
            <Iconify icon="solar:restart-bold" />
          </Badge>
        </IconButton>

        <IconButton onClick={onClose}>
          <Iconify icon="mingcute:close-line" />
        </IconButton>
      </Box>

      <Scrollbar>
        <Stack spacing={3} sx={{ p: 3 }}>
          {fields.map(renderField)}
        </Stack>
      </Scrollbar>
    </Drawer>
  );
}
