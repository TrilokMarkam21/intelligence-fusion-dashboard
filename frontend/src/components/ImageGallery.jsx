import ChevronLeft from '@mui/icons-material/ChevronLeft';
import ChevronRight from '@mui/icons-material/ChevronRight';
import ImageNotSupported from '@mui/icons-material/ImageNotSupported';
import Box from '@mui/material/Box';
import IconButton from '@mui/material/IconButton';
import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';
import { useMemo, useState } from 'react';
import { resolveAssetUrl } from '../api/client.js';

export const ImageGallery = ({ images = [], compact = false }) => {
  const [index, setIndex] = useState(0);
  const gallery = useMemo(() => images.filter((image) => image?.url || image?.thumbnailUrl), [images]);

  if (!gallery.length) {
    return (
      <Stack alignItems="center" justifyContent="center" sx={{ height: compact ? 108 : 220, backgroundColor: 'rgba(255,255,255,0.04)', borderRadius: 2 }}>
        <ImageNotSupported color="disabled" />
        {!compact && (
          <Typography variant="body2" color="text.secondary" sx={{ mt: 1 }}>
            No imagery attached
          </Typography>
        )}
      </Stack>
    );
  }

  const active = gallery[index % gallery.length];
  const imageUrl = resolveAssetUrl(active.thumbnailUrl || active.url);

  return (
    <Box sx={{ position: 'relative', overflow: 'hidden', borderRadius: 2, backgroundColor: '#0c0f0e' }}>
      <Box
        component="img"
        src={imageUrl}
        alt={active.caption || 'Intelligence imagery'}
        loading="lazy"
        sx={{
          display: 'block',
          width: '100%',
          height: compact ? 128 : 280,
          objectFit: 'cover'
        }}
      />
      {gallery.length > 1 && (
        <Stack direction="row" justifyContent="space-between" sx={{ position: 'absolute', inset: '50% 8px auto 8px', transform: 'translateY(-50%)' }}>
          <IconButton size="small" onClick={() => setIndex((current) => (current - 1 + gallery.length) % gallery.length)} sx={{ backgroundColor: 'rgba(0,0,0,0.55)' }}>
            <ChevronLeft fontSize="small" />
          </IconButton>
          <IconButton size="small" onClick={() => setIndex((current) => (current + 1) % gallery.length)} sx={{ backgroundColor: 'rgba(0,0,0,0.55)' }}>
            <ChevronRight fontSize="small" />
          </IconButton>
        </Stack>
      )}
    </Box>
  );
};
