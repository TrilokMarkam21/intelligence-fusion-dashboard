import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Divider from '@mui/material/Divider';
import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';
import { format } from 'date-fns';
import { SourceBadge } from './SourceBadge.jsx';
import { ImageGallery } from './ImageGallery.jsx';
import { confidenceLabel } from '../utils/sourceStyles.js';

export const MapPopup = ({ item, onInspect }) => (
  <Box sx={{ width: 280 }}>
    <Stack direction="row" alignItems="center" spacing={1} sx={{ mb: 1 }}>
      <SourceBadge type={item.type} />
      <Typography variant="caption" color="text.secondary">
        {confidenceLabel(item.confidence)} confidence
      </Typography>
    </Stack>
    <ImageGallery images={item.images} compact />
    <Typography variant="subtitle1" sx={{ mt: 1.2, fontWeight: 900 }}>
      {item.title}
    </Typography>
    <Typography variant="body2" color="text.secondary" sx={{ mt: 0.5 }}>
      {item.location?.place || 'Unlabeled location'}
    </Typography>
    <Divider sx={{ my: 1 }} />
    <Typography variant="caption" color="text.secondary">
      {item.observedAt ? format(new Date(item.observedAt), 'PPp') : 'Unknown time'} - {item.source}
    </Typography>
    <Button fullWidth size="small" variant="contained" sx={{ mt: 1.2 }} onClick={onInspect}>
      Inspect Metadata
    </Button>
  </Box>
);
