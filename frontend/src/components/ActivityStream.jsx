import Box from '@mui/material/Box';
import Chip from '@mui/material/Chip';
import Paper from '@mui/material/Paper';
import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';
import { formatDistanceToNow } from 'date-fns';
import { useIntelligence } from '../context/IntelligenceContext.jsx';
import { SourceBadge } from './SourceBadge.jsx';

export const ActivityStream = () => {
  const { items, setSelectedItem } = useIntelligence();
  const recent = items.slice(0, 12);

  return (
    <Paper id="stream" sx={{ p: 2, borderRadius: 2 }}>
      <Typography variant="h6" sx={{ fontWeight: 900, mb: 2 }}>
        Intelligence Stream
      </Typography>
      <Stack spacing={1.2}>
        {recent.map((item) => (
          <Box key={`${item.type}-${item.id}`} className="stream-row" onClick={() => setSelectedItem(item)}>
            <Stack direction="row" spacing={1} alignItems="center" sx={{ mb: 0.8 }}>
              <SourceBadge type={item.type} />
              <Typography variant="caption" color="text.secondary">
                {item.observedAt ? formatDistanceToNow(new Date(item.observedAt), { addSuffix: true }) : 'Unknown time'}
              </Typography>
            </Stack>
            <Typography variant="subtitle2" sx={{ fontWeight: 900 }}>
              {item.title}
            </Typography>
            <Typography variant="body2" color="text.secondary" noWrap>
              {item.location?.place || item.source}
            </Typography>
            <Stack direction="row" gap={0.6} flexWrap="wrap" sx={{ mt: 1 }}>
              {(item.tags || []).slice(0, 4).map((tag) => (
                <Chip key={tag} label={tag} size="small" />
              ))}
            </Stack>
          </Box>
        ))}
        {!recent.length && (
          <Typography variant="body2" color="text.secondary">
            No records match the active filters.
          </Typography>
        )}
      </Stack>
    </Paper>
  );
};
