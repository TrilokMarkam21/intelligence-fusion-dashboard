import { useCallback, useState } from 'react';
import { useDropzone } from 'react-dropzone';
import Alert from '@mui/material/Alert';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Dialog from '@mui/material/Dialog';
import DialogActions from '@mui/material/DialogActions';
import DialogContent from '@mui/material/DialogContent';
import DialogTitle from '@mui/material/DialogTitle';
import LinearProgress from '@mui/material/LinearProgress';
import MenuItem from '@mui/material/MenuItem';
import Stack from '@mui/material/Stack';
import TextField from '@mui/material/TextField';
import Typography from '@mui/material/Typography';
import CloudUpload from '@mui/icons-material/CloudUpload';
import { api } from '../api/client.js';
import { useIntelligence } from '../context/IntelligenceContext.jsx';

const initialForm = {
  sourceType: 'HUMINT',
  source: 'Field Upload',
  title: '',
  description: '',
  latitude: '',
  longitude: '',
  place: '',
  confidence: '0.72',
  tags: '',
  observedAt: ''
};

export const UploadPanel = ({ open, onClose }) => {
  const { refresh } = useIntelligence();
  const [files, setFiles] = useState([]);
  const [form, setForm] = useState(initialForm);
  const [status, setStatus] = useState(null);
  const [uploading, setUploading] = useState(false);

  const onDrop = useCallback((acceptedFiles) => {
    setFiles((current) => [...current, ...acceptedFiles]);
    setStatus(null);
  }, []);

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    accept: {
      'text/csv': ['.csv'],
      'application/json': ['.json'],
      'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet': ['.xlsx'],
      'image/jpeg': ['.jpg', '.jpeg']
    },
    multiple: true
  });

  const update = (key) => (event) => setForm((current) => ({ ...current, [key]: event.target.value }));

  const submit = async () => {
    const body = new FormData();
    files.forEach((file) => body.append('files', file));
    Object.entries(form).forEach(([key, value]) => value && body.append(key, value));

    setUploading(true);
    setStatus(null);
    try {
      const response = await api.post('/ingest/upload', body, {
        headers: { 'Content-Type': 'multipart/form-data' }
      });
      setStatus({ severity: 'success', message: `Processed ${response.data.processed} records. Inserted ${response.data.inserted}, updated ${response.data.updated}.` });
      setFiles([]);
      await refresh();
    } catch (error) {
      const details = error.response?.data?.details;
      setStatus({
        severity: 'error',
        message: [error.response?.data?.message || error.message, Array.isArray(details) ? details.join(' | ') : ''].filter(Boolean).join(': ')
      });
    } finally {
      setUploading(false);
    }
  };

  return (
    <Dialog open={open} onClose={uploading ? undefined : onClose} fullWidth maxWidth="md">
      <DialogTitle sx={{ fontWeight: 900 }}>Manual HUMINT / IMINT Ingestion</DialogTitle>
      <DialogContent>
        <Stack spacing={2.2} sx={{ pt: 1 }}>
          <Box {...getRootProps()} className={`dropzone ${isDragActive ? 'dropzone-active' : ''}`}>
            <input {...getInputProps()} />
            <CloudUpload color="primary" sx={{ fontSize: 42 }} />
            <Typography sx={{ mt: 1, fontWeight: 800 }}>Drop CSV, XLSX, JSON, JPG, or JPEG files</Typography>
            <Typography color="text.secondary" variant="body2">
              {files.length ? files.map((file) => file.name).join(', ') : 'Files are validated server-side before normalization.'}
            </Typography>
          </Box>
          <Box
            sx={{
              display: 'grid',
              gridTemplateColumns: { xs: '1fr', sm: 'repeat(2, 1fr)' },
              gap: 1.5
            }}
          >
            <TextField select label="Default source type" value={form.sourceType} onChange={update('sourceType')}>
              <MenuItem value="OSINT">OSINT</MenuItem>
              <MenuItem value="HUMINT">HUMINT</MenuItem>
              <MenuItem value="IMINT">IMINT</MenuItem>
            </TextField>
            <TextField label="Source" value={form.source} onChange={update('source')} />
            <TextField label="Title for images" value={form.title} onChange={update('title')} />
            <TextField label="Place" value={form.place} onChange={update('place')} />
            <TextField label="Latitude for images" value={form.latitude} onChange={update('latitude')} />
            <TextField label="Longitude for images" value={form.longitude} onChange={update('longitude')} />
            <TextField label="Confidence" value={form.confidence} onChange={update('confidence')} />
            <TextField type="datetime-local" label="Observed at" value={form.observedAt} onChange={update('observedAt')} InputLabelProps={{ shrink: true }} />
            <TextField label="Tags" value={form.tags} onChange={update('tags')} sx={{ gridColumn: { sm: '1 / -1' } }} />
            <TextField label="Description" value={form.description} onChange={update('description')} multiline minRows={2} sx={{ gridColumn: { sm: '1 / -1' } }} />
          </Box>
          {uploading && <LinearProgress />}
          {status && <Alert severity={status.severity}>{status.message}</Alert>}
        </Stack>
      </DialogContent>
      <DialogActions sx={{ px: 3, pb: 3 }}>
        <Button onClick={onClose} disabled={uploading}>
          Close
        </Button>
        <Button onClick={submit} disabled={!files.length || uploading} variant="contained">
          Ingest Files
        </Button>
      </DialogActions>
    </Dialog>
  );
};
