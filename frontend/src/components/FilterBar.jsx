import FilterAlt from '@mui/icons-material/FilterAlt';
import Search from '@mui/icons-material/Search';
import Box from '@mui/material/Box';
import Checkbox from '@mui/material/Checkbox';
import FormControl from '@mui/material/FormControl';
import FormControlLabel from '@mui/material/FormControlLabel';
import InputAdornment from '@mui/material/InputAdornment';
import Paper from '@mui/material/Paper';
import Stack from '@mui/material/Stack';
import TextField from '@mui/material/TextField';
import ToggleButton from '@mui/material/ToggleButton';
import ToggleButtonGroup from '@mui/material/ToggleButtonGroup';
import Typography from '@mui/material/Typography';
import { useIntelligence } from '../context/IntelligenceContext.jsx';
import { SOURCE_STYLES } from '../utils/sourceStyles.js';

export const FilterBar = () => {
  const { filters, setFilters } = useIntelligence();

  const update = (patch) => setFilters((current) => ({ ...current, ...patch }));

  const handleTypes = (_event, nextTypes) => {
    update({ types: nextTypes.length ? nextTypes : filters.types });
  };

  return (
    <Paper id="filters" sx={{ p: 2, borderRadius: 2 }}>
      <Stack direction="row" alignItems="center" spacing={1.2} sx={{ mb: 2 }}>
        <FilterAlt color="primary" />
        <Typography variant="h6" sx={{ fontWeight: 900 }}>
          Search & Filters
        </Typography>
      </Stack>
      <Box
        sx={{
          display: 'grid',
          gridTemplateColumns: { xs: '1fr', lg: '1.4fr 1.1fr 0.8fr 0.8fr 0.8fr' },
          gap: 1.5,
          alignItems: 'center'
        }}
      >
        <TextField
          value={filters.search}
          onChange={(event) => update({ search: event.target.value })}
          label="Search"
          placeholder="source, tag, location, title"
          InputProps={{
            startAdornment: (
              <InputAdornment position="start">
                <Search fontSize="small" />
              </InputAdornment>
            )
          }}
        />
        <ToggleButtonGroup value={filters.types} onChange={handleTypes} size="small" fullWidth>
          {Object.entries(SOURCE_STYLES).map(([type, style]) => (
            <ToggleButton key={type} value={type} sx={{ color: style.color, fontWeight: 900 }}>
              {type}
            </ToggleButton>
          ))}
        </ToggleButtonGroup>
        <TextField
          type="date"
          label="Start"
          value={filters.startDate}
          onChange={(event) => update({ startDate: event.target.value })}
          InputLabelProps={{ shrink: true }}
        />
        <TextField
          type="date"
          label="End"
          value={filters.endDate}
          onChange={(event) => update({ endDate: event.target.value })}
          InputLabelProps={{ shrink: true }}
        />
        <TextField label="Tags" value={filters.tags} onChange={(event) => update({ tags: event.target.value })} placeholder="convoy, port" />
      </Box>
      <FormControl sx={{ mt: 1 }} size="small">
        <FormControlLabel
          control={<Checkbox checked disabled size="small" />}
          label="Live query sync"
          sx={{ color: 'text.secondary' }}
        />
      </FormControl>
    </Paper>
  );
};
