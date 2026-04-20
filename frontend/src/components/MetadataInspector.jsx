import Close from '@mui/icons-material/Close';
import DataObject from '@mui/icons-material/DataObject';
import LocationOn from '@mui/icons-material/LocationOn';
import Box from '@mui/material/Box';
import Chip from '@mui/material/Chip';
import Divider from '@mui/material/Divider';
import Drawer from '@mui/material/Drawer';
import IconButton from '@mui/material/IconButton';
import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';
import { format } from 'date-fns';
import { useIntelligence } from '../context/IntelligenceContext.jsx';
import { confidenceLabel } from '../utils/sourceStyles.js';
import { ImageGallery } from './ImageGallery.jsx';
import { SourceBadge } from './SourceBadge.jsx';

export const MetadataInspector = () => {
  const { selectedItem, setSelectedItem } = useIntelligence();
  const open = Boolean(selectedItem);

  return (
    <Drawer anchor="right" open={open} onClose={() => setSelectedItem(null)} PaperProps={{ sx: { width: { xs: '100%', sm: 480 }, p: 2 } }}>
      {selectedItem && (
        <Stack spacing={2}>
          <Stack direction="row" alignItems="center" justifyContent="space-between">
            <Stack direction="row" alignItems="center" spacing={1}>
              <SourceBadge type={selectedItem.type} />
              <Chip size="small" label={`${confidenceLabel(selectedItem.confidence)} ${Math.round((selectedItem.confidence || 0) * 100)}%`} />
            </Stack>
            <IconButton aria-label="Close inspector" onClick={() => setSelectedItem(null)}>
              <Close />
            </IconButton>
          </Stack>
          <ImageGallery images={selectedItem.images} />
          <Box>
            <Typography variant="h5" sx={{ fontWeight: 900 }}>
              {selectedItem.title}
            </Typography>
            <Typography color="text.secondary" sx={{ mt: 0.8 }}>
              {selectedItem.description || 'No description supplied.'}
            </Typography>
          </Box>
          <Stack spacing={1}>
            <Stack direction="row" spacing={1} alignItems="center">
              <LocationOn color="primary" />
              <Typography variant="body2">
                {selectedItem.location?.place || 'Unlabeled location'} - {selectedItem.location?.coordinates?.[1]?.toFixed(4)},{' '}
                {selectedItem.location?.coordinates?.[0]?.toFixed(4)}
              </Typography>
            </Stack>
            <Typography variant="body2" color="text.secondary">
              {selectedItem.observedAt ? format(new Date(selectedItem.observedAt), 'PPpp') : 'Unknown observation time'}
            </Typography>
            <Typography variant="body2" color="text.secondary">
              Source: {selectedItem.source}
            </Typography>
          </Stack>
          <Stack direction="row" gap={1} flexWrap="wrap">
            {(selectedItem.tags || []).map((tag) => (
              <Chip key={tag} size="small" label={tag} />
            ))}
          </Stack>
          <Divider />
          <Stack direction="row" alignItems="center" spacing={1}>
            <DataObject color="secondary" />
            <Typography variant="h6" sx={{ fontWeight: 900 }}>
              Raw Metadata
            </Typography>
          </Stack>
          <Box component="pre" className="metadata-block">
            {JSON.stringify(selectedItem.metadata || {}, null, 2)}
          </Box>
        </Stack>
      )}
    </Drawer>
  );
};
