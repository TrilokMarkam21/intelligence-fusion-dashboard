import Box from '@mui/material/Box';
import Paper from '@mui/material/Paper';
import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';
import { SOURCE_STYLES } from '../utils/sourceStyles.js';

const summaryOrder = ['OSINT', 'HUMINT', 'IMINT'];

export const SummaryCards = ({ summary }) => (
  <Box
    sx={{
      display: 'grid',
      gridTemplateColumns: { xs: '1fr', sm: 'repeat(3, 1fr)' },
      gap: 2
    }}
  >
    {summaryOrder.map((type) => {
      const data = summary[type] || {};
      const style = SOURCE_STYLES[type];
      return (
        <Paper key={type} sx={{ p: 2, borderRadius: 2, minHeight: 116 }}>
          <Stack direction="row" alignItems="center" justifyContent="space-between">
            <Typography color="text.secondary" variant="overline" sx={{ fontWeight: 800 }}>
              {type}
            </Typography>
            <Box sx={{ width: 12, height: 12, borderRadius: '50%', backgroundColor: style.color }} />
          </Stack>
          <Typography variant="h3" sx={{ my: 0.5, fontWeight: 900 }}>
            {data.count || 0}
          </Typography>
          <Typography variant="body2" color="text.secondary">
            {data.highConfidence || 0} high-confidence records
          </Typography>
        </Paper>
      );
    })}
  </Box>
);
